import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { SAMPLE_PRODUCT_PRESETS } from './server/data/sampleProducts.ts';
import {
  AyurParamServiceError,
  getAyurParamConfigStatus,
  runAyurParamBatch,
} from './server/services/ayurParamAdapter.ts';
import {
  getCorpusVerificationStatus,
  retrieveAllConcepts,
  retrieveClassicalDravya,
} from './server/services/classicalTextService.ts';
import { identifyIngredients } from './server/services/ingredientIdentificationService.ts';
import {
  extractIngredientsFromScan,
  isExternalOcrConfigured,
} from './server/services/ocrService.ts';
import { buildPersonalizedSuggestions } from './server/services/personalizationService.ts';
import {
  buildLimitationsAndUncertainty,
  evaluateSafetyAlerts,
  isPediatricUser,
} from './server/services/safetyService.ts';
import { semanticVerifier } from './server/services/semanticVerifierInterface.ts';
import { verifyIngredientInsight } from './server/services/verificationService.ts';
import {
  getBackupProviderStatus,
  getSeasonalWeatherContext,
} from './server/services/weatherService.ts';
import {
  deleteScanReport,
  getProfile,
  getScanReportById,
  listRecentScans,
  saveScanReport,
  updateProfile,
} from './server/storage/store.ts';
import type {
  AgeBand,
  OcrExtractionRequest,
  PrakritiSelfReported,
  ScanAnalysisReport,
  ScanAnalysisRequest,
  SystemCapabilities,
  UserProfile,
} from './src/types/ayurveda.ts';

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

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '15mb' }));

  // Health & capabilities (non-secret runtime status only)
  app.get('/api/capabilities', (_req, res) => {
    const ayurStatus = getAyurParamConfigStatus();
    const semanticStatus = semanticVerifier.getStatus();
    const capabilities: SystemCapabilities = {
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

  app.get('/api/samples', (_req, res) => {
    res.json({ samples: SAMPLE_PRODUCT_PRESETS });
  });

  app.get('/api/learn', (_req, res) => {
    res.json({ concepts: retrieveAllConcepts() });
  });

  app.get('/api/weather', async (req, res) => {
    const profile = getProfile();
    const cityParam = typeof req.query.city === 'string' ? req.query.city : profile.cityRegion;
    const seasonalContext = await getSeasonalWeatherContext(cityParam, profile);
    res.json(seasonalContext);
  });

  app.get('/api/profile', (_req, res) => {
    res.json(getProfile());
  });

  app.put('/api/profile', (req, res) => {
    try {
      const body = (req.body ?? {}) as Partial<UserProfile>;
      const ageBand =
        body.ageBand && VALID_AGE_BANDS.has(body.ageBand) ? body.ageBand : undefined;
      const previouslyAssessedPrakriti =
        body.previouslyAssessedPrakriti && VALID_PRAKRITI.has(body.previouslyAssessedPrakriti)
          ? body.previouslyAssessedPrakriti
          : undefined;

      const updated = updateProfile({
        declaredAllergies: Array.isArray(body.declaredAllergies)
          ? body.declaredAllergies.filter((x): x is string => typeof x === 'string')
          : undefined,
        customAllergies: Array.isArray(body.customAllergies)
          ? body.customAllergies.filter((x): x is string => typeof x === 'string')
          : undefined,
        dietaryPreferences: Array.isArray(body.dietaryPreferences)
          ? body.dietaryPreferences.filter((x): x is string => typeof x === 'string')
          : undefined,
        ageBand,
        cityRegion: typeof body.cityRegion === 'string' ? body.cityRegion.trim() : undefined,
        previouslyAssessedPrakriti,
      });
      res.json(updated);
    } catch (error) {
      console.error('Profile update failed:', error);
      res.status(400).json({ error: 'Invalid profile update payload.' });
    }
  });

  app.get('/api/scans', (_req, res) => {
    res.json({ scans: listRecentScans() });
  });

  app.get('/api/scans/:id', (req, res) => {
    const scan = getScanReportById(req.params.id);
    if (!scan) {
      res.status(404).json({ error: 'Scan report not found' });
      return;
    }
    res.json(scan);
  });

  app.delete('/api/scans/:id', (req, res) => {
    const deleted = deleteScanReport(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Scan report not found' });
      return;
    }
    res.json({ deleted: true });
  });

  app.post('/api/ocr/extract', async (req, res) => {
    try {
      const payload = req.body as OcrExtractionRequest;
      const result = await extractIngredientsFromScan(payload);
      res.json(result);
    } catch (error) {
      console.error('OCR extraction failed:', error);
      res.status(500).json({ error: 'Unable to process label extraction request.' });
    }
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const body = req.body as ScanAnalysisRequest;

      if (!body.userConfirmed) {
        res.status(400).json({
          error: 'User confirmation of the extracted ingredient list is required before analysis.',
        });
        return;
      }

      const confirmedList = Array.isArray(body.confirmedIngredients)
        ? body.confirmedIngredients.map((s) => s.trim()).filter(Boolean)
        : [];

      if (confirmedList.length === 0) {
        res.status(400).json({
          error: 'At least one confirmed ingredient is required for analysis.',
        });
        return;
      }

      const profile = getProfile();
      const ayurStatus = getAyurParamConfigStatus();
      const corpusStatus = getCorpusVerificationStatus();
      const semanticStatus = semanticVerifier.getStatus().status;
      const pediatricRestricted = isPediatricUser(profile);
      const identified = identifyIngredients(confirmedList);

      // Run AyurParam-2.9B through the bounded concurrency queue & cache (no silent live-to-demo fallback)
      const batchInputs = identified.map((item) => ({
        ingredient: item,
        classicalRecord: retrieveClassicalDravya(item.canonicalId),
      }));
      const rawInferences = await runAyurParamBatch(batchInputs, body.language || 'en');

      const ingredientInsights = batchInputs.map((entry, idx) =>
        verifyIngredientInsight(entry.ingredient, entry.classicalRecord, rawInferences[idx], profile)
      );

      const alerts = evaluateSafetyAlerts(identified, profile);
      const seasonalContext = await getSeasonalWeatherContext(profile.cityRegion, profile);
      const wellnessSuggestions = buildPersonalizedSuggestions(
        ingredientInsights,
        seasonalContext,
        profile
      );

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
        body.sourceType || 'manual_entry',
        pediatricRestricted
      );

      const report: ScanAnalysisReport = {
        id: `scan_${crypto.randomUUID().slice(0, 8)}`,
        createdAt: new Date().toISOString(),
        productName: body.productName?.trim() || 'Confirmed Packaged Product',
        confirmedIngredients: confirmedList,
        sourceType: body.sourceType || 'manual_entry',
        runtimeMode,
        corpusStatus,
        semanticVerificationStatus: semanticStatus,
        modelUsed: ayurStatus.modelName,
        pediatricRestricted,
        alerts,
        ingredientInsights,
        seasonalContext,
        wellnessSuggestions,
        limitationsAndUncertainty: limitations.en,
        limitationsAndUncertaintyHi: limitations.hi,
      };

      saveScanReport(report);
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

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`AharaLens server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
