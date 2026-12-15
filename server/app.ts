import { isPaperTopic } from '../src/assistant/papers.ts';
import { searchPapers } from './services/pubmed.ts';
import { interpretQuestion, makeChatLimiter } from './services/aharaGemini.ts';
import { interpretWithGroq } from './services/aharaGroqRag.ts';
import { privateOrUnsafe } from '../src/assistant/boundaries.ts';
import { validatePlan } from '../src/assistant/intent.ts';
import {filterReply,parseTicket,promptFor} from '../src/assistant/chatPolicy.ts';
import crypto from 'node:crypto';
import { attachLabelLines } from './services/labelLines.ts';
import { chooseFoodIdea } from './services/foodAlternatives.ts';
import { lookupProduct } from './services/productLookup.ts';
import { validBarcode } from '../src/utils/barcode.ts';
import express, { type NextFunction, type Request, type Response } from 'express';
import { SAMPLE_PRODUCT_PRESETS } from './data/sampleProducts.ts';
import {
  AyurParamServiceError,
  getAyurParamConfigStatus,
  runAyurParamBatch,
} from './services/ayurParamAdapter.ts';
import {
  getCorpusVerificationStatus,
  retrieveAllConcepts,
  retrieveClassicalDravya,
} from './services/classicalTextService.ts';
import {
  FirebaseAuthVerificationError,
  verifyAuthorizationHeader,
  type VerifiedFirebaseUser,
} from './services/firebaseAuthService.ts';
import { identifyIngredients } from './services/ingredientIdentificationService.ts';
import { runIntegrationDiagnostics } from './services/integrationDiagnosticService.ts';
import {
  extractIngredientsFromScan,
  isExternalOcrConfigured,
} from './services/ocrService.ts';
import {
  buildPersonalizationTransparency,
  buildPersonalizedSuggestions,
} from './services/personalizationService.ts';
import {
  buildLimitationsAndUncertainty,
  evaluateSafetyAlerts,
  isPediatricUser,
} from './services/safetyService.ts';
import { semanticVerifier } from './services/semanticVerifierInterface.ts';
import { verifyIngredientInsight } from './services/verificationService.ts';
import {
  getBackupProviderStatus,
  getSeasonalWeatherContext,
} from './services/weatherService.ts';
import {
  createNeutralGuestProfile,
  purgeLegacySharedStore,
} from './storage/store.ts';
import { deriveAnalysisSummaryOverview } from '../src/utils/evidencePassport.ts';
import type {
  AgeBand,
  Language,
  OcrExtractionRequest,
  PrakritiSelfReported,
  ProfileContextPayload,
  ScanAnalysisReport,
  ScanAnalysisRequest,
  SystemCapabilities,
  UserProfile,
} from '../src/types/ayurveda.ts';

const VALID_AGE_BANDS = new Set<AgeBand>([
  'prefer_not_to_say',
  'under_18',
  '18_30',
  '31_45',
  '46_60',
  '60_plus',
]);

const VALID_PRAKRITI = new Set<PrakritiSelfReported>([
  'unknown',
  'vata',
  'pitta',
  'kapha',
  'vata_pitta',
  'pitta_kapha',
  'vata_kapha',
  'tridoshic',
]);

interface AuthenticatedRequest extends Request {
  authUser?: VerifiedFirebaseUser;
}

function sanitizeStringList(input: unknown, maxItems: number, maxLen = 80): string[] {
  if (!Array.isArray(input)) return [];
  const out: string[] = [];
  for (const item of input) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (trimmed) out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function sanitizeProfileContext(
  rawContext?: Partial<ProfileContextPayload> | null,
  uid?: string,
  email?: string
): UserProfile {
  const ageBand =
    rawContext?.ageBand && VALID_AGE_BANDS.has(rawContext.ageBand)
      ? rawContext.ageBand
      : 'prefer_not_to_say';
  const previouslyAssessedPrakriti =
    rawContext?.previouslyAssessedPrakriti &&
    VALID_PRAKRITI.has(rawContext.previouslyAssessedPrakriti)
      ? rawContext.previouslyAssessedPrakriti
      : 'unknown';
  const cityRegion =
    typeof rawContext?.cityRegion === 'string' && rawContext.cityRegion.trim()
      ? rawContext.cityRegion.trim().slice(0, 120)
      : 'Mumbai, Maharashtra, India';

  return {
    uid,
    displayName: 'Member',
    email: email ?? '',
    preferredLanguage: 'en',
    onboardingCompleted: true,
    declaredAllergies: sanitizeStringList(rawContext?.declaredAllergies, 40),
    customAllergies: sanitizeStringList(rawContext?.customAllergies, 20),
    dietaryPreferences: sanitizeStringList(rawContext?.dietaryPreferences, 15, 60),
    ageBand,
    cityRegion,
    previouslyAssessedPrakriti,
    consentVersion: '1.0',
    updatedAt: new Date().toISOString(),
  };
}

export async function runAnalysisPipeline(params: {
  labelTranscript?: string;
  productName: string;
  confirmedList: string[];
  language: Language;
  sourceType: ScanAnalysisReport['sourceType'];
  barcode?: string;
  ocrWarnings?: string[];
  ocrWarningsHi?: string[];
  ocrMode?: 'live' | 'demo';
  profile: UserProfile;
}): Promise<ScanAnalysisReport> {
  const {
    productName,
    confirmedList,
    language,
    sourceType,
    ocrWarnings,
    ocrWarningsHi,
    ocrMode,
    profile,
  } = params;
  const ayurStatus = getAyurParamConfigStatus();
  const corpusStatus = getCorpusVerificationStatus();
  const started = performance.now();
  const semanticStatus = semanticVerifier.getStatus().status;
  const pediatricRestricted = isPediatricUser(profile);
  const identified = identifyIngredients(confirmedList);

  const batchInputs = identified.map((item) => ({
    ingredient: item,
    classicalRecord: retrieveClassicalDravya(item.canonicalId),
  }));
  const rawInferences = await runAyurParamBatch(batchInputs, language);

  const ingredientInsights = batchInputs.map((entry, idx) =>
    verifyIngredientInsight(entry.ingredient, entry.classicalRecord, rawInferences[idx], profile)
  );

  const alerts = attachLabelLines(evaluateSafetyAlerts(identified, profile), params.labelTranscript);
  const seasonalContext = await getSeasonalWeatherContext(profile.cityRegion, profile);
  const wellnessSuggestions = buildPersonalizedSuggestions(
    ingredientInsights,
    seasonalContext,
    profile
  );

  const analysisSummaryOverview = deriveAnalysisSummaryOverview({
    confirmedIngredients: confirmedList,
    ingredientInsights,
    alerts,
    seasonalContext,
    sourceType,
    ocrMode,
    ocrWarnings,
    ocrWarningsHi,
  });

  const personalizationTransparency = buildPersonalizationTransparency(
    ingredientInsights,
    seasonalContext,
    profile,
    wellnessSuggestions,
    alerts
  );

  analysisSummaryOverview.analysisMs = Math.round(performance.now() - started);
  const runtimeMode: 'live' | 'demo' = ingredientInsights.some(
    (i) => i.inferenceMode === 'live-ayurparam'
  )
    ? 'live'
    : 'demo';

  const limitations = buildLimitationsAndUncertainty(
    runtimeMode,
    corpusStatus,
    semanticStatus,
    ingredientInsights,
    sourceType,
    pediatricRestricted
  );

  return {
    id: `scan_${crypto.randomUUID().slice(0, 8)}`,
    ...(params.barcode ? { barcode: params.barcode } : {}),
    createdAt: new Date().toISOString(),
    productName,
    confirmedIngredients: confirmedList,
    sourceType,
    runtimeMode,
    corpusStatus,
    semanticVerificationStatus: semanticStatus,
    modelUsed: ayurStatus.modelName,
    pediatricRestricted,
    alerts,
    ingredientInsights,
    seasonalContext,
    wellnessSuggestions,
    analysisSummaryOverview,
    foodIdea: chooseFoodIdea(productName, identified, profile),
    personalizationTransparency,
    limitationsAndUncertainty: limitations.en,
    limitationsAndUncertaintyHi: limitations.hi,
  };
}

export async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    req.authUser = await verifyAuthorizationHeader(req.headers.authorization);
    next();
  } catch (error) {
    if (error instanceof FirebaseAuthVerificationError) {
      res.status(error.statusCode).json({ error: error.message, code: error.code });
      return;
    }
    res.status(401).json({ error: 'Authentication failed.', code: 'UNAUTHORIZED' });
  }
}

export function createApiApp(): express.Express {
  purgeLegacySharedStore();
  const app = express();
  app.get('/api/ahara/papers', async (req,res) => {
    const topic = req.query.topic;
    if (!isPaperTopic(topic)) return res.status(400).json({error:'Choose a supported ingredient'});
    try {
      const papers = await searchPapers(topic);
      res.set('Cache-Control','public, max-age=300');
      return res.json({papers});
    } catch {
      return res.status(503).json({error:'PubMed unavailable'});
    }
  });
  const allowChat = makeChatLimiter();
  app.post('/api/ahara/intent', requireFirebaseAuth, express.json({limit:'4kb'}), async (req: AuthenticatedRequest,res) => {
    const ticket=parseTicket(req.body);
    if (!ticket) {
      return res.status(400).json({error:'Invalid question'});
    }
    if (!process.env.GROQ_API_KEY?.trim() && !process.env.GEMINI_API_KEY?.trim()) return res.status(503).json({error:'Chat unavailable'});
    if (!allowChat(req.authUser!.uid)) return res.status(429).json({error:'Try again later'});
    res.set('Cache-Control','no-store');
    try {
      return res.json(filterReply(ticket,await interpretQuestion(promptFor(ticket),'learn',ticket.language)));
    } catch (error) {
      if ((error as {status?:number})?.status===429) return res.status(429).json({error:"Assistant request limit reached"});
      return res.status(503).json({error:'Chat unavailable'});
    }
  });
  app.post('/api/ahara/chat', requireFirebaseAuth, express.json({limit:'4kb'}), async (req: AuthenticatedRequest, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const lang: Language = req.body?.language === 'mr' ? 'mr' : req.body?.language === 'hi' ? 'hi' : 'en';
    if (!rawQuery || rawQuery.length > 1200) {
      return res.status(400).json({error:'Invalid question'});
    }
    if (privateOrUnsafe(rawQuery)) {
      return res.json(validatePlan({action:'decline',subject:''}));
    }
    if (!process.env.GROQ_API_KEY?.trim() && !process.env.GEMINI_API_KEY?.trim()) {
      return res.status(503).json({error:'Chat unavailable'});
    }
    if (!allowChat(req.authUser!.uid)) return res.status(429).json({error:'Try again later'});
    res.set('Cache-Control','no-store');
    try {
      const plan = process.env.GROQ_API_KEY?.trim()
        ? await interpretWithGroq({question:rawQuery,section:'chat',language:lang,freeform:true})
        : await interpretQuestion(rawQuery,'chat',lang);
      const clean = validatePlan(plan);
      if (clean.answer && (privateOrUnsafe(clean.answer) || /\b(?:your (?:report|profile|scan)|guaranteed|cures?|diagnosis|dosage)\b/i.test(clean.answer))) {
        return res.json(validatePlan({action:'decline',subject:''}));
      }
      return res.json(clean);
    } catch (error) {
      if ((error as {status?:number})?.status===429) return res.status(429).json({error:'Assistant request limit reached'});
      return res.status(503).json({error:'Chat unavailable'});
    }
  });
  app.use(express.json({ limit: '15mb' }));

  // Public informational & guest-safe endpoints
  app.get('/api/capabilities', (_req, res) => {
    const ayurStatus = getAyurParamConfigStatus();
    const semanticStatus = semanticVerifier.getStatus();
    const capabilities: SystemCapabilities = {
      chatConfigured: Boolean(process.env.GROQ_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim()),
      modelName: ayurStatus.modelName,
      ayurParamConfigured: ayurStatus.configured,
      ayurParamMode: ayurStatus.mode,
      ocrMode: isExternalOcrConfigured() ? 'live' : 'demo',
      corpusStatus: getCorpusVerificationStatus(),
      semanticVerificationStatus: semanticStatus.status,
      semanticVerificationNote: semanticStatus.note,
      weatherProvider:
        getBackupProviderStatus() === 'configured'
          ? 'Open-Meteo + WeatherAPI + Ritu Calendar'
          : 'Open-Meteo + Ritu Calendar (WeatherAPI not configured)',
    };
    res.json(capabilities);
  });

  app.get('/api/diagnostics/integrations', async (req, res) => {
    try {
      const probeLiveWeather = req.query.probeWeather === 'true';
      const city =
        typeof req.query.city === 'string' && req.query.city.trim()
          ? req.query.city.trim().slice(0, 120)
          : 'Mumbai, Maharashtra, India';
      const report = await runIntegrationDiagnostics({
        probeLiveWeather,
        city,
      });
      res.json(report);
    } catch (error) {
      console.error('Integration diagnostic endpoint error:', error);
      res.status(500).json({ error: 'Unable to run integration diagnostics.' });
    }
  });

  app.get('/api/samples', (_req, res) => {
    res.json({ samples: SAMPLE_PRODUCT_PRESETS });
  });

  app.get('/api/samples/:id/demo', async (req, res) => {
    try {
      const sample = SAMPLE_PRODUCT_PRESETS.find((s) => s.id === req.params.id);
      if (!sample) {
        res.status(404).json({ error: 'Sample product preset not found.' });
        return;
      }
      const lang: Language = req.query.lang === 'hi' ? 'hi' : 'en';
      const report = await runAnalysisPipeline({
        productName: lang === 'hi' ? sample.productNameHi : sample.productName,
        confirmedList: sample.ingredients,
        labelTranscript: sample.backIngredientText,
        language: lang,
        sourceType: 'sample_preset',
        profile: createNeutralGuestProfile('Mumbai, Maharashtra, India'),
      });
      res.json(report);
    } catch (error) {
      if (error instanceof AyurParamServiceError) {
        res.status(error.statusCode).json({ error: error.message, code: error.code });
        return;
      }
      console.error('Guest sample demo error:', error);
      res.status(500).json({ error: 'Unable to run sample demonstration.' });
    }
  });

  app.get('/api/learn', (_req, res) => {
    res.json({ concepts: retrieveAllConcepts() });
  });

  app.get('/api/weather', async (req, res) => {
    const cityParam =
      typeof req.query.city === 'string' && req.query.city.trim()
        ? req.query.city.trim().slice(0, 120)
        : 'Mumbai, Maharashtra, India';
    const guestWeatherProfile = createNeutralGuestProfile(cityParam);
    const seasonalContext = await getSeasonalWeatherContext(cityParam, guestWeatherProfile);
    res.json(seasonalContext);
  });

  // Legacy shared single-user storage endpoints: strictly authenticated & disabled
  const handleLegacyFirestoreNotice = (_req: AuthenticatedRequest, res: Response) => {
    res.status(410).json({
      error: 'Legacy shared storage is retired. User profiles and scan history are stored per UID in Cloud Firestore.',
      code: 'FIRESTORE_UID_SCOPED',
    });
  };
  app.get('/api/profile', requireFirebaseAuth, handleLegacyFirestoreNotice);
  app.put('/api/profile', requireFirebaseAuth, handleLegacyFirestoreNotice);
  app.get('/api/scans', requireFirebaseAuth, handleLegacyFirestoreNotice);
  app.get('/api/scans/:id', requireFirebaseAuth, handleLegacyFirestoreNotice);
  app.delete('/api/scans/:id', requireFirebaseAuth, handleLegacyFirestoreNotice);

  // Authenticated private analysis & extraction endpoints
  app.get('/api/barcode/:code', requireFirebaseAuth, async (req, res) => {
    const code = String(req.params.code);
    if (!validBarcode(code)) return res.status(400).json({error:'Invalid barcode'});
    try {
      const product = await lookupProduct(code);
      res.json({product});
    } catch {
      res.status(503).json({error:'Product lookup unavailable'});
    }
  });

  app.post('/api/ocr/extract', requireFirebaseAuth, async (req, res) => {
    try {
      const payload = req.body as OcrExtractionRequest;
      const result = await extractIngredientsFromScan(payload);
      res.json(result);
    } catch (error) {
      console.error('OCR extraction failed:', error);
      res.status(500).json({ error: 'Unable to process label extraction request.' });
    }
  });

  app.post('/api/analyze', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const authUser = req.authUser!;
      const body = req.body as ScanAnalysisRequest;

      if (!body.userConfirmed) {
        res.status(400).json({
          error: 'User confirmation of the extracted ingredient list is required before analysis.',
        });
        return;
      }

      const confirmedList = Array.isArray(body.confirmedIngredients)
        ? body.confirmedIngredients
            .filter((s): s is string => typeof s === 'string')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 100)
        : [];

      if (confirmedList.length === 0) {
        res.status(400).json({
          error: 'At least one confirmed ingredient is required for analysis.',
        });
        return;
      }

      const safeProfile = sanitizeProfileContext(body.profileContext, authUser.uid, authUser.email);
      const language: Language = body.language === 'hi' ? 'hi' : 'en';
      const barcode = body.sourceType === 'barcode' && typeof body.barcode === 'string' && validBarcode(body.barcode)
        ? body.barcode : undefined;
      if (body.sourceType === 'barcode' && !barcode) return res.status(400).json({error:'Invalid barcode'});
      const sourceType = barcode ? 'barcode' :
        body.sourceType === 'camera_upload' ||
        body.sourceType === 'sample_preset' ||
        body.sourceType === 'manual_entry'
          ? body.sourceType
          : 'manual_entry';

      const ocrWarnings = sanitizeStringList(body.ocrWarnings, 10, 260);
      const ocrWarningsHi = sanitizeStringList(body.ocrWarningsHi, 10, 260);
      const ocrMode = body.ocrMode === 'live' ? 'live' : body.ocrMode === 'demo' ? 'demo' : undefined;

      const report = await runAnalysisPipeline({
        productName:
          typeof body.productName === 'string' && body.productName.trim()
            ? body.productName.trim().slice(0, 200)
            : 'Confirmed Packaged Product',
        confirmedList,
        language,
        sourceType,
        barcode,
        ocrWarnings,
        ocrWarningsHi,
        ocrMode,
        labelTranscript: !barcode && typeof body.labelTranscript === 'string' ? body.labelTranscript : undefined,
        profile: safeProfile,
      });

      res.json(report);
    } catch (error) {
      if (error instanceof AyurParamServiceError) {
        console.error('AyurParam service error:', error.code, error.message);
        res.status(error.statusCode).json({ error: error.message, code: error.code });
        return;
      }
      console.error('Analysis pipeline error:', error);
      res.status(500).json({ error: 'Ingredient analysis failed on the server.' });
    }
  });

  return app;
}
