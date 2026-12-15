import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  Info,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type {
  AyurParamIngredientInsight,
  DravyagunaPropertyKey,
  Language,
  PropertyEvidenceStatus,
  TriStateFlag,
} from '../../types/ayurveda';
import {
  DRAVYAGUNA_PROPERTY_KEYS,
  deriveMetadataVerification,
  derivePropertyEvidenceMap,
  validateSafeHttpUrl,
} from '../../utils/evidencePassport';

import { IndianVoiceButton } from '../common/IndianVoiceButton';
import { studyScope, researchFor } from '../../data/ingredientResearch';
import { explainLabel } from '../../data/labelExplanations';
import { classicalPassage } from '../../data/classicalReadings';
import { plantName } from '../../data/plantNames';
import { withheldExplanation } from '../../utils/evidencePassport';

interface IngredientEvidencePassportCardProps {
  insight: AyurParamIngredientInsight;
  language: Language;
  strings: AppStrings;
}

function getPropertyStatusLabel(status: PropertyEvidenceStatus, strings: AppStrings): string {
  switch (status) {
    case 'verified-primary-source':
      return strings.results.propStatusVerifiedPrimary;
    case 'secondary-dataset-reference':
      return strings.results.propStatusSecondaryDataset;
    case 'demo-unverified':
      return strings.results.propStatusDemoUnverified;
    case 'no-verified-reference':
    default:
      return strings.results.propStatusNoReference;
  }
}

function getPropertyStatusStyle(status: PropertyEvidenceStatus): string {
  switch (status) {
    case 'verified-primary-source':
      return 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]';
    case 'secondary-dataset-reference':
      return 'bg-[#EEF2FF] border-[#C7D2FE] text-[#3730A3]';
    case 'demo-unverified':
      return 'bg-[#FFFBEB] border-[#EBD39C] text-[#92400E]';
    case 'no-verified-reference':
    default:
      return 'bg-[#FAF5F8] border-[#EADCE5] text-[#634B59]';
  }
}

function getPropertyTitle(key: DravyagunaPropertyKey, strings: AppStrings): string {
  switch (key) {
    case 'rasa':
      return strings.results.rasa;
    case 'guna':
      return strings.results.guna;
    case 'virya':
      return strings.results.virya;
    case 'vipaka':
      return strings.results.vipaka;
  }
}

function formatTriState(flag: TriStateFlag, strings: AppStrings): string {
  if (flag === 'yes') return strings.results.triStateYes;
  if (flag === 'no') return strings.results.triStateNo;
  return strings.results.triStateUnknown;
}

function formatIngredientCategory(
  category: AyurParamIngredientInsight['ingredient']['category'],
  language: Language
): string {
  const isHi = language === 'hi';
  switch (category) {
    case 'botanical_spice':
      return language === 'mr' ? 'वनस्पती किंवा मसाला' : isHi ? 'वनस्पति / मसाला' : 'Botanical / Spice';
    case 'whole_food':
      return language === 'mr' ? 'अन्नघटक' : isHi ? 'साबुत खाद्य सामग्री' : 'Whole food ingredient';
    case 'sweetener_fat':
      return language === 'mr' ? 'गोडवा, चरबी किंवा मीठ' : isHi ? 'मीठापन / वसा / नमक' : 'Sweetener / Fat / Salt';
    case 'modern_additive':
      return language === 'mr' ? 'अतिरिक्त घटक' : isHi ? 'आधुनिक खाद्य योजक' : 'Modern food additive';
    case 'cross_contact_notice':
      return language === 'mr' ? 'संपर्कामुळे अ‍ॅलर्जीची शक्यता' : isHi ? 'क्रॉस-कॉन्टैक्ट चेतावनी' : 'Cross-contact allergen notice';
    case 'unrecognized':
    default:
      return language === 'mr' ? 'अनोळखी घटक' : isHi ? 'अज्ञात प्रविष्टि' : 'Unrecognized entry';
  }
}

export function IngredientEvidencePassportCard({
  insight,
  language,
  strings,
}: IngredientEvidencePassportCardProps) {
  const isHi = language === 'hi';
  const [passportOpen, setPassportOpen] = useState(false);
  const [openSources, setOpenSources] = useState<Partial<Record<DravyagunaPropertyKey, boolean>>>({});

  const propertyMap = derivePropertyEvidenceMap(insight);
  const notes = explainLabel(insight.ingredient.rawInput, language);
  const study = researchFor(insight.ingredient);
  const reading = classicalPassage(insight.ingredient);
  const metadataVerification = deriveMetadataVerification(insight);
  const displayName = isHi ? insight.ingredient.displayNameHi : insight.ingredient.displayName;
  const plant=insight.ingredient.isCrossContactStatement ? undefined : plantName(insight.ingredient.rawInput);
  const sourceLabel=language==='mr'?'मूळ वनस्पती':isHi?'स्रोत पौधा':'Source plant';
  const nonPlant=/^(?:(?:rock |iodized |iodised |common |sea |table )?salt|water|ghee|honey|milk|eggs?|नमक|मीठ|पानी|पाणी|दूध|घी|तूप)$/i.test(insight.ingredient.rawInput.trim());
  const sanskritValue = language!=='en'
    ? insight.ingredient.sanskritNameHi || insight.ingredient.sanskritName
    : insight.ingredient.sanskritName;

  const togglePropertySource = (key: DravyagunaPropertyKey) => {
    setOpenSources((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <article className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4 transition-shadow duration-200 hover:shadow-md hover:shadow-[#830E50]/10">
      {/* Header with Common, Botanical, Sanskrit & Expand Toggle */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-3 border-b border-[#F2DFEA]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="text-base md:text-lg font-semibold text-[#1F1219]">{displayName}</h3>
            <span className="text-xs text-[#634B59]">
              ({strings.results.labelRawEntry}: {insight.ingredient.rawInput})
            </span>
          </div>

          {!insight.ingredient.isCrossContactStatement && <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#4A3542]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[#1F1219]">
                {strings.results.passportBotanicalLabel}:
              </span>
              {insight.ingredient.botanicalName ? (
                <>
                  <span className="italic">{insight.ingredient.botanicalName}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${getPropertyStatusStyle(
                      metadataVerification.botanicalStatus
                    )}`}
                  >
                    {getPropertyStatusLabel(metadataVerification.botanicalStatus, strings)}
                  </span>
                </>
              ) : (
                plant ? <a className="underline" href={plant.url} target="_blank" rel="noreferrer">{sourceLabel} · <i>{plant.botanical}</i> ↗</a> :
                <span className="text-[#634B59]">{nonPlant
                  ? language==='mr'?'लागू नाही':isHi?'लागू नहीं':'Not applicable'
                  : language==='mr'?'वनस्पतीची ओळख निश्चित नाही':isHi?'पौधे की पहचान स्पष्ट नहीं':'Plant species not established'}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[#1F1219]">
                {strings.results.passportSanskritLabel}:
              </span>
              {sanskritValue ? (
                <>
                  <span>{sanskritValue}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${getPropertyStatusStyle(
                      metadataVerification.sanskritStatus
                    )}`}
                  >
                    {getPropertyStatusLabel(metadataVerification.sanskritStatus, strings)}
                  </span>
                </>
              ) : (
                plant?.sanskrit ? <a className="underline" href={plant.url} target="_blank" rel="noreferrer">{sourceLabel} · {language==='en'?plant.sanskrit:plant.devanagari} ↗</a> :
                <span className="text-[#634B59]">{language==='mr'?'नावाची पुष्टी बाकी':isHi?'नाम की पुष्टि नहीं हुई':'No confirmed equivalent'}</span>
              )}
            </div>
          </div>}
        </div>

        <button
          type="button"
          aria-expanded={passportOpen}
          onClick={() => setPassportOpen((prev) => !prev)}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>
            {passportOpen
              ? strings.results.collapsePassportBtn
              : strings.results.expandPassportBtn}
          </span>
          {passportOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {notes.length > 0 && <section className="rounded-xl bg-[#FAF5F8] p-4 space-y-3 text-sm leading-relaxed text-[#33202B]">
        <h4 className="font-semibold text-[#6D0B42]">{language === 'mr' ? 'पाकिटावरील मजकुराचा अर्थ' : isHi ? 'आसान शब्दों में' : 'What this label means'}</h4>
        {notes.map(note => <p key={note.text}>{note.text}</p>)}
        <div className="flex flex-wrap gap-3 items-center">
          <IndianVoiceButton language={language} text={notes.map(n => n.text).join(' ')} />
          {[...new Map(notes.map(n => [n.url, n])).values()].map(note =>
            <a key={note.url} href={note.url} target="_blank" rel="noreferrer" className="text-xs underline text-[#830E50]">
              {note.source} · {language === 'mr' ? 'स्रोत' : isHi ? 'स्रोत' : 'Source'} ↗
            </a>)}
        </div>
      </section>}

          {reading && <section className="rounded-xl border border-[#EADCE5] bg-white p-4 space-y-2 text-sm">
            <h4 className="text-[#6D0B42] font-semibold">{language === 'mr' ? 'ग्रंथात काय म्हटलं आहे?' : isHi ? 'शास्त्रीय पाठ का अर्थ' : 'Classical reference'} · {reading.term}</h4>
            <p>{reading[language]}</p>
            <p className="text-xs">{language === 'mr' ? 'सोप्या भाषेत अर्थ · तज्ज्ञांची पडताळणी बाकी आहे' : isHi ? 'सरल भावार्थ · विशेषज्ञ जाँच बाकी है' : 'Passage located in Sanskrit Wikisource · Interpretation and ingredient match await expert review'}</p>
            <div className="flex flex-wrap gap-3 justify-between items-center">
              <a className="underline text-[#830E50]" href={reading.url} target="_blank" rel="noreferrer">
                {language === 'mr' ? 'भावप्रकाश निघंटू · संदर्भ' : isHi ? 'भावप्रकाश निघण्टु · वर्ग और श्लोक' : 'Bhavaprakasha Nighantu · Section and verse'} {reading.location} · {reading.section} ↗
              </a>
              <IndianVoiceButton language={language} text={(language === 'mr' ? 'तज्ज्ञांची पडताळणी बाकी आहे. ' : isHi ? 'विशेषज्ञ जाँच बाकी है। ' : 'Expert review pending. ') + reading[language]} />
            </div>
          </section>}
      {!passportOpen && DRAVYAGUNA_PROPERTY_KEYS.every(k=>propertyMap[k].status==='no-verified-reference' && !propertyMap[k].values.length)
        ? <p className="text-xs text-[#634B59]">{language==='mr'?'या घटकासाठी पडताळलेले आयुर्वेदिक गुण उपलब्ध नाहीत.' : isHi?'इस सामग्री के आयुर्वेदिक गुणों की पुष्टि नहीं हुई है।':'No Ayurvedic properties have been verified for this ingredient.'}</p>
        : <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {DRAVYAGUNA_PROPERTY_KEYS.map((key) => {
          const entry = propertyMap[key];
          const displayValues = isHi ? entry.valuesHi : entry.values;
          return (
            <div
              key={key}
              className="rounded-xl bg-white border border-[#F0DCE8] p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-[11px] font-semibold text-[#6D0B42]">
                  {getPropertyTitle(key, strings)}
                </p>
                {displayValues.length > 0 ? (
                  <p className="text-sm font-medium text-[#1F1219] mt-0.5">
                    {displayValues.join(', ')}
                  </p>
                ) : (
                  <p className="text-xs text-[#634B59] mt-0.5 italic">
                    {strings.results.passportNotRecorded}
                  </p>
                )}
              </div>
              <span
                className={`inline-block self-start px-2 py-0.5 rounded-md border text-[10px] font-semibold leading-tight ${getPropertyStatusStyle(
                  entry.status
                )}`}
              >
                {reading && entry.status==='demo-unverified'
                  ? language==='mr'?'तज्ज्ञ पडताळणी बाकी':isHi?'विशेषज्ञ समीक्षा बाकी':'Expert review pending'
                  : getPropertyStatusLabel(entry.status, strings)}
              </span>
            </div>
          );
        })}
      </div>}

          {study && (
            <section className="rounded-xl bg-white border border-[#EADCE5] p-4 space-y-3 text-sm text-[#33202B]">
              <div className="flex flex-wrap gap-2 justify-between items-baseline">
                <h4 className="font-semibold text-[#6D0B42]">{language === 'mr' ? 'आधुनिक संशोधन' : isHi ? 'आधुनिक शोध' : 'Modern research'} · {study.year}</h4>
                <a className="text-xs underline" href={study.plantUrl} target="_blank" rel="noreferrer">
                  {language === 'mr' ? 'वनस्पतीचं कुल' : isHi ? 'वनस्पति कुल' : 'Plant family'} · {study.family} ↗
                </a>
              </div>
              <p className="text-xs font-semibold">{studyScope(study.pmid, language)}</p>
              <p className="leading-relaxed">{study.summary[language]}</p>
              <div className="rounded-lg bg-[#FAF5F8] p-3">
                <h5 className="font-semibold mb-1">{language === 'mr' ? 'या उत्पादनासाठी याचा काय अर्थ आहे?' : isHi ? 'इस पैकेट के बारे में क्या पता चलता है?' : 'What does this tell us about the packet?'}</h5>
                <p>{study.limitation[language]}</p>
              </div>
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <a className="text-xs font-semibold text-[#830E50] underline" target="_blank" rel="noreferrer"
                  href={`https://pubmed.ncbi.nlm.nih.gov/${study.pmid}/`}>
                  {language === 'mr' ? 'PubMed वर वाचा' : isHi ? 'मूल शोध पढ़ें' : 'Read on PubMed'} · {study.pmid} ↗
                </a>
                <IndianVoiceButton language={language} text={studyScope(study.pmid, language) + '. ' + study.summary[language] + ' ' + study.limitation[language]} />
              </div>
              <p className="text-xs text-[#634B59]">{language === 'mr' ? 'निवडक संशोधनाचा सारांश. तज्ज्ञांची पडताळणी बाकी आहे.' : isHi ? 'चुने हुए शोध का सार। विशेषज्ञ समीक्षा बाकी है।' : 'Selected research summary · Expert review pending'}</p>
            </section>
          )}
      {passportOpen && (
        <div className="space-y-5 pt-2 border-t border-[#F2DFEA]">
          {!study && !notes.length && !insight.ingredient.isCrossContactStatement && (
            <p className="text-xs text-[#634B59]">{language === 'mr' ? 'संशोधनाचा सारांश उपलब्ध नाही.' : isHi ? 'इस सामग्री के लिए अभी आधुनिक शोध का सार उपलब्ध नहीं है।' : 'No modern research summary is available for this entry yet.'}</p>
          )}
          {/* Section A & B: Product-Label Facts vs Modern Nutrition Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white border border-[#EADCE5] p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1219]">
                <Tag className="w-3.5 h-3.5 text-[#830E50]" />
                <span>{strings.results.labelFactsTitle}</span>
              </div>
              <dl className="space-y-1.5 text-xs text-[#4A3542]">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#634B59]">{strings.results.labelRawEntry}</dt>
                  <dd className="font-medium text-[#1F1219] text-right">
                    {insight.ingredient.rawInput}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#634B59]">{strings.results.labelCategory}</dt>
                  <dd className="font-medium text-[#1F1219] text-right">
                    {formatIngredientCategory(insight.ingredient.category, language)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#634B59]">{strings.results.labelAllergens}</dt>
                  <dd className="font-medium text-[#1F1219] text-right">
                    {insight.ingredient.allergenFlags.length > 0
                      ? insight.ingredient.allergenFlags.join(', ')
                      : strings.results.summaryNoneMatched}
                  </dd>
                </div>
                {insight.ingredient.crossContactAllergens.length > 0 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#634B59]">{strings.results.labelCrossContact}</dt>
                    <dd className="font-medium text-[#881337] text-right">
                      {insight.ingredient.crossContactAllergens.join(', ')}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-xl bg-white border border-[#EADCE5] p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1219]">
                <Info className="w-3.5 h-3.5 text-[#830E50]" />
                <span>{strings.results.modernNutritionTitle}</span>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#4A3542]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#634B59]">{strings.results.nutritionVegan}</dt>
                  <dd className="font-medium text-[#1F1219]">
                    {formatTriState(insight.ingredient.dietaryFlags.vegan, strings)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#634B59]">{strings.results.nutritionVegetarian}</dt>
                  <dd className="font-medium text-[#1F1219]">
                    {formatTriState(insight.ingredient.dietaryFlags.vegetarian, strings)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#634B59]">{strings.results.nutritionJain}</dt>
                  <dd className="font-medium text-[#1F1219]">
                    {formatTriState(insight.ingredient.dietaryFlags.jainFriendly, strings)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#634B59]">{strings.results.nutritionAddedSugar}</dt>
                  <dd className="font-medium text-[#1F1219]">
                    {formatTriState(insight.ingredient.dietaryFlags.containsAddedSugar, strings)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#634B59]">{strings.results.nutritionHighSodium}</dt>
                  <dd className="font-medium text-[#1F1219]">
                    {formatTriState(insight.ingredient.dietaryFlags.highSodium, strings)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#634B59]">{strings.results.nutritionCaffeine}</dt>
                  <dd className="font-medium text-[#1F1219]">
                    {formatTriState(insight.ingredient.dietaryFlags.containsCaffeine, strings)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Section C: Independent Per-Property Source Passports */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#1F1219]">
              {strings.results.classicalEvidenceTitle}
            </h4>
            <div className="space-y-3">
              {DRAVYAGUNA_PROPERTY_KEYS.map((key) => {
                const entry = propertyMap[key];
                const displayValues = isHi ? entry.valuesHi : entry.values;
                const isSourceOpen = Boolean(openSources[key]);
                const hasCitations = entry.citations.length > 0;

                return (
                  <div
                    key={key}
                    className="rounded-xl bg-white border border-[#EBC7DB] p-4 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#6D0B42]">
                            {getPropertyTitle(key, strings)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getPropertyStatusStyle(
                              entry.status
                            )}`}
                          >
                            {getPropertyStatusLabel(entry.status, strings)}
                          </span>
                        </div>

                        {displayValues.length > 0 ? (
                          <p className="text-sm font-medium text-[#1F1219]">
                            {displayValues.join(', ')}
                          </p>
                        ) : (
                          <div className="flex items-start gap-1.5 text-xs text-[#634B59] pt-1">
                            <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              {(isHi ? entry.missingReasonHi : entry.missingReason) ||
                                strings.results.missingPropertyNote}
                            </span>
                          </div>
                        )}
                      </div>

                      {hasCitations && (
                        <button
                          type="button"
                          aria-expanded={isSourceOpen}
                          onClick={() => togglePropertySource(key)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FDF2F8] hover:bg-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>
                            {isSourceOpen
                              ? strings.results.hidePropertySourceBtn
                              : strings.results.inspectPropertySourceBtn}
                          </span>
                          {isSourceOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    {isSourceOpen && hasCitations && (
                      <div className="pt-2.5 border-t border-[#F2E8EE] space-y-3">
                        {entry.citations.map((citation, cIdx) => {
                          const safeUrl = validateSafeHttpUrl(citation.sourceUrl);
                          const textTitle =
                            isHi && citation.textNameHi ? citation.textNameHi : citation.textName;
                          const edition =
                            (isHi && citation.editionHi ? citation.editionHi : citation.edition) ||
                            strings.results.passportNotRecorded;
                          const sthana =
                            (isHi && citation.sthanaHi ? citation.sthanaHi : citation.sthana) ||
                            citation.section ||
                            strings.results.passportNotRecorded;
                          const chapter =
                            (isHi && citation.chapterHi ? citation.chapterHi : citation.chapter) ||
                            strings.results.passportNotRecorded;
                          const passageId =
                            citation.passageId || strings.results.passportNotRecorded;
                          const gloss =
                            (isHi && citation.explanatoryGlossHi
                              ? citation.explanatoryGlossHi
                              : citation.explanatoryGloss) || citation.note;
                          const licenseText =
                            isHi && citation.licenseInfoHi
                              ? citation.licenseInfoHi
                              : citation.licenseInfo;
                          const attributionText =
                            isHi && citation.attributionHi
                              ? citation.attributionHi
                              : citation.attribution;

                          return (
                            <div
                              key={`${citation.evidenceId}_${cIdx}`}
                              className="rounded-xl bg-[#FAF5F8] border border-[#EADCE5] p-3.5 space-y-2.5 text-xs text-[#33202B]"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                                <div>
                                  <span className="font-semibold text-[#634B59]">
                                    {strings.results.sourceTextNameLabel}:{' '}
                                  </span>
                                  <span className="font-medium text-[#1F1219]">{textTitle}</span>
                                </div>
                                <div>
                                  <span className="font-semibold text-[#634B59]">
                                    {strings.results.sourceRecordIdLabel}:{' '}
                                  </span>
                                  <span className="font-mono-tabular text-[#1F1219]">
                                    {citation.evidenceId}
                                  </span>
                                </div>
                                <div>
                                  <span className="font-semibold text-[#634B59]">
                                    {strings.results.sourceEditionLabel}:{' '}
                                  </span>
                                  <span>{edition}</span>
                                </div>
                                <div>
                                  <span className="font-semibold text-[#634B59]">
                                    {strings.results.sourceSthanaLabel}:{' '}
                                  </span>
                                  <span>{sthana}</span>
                                </div>
                                <div>
                                  <span className="font-semibold text-[#634B59]">
                                    {strings.results.sourceChapterLabel}:{' '}
                                  </span>
                                  <span>{chapter}</span>
                                </div>
                                <div>
                                  <span className="font-semibold text-[#634B59]">
                                    {strings.results.sourcePassageIdLabel}:{' '}
                                  </span>
                                  <span className="font-mono-tabular">{passageId}</span>
                                </div>
                              </div>

                              {citation.sanskritPassage && (
                                <div className="rounded-lg bg-white border border-[#EADCE5] p-2.5 space-y-0.5">
                                  <p className="text-[11px] font-semibold text-[#6D0B42]">
                                    {strings.results.sourceSanskritPassageLabel}
                                  </p>
                                  <p className="text-xs text-[#1F1219] leading-relaxed">
                                    {citation.sanskritPassage}
                                  </p>
                                </div>
                              )}

                              {gloss && (
                                <div className="space-y-0.5">
                                  <p className="text-[11px] font-semibold text-[#634B59]">
                                    {strings.results.sourceGlossLabel}
                                  </p>
                                  <p className="text-xs text-[#33202B] leading-relaxed">{gloss}</p>
                                </div>
                              )}

                              {(licenseText || attributionText) && (
                                <div className="space-y-0.5">
                                  <p className="text-[11px] font-semibold text-[#634B59]">
                                    {strings.results.sourceLicenseLabel}
                                  </p>
                                  <p className="text-[11px] text-[#4A3542] leading-relaxed">
                                    {[licenseText, attributionText].filter(Boolean).join(' · ')}
                                  </p>
                                </div>
                              )}

                              <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                                {safeUrl ? (
                                  <a
                                    href={safeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#830E50] hover:bg-[#6D0B42] text-white text-xs font-semibold transition-colors"
                                  >
                                    <span>{strings.results.viewOriginalSourceBtn}</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                ) : (
                                  <p className="text-[11px] text-[#634B59]">
                                    {strings.results.sourceUrlMissingNote}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grounded Claims, Withheld Notices & Boundary Reminder */}
          {Array.isArray(insight.verifiedClaims) && insight.verifiedClaims.length > 0 && (
            <div className="rounded-xl bg-white border border-[#F0DCE8] p-4 space-y-2">
              {insight.verifiedClaims.map((claim, cIdx) => (
                <div key={cIdx} className="space-y-0.5">
                  <p className="text-xs md:text-sm text-[#33202B] leading-relaxed">
                    {isHi && claim.claimTextHi ? claim.claimTextHi : claim.claimText}
                  </p>
                  <p className="text-[11px] text-[#634B59] font-mono-tabular">
                    [{claim.verificationStatus} · evidence: {claim.evidenceIds.join(', ')}]
                  </p>
                  {(!isHi || claim.claimTextHi) && <IndianVoiceButton
                    language={language} text={[
                      insight.evidenceStatus === 'demo-unverified' && (language === 'mr' ? 'या संदर्भाची पडताळणी झालेली नाही.' : isHi ? 'यह संदर्भ अभी सत्यापित नहीं है।' : 'This reference is unverified.'),
                      strings.results.classicalNotClinicalNote,
                      isHi ? claim.claimTextHi : claim.claimText,
                    ].filter(Boolean).join(' ')}
                  />}
                </div>
              ))}
            </div>
          )}

          {(insight.uncertaintyMessage || insight.withheldClaimsCount > 0) && (
            <div className="flex items-start gap-2 text-xs text-[#78350F] bg-[#FFFBEB] rounded-xl border border-[#EBD39C] p-3">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {insight.withheldClaimsCount > 0 ? withheldExplanation(insight.withheldCategories, language) : (isHi ? insight.uncertaintyMessageHi : insight.uncertaintyMessage) ||
                  `${insight.withheldClaimsCount} ${strings.results.withheldClaimsNotice}`}
              </span>
            </div>
          )}

          <p className="text-[11px] text-[#634B59] leading-relaxed bg-[#FAF5F8] rounded-xl border border-[#F2E8EE] p-3">
            {strings.results.classicalNotClinicalNote}
          </p>
        </div>
      )}
    </article>
  );
}
