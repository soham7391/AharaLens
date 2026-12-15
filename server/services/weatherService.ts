import type { SeasonalContext, UserProfile } from '../../src/types/ayurveda.ts';
import { filterSeasonalTipsForProfile, isPediatricUser } from './safetyService.ts';

export const DEFAULT_WEATHER_LOCATION = 'Mumbai, Maharashtra, India';
const DEFAULT_WEATHER_TIMEOUT_MS = 5000;
const DEFAULT_WEATHER_CACHE_TTL_MS = 12 * 60 * 1000; // 12 minutes

interface RituDefinition {
  rituName: string;
  rituNameHi: string;
  rituSanskrit: string;
  rituSummary: string;
  rituSummaryHi: string;
  considerations: string[];
  considerationsHi: string[];
}

export interface NormalizedWeatherPayload {
  cityRegion: string;
  locationName: string | null;
  locationRegion: string | null;
  locationCountry: string | null;
  temperatureC: number | null;
  humidityPercent: number | null;
  precipitationMm: number | null;
  windKph: number | null;
  weatherCondition: string;
  weatherConditionHi: string;
  weatherCode: number | null;
  lastUpdatedEpoch: number | null;
  weatherSource: 'open-meteo' | 'weatherapi';
  backupProviderUsed: boolean;
}

export interface WeatherProbeResult {
  provider: 'open-meteo' | 'weatherapi';
  configured: boolean;
  connected: boolean;
  httpStatus: number | null;
  payload: NormalizedWeatherPayload | null;
  errorSummary: string | null;
}

interface WeatherCacheEntry {
  expiresAt: number;
  payload: NormalizedWeatherPayload;
}

type FetchFn = typeof fetch;

const weatherCache = new Map<string, WeatherCacheEntry>();
const inFlightWeatherLookups = new Map<string, Promise<NormalizedWeatherPayload | null>>();
let customFetchForTesting: FetchFn | null = null;

export function setWeatherFetchForTesting(fetchImpl: FetchFn | null): void {
  customFetchForTesting = fetchImpl;
}

export function clearWeatherCache(): void {
  weatherCache.clear();
  inFlightWeatherLookups.clear();
}

export function getWeatherCacheSize(): number {
  return weatherCache.size;
}

function getActiveFetch(): FetchFn {
  return customFetchForTesting ?? globalThis.fetch;
}

function getWeatherTimeoutMs(): number {
  const parsed = Number(process.env.WEATHER_TIMEOUT_MS);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_WEATHER_TIMEOUT_MS;
}

function getWeatherCacheTtlMs(): number {
  const raw = process.env.WEATHER_CACHE_TTL_MS;
  if (raw === undefined || raw.trim() === '') return DEFAULT_WEATHER_CACHE_TTL_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_WEATHER_CACHE_TTL_MS;
}

function getWeatherApiKey(): string | null {
  const key = process.env.WEATHERAPI_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function getBackupProviderStatus(): 'configured' | 'not-configured' {
  return getWeatherApiKey() ? 'configured' : 'not-configured';
}

function normalizeMonthIndex(monthIndex: number): number {
  return ((Math.trunc(monthIndex) % 12) + 12) % 12;
}

export function resolveRituFromCalendarAndWeather(
  monthIndex: number,
  tempC: number | null,
  humidity: number | null
): RituDefinition {
  const month = normalizeMonthIndex(monthIndex);

  if (tempC !== null && tempC >= 32) {
    return {
      rituName: 'Grishma-like Warm Conditions',
      rituNameHi: 'ग्रीष्म-सदृश उष्ण मौसम',
      rituSanskrit: 'ग्रीष्म ऋतु',
      rituSummary: 'Warm ambient conditions emphasize hydration, cooling herbs, and lighter spice heat.',
      rituSummaryHi: 'गर्म वातावरण में पर्याप्त जल, शीतल जड़ी-बूटियों और सौम्य मसालों को प्राथमिकता दी जाती है।',
      considerations: [
        'Balance strongly warming spices (black pepper, dry ginger) with cooling aromatics such as fennel or coriander.',
        'Favor fresh, hydrated meals rather than dry, heavily salted packaged snacks.',
      ],
      considerationsHi: [
        'तीखे व उष्ण मसालों (काली मिर्च, सोंठ) को सौंफ या धनिया जैसे शीतल मसालों से संतुलित करें।',
        'सूखे व अधिक नमक वाले स्नैक्स की तुलना में ताज़ा व तरल आहार चुनें।',
      ],
    };
  }

  if (
    (humidity !== null && humidity >= 78 && month >= 5 && month <= 8) ||
    (month === 6 || month === 7)
  ) {
    return {
      rituName: 'Varsha (Monsoon / Humid)',
      rituNameHi: 'वर्षा ऋतु (नमी युक्त मौसम)',
      rituSanskrit: 'वर्षा ऋतु',
      rituSummary: 'High humidity tends to slow digestive readiness; warm, freshly cooked meals are traditionally favored.',
      rituSummaryHi: 'अधिक नमी वाले मौसम में पाचन अग्नि मंद हो सकती है; गर्म व ताज़ा पका भोजन अनुकूल माना जाता है।',
      considerations: [
        'Check packaged foods carefully for moisture-sensitive spoilage or heavy fried oils.',
        'Mild warming spices such as ginger and cumin are classically used in moderation.',
      ],
      considerationsHi: [
        'नमी के मौसम में पैकेटबंद व तले हुए खाद्य पदार्थों की ताज़गी पर विशेष ध्यान दें।',
        'अदरक व जीरे जैसे हल्के उष्ण मसाले संतुलित मात्रा में उपयोगी रहते हैं।',
      ],
    };
  }

  if (month === 10 || month === 11) {
    return {
      rituName: 'Hemanta (Early Winter / Cool Transition)',
      rituNameHi: 'हेमन्त ऋतु (प्रारंभिक शीत)',
      rituSanskrit: 'हेमन्त ऋतु',
      rituSummary:
        'Cooler autumn-to-winter air supports steadier digestive capacity and gentle warming spices with wholesome unctuous foods.',
      rituSummaryHi:
        'शरद से शीत की ओर बढ़ते मौसम में पाचन शक्ति अपेक्षाकृत सुदृढ़ रहती है और हल्के गर्म व स्निग्ध आहार अनुकूल माने जाते हैं।',
      considerations: [
        'Warm herbal infusions (ginger, cardamom, tulsi) pair naturally with cool mornings and evenings.',
        'Dry packaged crackers or puffed snacks can feel extra drying in crisp weather unless paired with warm liquids.',
      ],
      considerationsHi: [
        'ठंडी सुबह व शाम में अदरक, इलायची या तुलसी का गुनगुना पेय सहज रहता है।',
        'शुष्क मौसम में सूखे पैकेटबंद स्नैक्स के साथ पर्याप्त गुनगुना तरल लेना उपयोगी होता है।',
      ],
    };
  }

  if (month === 0 || month === 1) {
    return {
      rituName: 'Shishira (Late Winter)',
      rituNameHi: 'शिशिर ऋतु (शीत काल)',
      rituSanskrit: 'शिशिर ऋतु',
      rituSummary: 'Cold, dry conditions call for warm, nourishing meals and gentle digestive spices.',
      rituSummaryHi: 'ठंडे व शुष्क मौसम में गर्म, पोषक आहार और सौम्य पाचक मसालों को प्राथमिकता दी जाती है।',
      considerations: [
        'Avoid relying heavily on chilled beverages or excessively dry snacks.',
        'Whole grains, sesame, and mild warming spices align with classical winter guidance.',
      ],
      considerationsHi: [
        'अत्यधिक ठंडे पेय और सूखे स्नैक्स का अधिक सेवन कम रखें।',
        'साबुत अनाज, तिल और हल्के गर्म मसाले शीत ऋतु के अनुकूल माने जाते हैं।',
      ],
    };
  }

  if (month === 2 || month === 3) {
    return {
      rituName: 'Vasanta (Spring)',
      rituNameHi: 'वसन्त ऋतु',
      rituSanskrit: 'वसन्त ऋतु',
      rituSummary: 'Transitional spring weather emphasizes lighter, less sugary foods and gentle bitter-pungent herbs.',
      rituSummaryHi: 'वसन्त में हल्का, कम मीठा व कम चिकना आहार तथा तिक्त-कटु मसालों का संतुलित प्रयोग अनुकूल माना जाता है।',
      considerations: [
        'Limit heavy dairy desserts and concentrated added sugars in packaged snacks.',
        'Light spices such as turmeric, black pepper, and ginger help counter spring sluggishness.',
      ],
      considerationsHi: [
        'अत्यधिक मीठे, भारी व डेयरी-प्रधान पैकेटबंद स्नैक्स सीमित रखें।',
        'हल्दी, काली मिर्च व सोंठ जैसे हल्के मसाले ऋतु अनुकूल रहते हैं।',
      ],
    };
  }

  if (month === 4 || month === 5) {
    return {
      rituName: 'Grishma (Summer)',
      rituNameHi: 'ग्रीष्म ऋतु',
      rituSanskrit: 'ग्रीष्म ऋतु',
      rituSummary: 'Warm summer conditions favor cooling tastes, gentle hydration, and restraint with fiery spices.',
      rituSummaryHi: 'ग्रीष्म में शीतल, जलयुक्त और कम तीखे आहार का सेवन पारंपरिक रूप से उपयुक्त बताया गया है।',
      considerations: [
        'Watch for concentrated black pepper, dry ginger, or excessive salt in snack blends.',
        'Cooling aromatics such as fennel, cardamom, and coriander fit warmer afternoons.',
      ],
      considerationsHi: [
        'अधिक काली मिर्च, सोंठ या अधिक नमक वाले स्नैक्स से संतुलन रखें।',
        'सौंफ, इलायची और धनिया गर्म दोपहर के लिए सौम्य विकल्प हैं।',
      ],
    };
  }

  return {
    rituName: 'Sharad (Post-Monsoon Autumn)',
    rituNameHi: 'शरद ऋतु',
    rituSanskrit: 'शरद ऋतु',
    rituSummary: 'Clear autumn warmth encourages gentle, non-irritating foods and moderation with sharp or sour additives.',
    rituSummaryHi: 'शरद ऋतु में सौम्य, कम तीखे और कम अम्लीय आहार को संतुलन के लिए उपयुक्त माना गया है।',
    considerations: [
      'Moderate sharp acidity (such as citric acid) and fiery chili/pepper blends.',
      'Sweet-cooling spices like cardamom, fennel, and raisins are traditionally gentle.',
    ],
    considerationsHi: [
      'अधिक खट्टे योजक (जैसे साइट्रिक एसिड) व तेज मिर्च-मसालों में संयम रखें।',
      'इलायची, सौंफ और मुनक्का पारंपरिक रूप से सौम्य माने जाते हैं।',
    ],
  };
}

function mapOpenMeteoWeatherCode(code: number | null): { en: string; hi: string } {
  if (code === null) return { en: 'Current conditions', hi: 'वर्तमान मौसम' };
  if (code === 0) return { en: 'Clear sky', hi: 'साफ़ आसमान' };
  if (code <= 3) return { en: 'Partly cloudy', hi: 'आंशिक बादल' };
  if (code <= 48) return { en: 'Misty / Foggy', hi: 'कोहरा / धुंध' };
  if (code <= 67) return { en: 'Light to moderate rain', hi: 'हल्की से मध्यम वर्षा' };
  if (code <= 77) return { en: 'Cold / Snow showers', hi: 'शीत / हिमपात' };
  if (code <= 82) return { en: 'Rain showers', hi: 'बौछारें' };
  return { en: 'Thunderstorm / Changeable', hi: 'बदलता मौसम' };
}

function mapWeatherApiConditionToHindi(code: number | null, fallbackText: string): string {
  if (code === 1000) return 'साफ़ / धूप';
  if (code === 1003) return 'आंशिक बादल';
  if (code === 1006 || code === 1009) return 'बादल छाए';
  if (code === 1030 || code === 1135 || code === 1147) return 'धुंध / कोहरा';
  if (code !== null && code >= 1150 && code <= 1201) return 'हल्की से मध्यम वर्षा';
  if (code !== null && code >= 1240 && code <= 1246) return 'वर्षा बौछारें';
  if (code !== null && code >= 1273) return 'गरज के साथ वर्षा';
  return fallbackText;
}

export function applyProfileSafetyToRitu(
  ritu: RituDefinition,
  profile?: UserProfile
): { considerations: string[]; considerationsHi: string[] } {
  if (!profile) {
    return {
      considerations: ritu.considerations,
      considerationsHi: ritu.considerationsHi,
    };
  }
  if (isPediatricUser(profile)) {
    return { considerations: [], considerationsHi: [] };
  }
  const filtered = filterSeasonalTipsForProfile(
    ritu.considerations,
    ritu.considerationsHi,
    profile
  );
  return {
    considerations: filtered.en,
    considerationsHi: filtered.hi,
  };
}

function formatDisplayCityRegion(
  requestedCity: string,
  isExplicitUserLocation: boolean,
  name: string | null,
  region: string | null,
  country: string | null
): string {
  const parts: string[] = [];
  if (name) parts.push(name);
  if (region && region.toLowerCase() !== (name ?? '').toLowerCase()) {
    parts.push(region);
  }
  if (country && country.toLowerCase() !== (region ?? '').toLowerCase()) {
    parts.push(country);
  }
  const combined = parts.join(', ');
  if (!combined) return requestedCity;

  if (isExplicitUserLocation) {
    const primaryQueryToken = requestedCity.split(',')[0]?.trim().toLowerCase() ?? '';
    const asksForMumbai = requestedCity.toLowerCase().includes('mumbai');
    if (!asksForMumbai && combined.toLowerCase().includes('mumbai')) {
      return requestedCity;
    }
    if (primaryQueryToken && name && !name.toLowerCase().includes(primaryQueryToken) && !combined.toLowerCase().includes(primaryQueryToken)) {
      return requestedCity;
    }
  }

  return combined;
}

function parseOpenMeteoEpoch(timeVal: unknown): number | null {
  if (typeof timeVal === 'number' && Number.isFinite(timeVal)) {
    return Math.floor(timeVal);
  }
  if (typeof timeVal === 'string' && timeVal.trim()) {
    const parsedMs = Date.parse(timeVal);
    if (Number.isFinite(parsedMs)) {
      return Math.floor(parsedMs / 1000);
    }
  }
  return null;
}

async function fetchFromOpenMeteo(
  cleanCity: string,
  isExplicitUserLocation: boolean,
  timeoutMs: number
): Promise<NormalizedWeatherPayload | null> {
  const fetchFn = getActiveFetch();
  const parts = cleanCity
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const queryCity = parts[0] || 'Mumbai';
  const hintParts = parts.slice(1).map((p) => p.toLowerCase());

  const geoRes = await fetchFn(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryCity)}&count=5&language=en&format=json`,
    { signal: AbortSignal.timeout(timeoutMs) }
  );

  if (!geoRes.ok) {
    return null;
  }

  const geoData = (await geoRes.json()) as {
    results?: Array<{
      latitude?: unknown;
      longitude?: unknown;
      name?: unknown;
      admin1?: unknown;
      country?: unknown;
    }>;
  };

  const results = Array.isArray(geoData?.results) ? geoData.results : [];
  if (results.length === 0) {
    return null;
  }

  const loc =
    (hintParts.length > 0
      ? results.find((r) => {
          const admin1 = typeof r.admin1 === 'string' ? r.admin1 : '';
          const country = typeof r.country === 'string' ? r.country : '';
          const haystack = `${admin1} ${country}`.toLowerCase();
          return hintParts.every((h) => haystack.includes(h));
        })
      : undefined) ?? results[0];

  if (
    !loc ||
    typeof loc.latitude !== 'number' ||
    !Number.isFinite(loc.latitude) ||
    typeof loc.longitude !== 'number' ||
    !Number.isFinite(loc.longitude) ||
    typeof loc.name !== 'string' ||
    loc.name.trim().length === 0
  ) {
    return null;
  }

  const wxRes = await fetchFn(
    `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code`,
    { signal: AbortSignal.timeout(timeoutMs) }
  );

  if (!wxRes.ok) {
    return null;
  }

  const wxData = (await wxRes.json()) as {
    current?: {
      time?: unknown;
      temperature_2m?: unknown;
      relative_humidity_2m?: unknown;
      precipitation?: unknown;
      wind_speed_10m?: unknown;
      weather_code?: unknown;
    };
  };

  const current = wxData?.current;
  if (
    !current ||
    typeof current.temperature_2m !== 'number' ||
    !Number.isFinite(current.temperature_2m) ||
    typeof current.relative_humidity_2m !== 'number' ||
    !Number.isFinite(current.relative_humidity_2m)
  ) {
    return null;
  }

  const locationName = loc.name.trim();
  const locationRegion = typeof loc.admin1 === 'string' && loc.admin1.trim() ? loc.admin1.trim() : null;
  const locationCountry = typeof loc.country === 'string' && loc.country.trim() ? loc.country.trim() : null;

  const weatherCode =
    typeof current.weather_code === 'number' && Number.isFinite(current.weather_code)
      ? Math.trunc(current.weather_code)
      : null;
  const cond = mapOpenMeteoWeatherCode(weatherCode);

  return {
    cityRegion: formatDisplayCityRegion(
      cleanCity,
      isExplicitUserLocation,
      locationName,
      locationRegion,
      locationCountry
    ),
    locationName,
    locationRegion,
    locationCountry,
    temperatureC: Math.round(current.temperature_2m * 10) / 10,
    humidityPercent: Math.round(current.relative_humidity_2m),
    precipitationMm:
      typeof current.precipitation === 'number' && Number.isFinite(current.precipitation)
        ? Math.round(current.precipitation * 10) / 10
        : null,
    windKph:
      typeof current.wind_speed_10m === 'number' && Number.isFinite(current.wind_speed_10m)
        ? Math.round(current.wind_speed_10m * 10) / 10
        : null,
    weatherCondition: cond.en,
    weatherConditionHi: cond.hi,
    weatherCode,
    lastUpdatedEpoch: parseOpenMeteoEpoch(current.time),
    weatherSource: 'open-meteo',
    backupProviderUsed: false,
  };
}

function sanitizeWeatherErrorMessage(error: unknown, apiKey?: string | null): string {
  const raw = error instanceof Error ? `${error.name}: ${error.message}` : 'Unknown weather lookup error';
  let sanitized = raw.replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED]');
  if (apiKey && apiKey.trim().length > 0) {
    sanitized = sanitized.split(apiKey.trim()).join('[REDACTED]');
  }
  return sanitized;
}

interface WeatherApiFetchOutcome {
  payload: NormalizedWeatherPayload | null;
  httpStatus: number | null;
  errorSummary: string | null;
}

async function fetchFromWeatherApiWithMeta(
  cleanCity: string,
  isExplicitUserLocation: boolean,
  apiKey: string,
  timeoutMs: number
): Promise<WeatherApiFetchOutcome> {
  const fetchFn = getActiveFetch();
  const endpoint = new URL('https://api.weatherapi.com/v1/current.json');
  endpoint.searchParams.set('key', apiKey);
  endpoint.searchParams.set('q', cleanCity);
  endpoint.searchParams.set('aqi', 'no');

  const res = await fetchFn(endpoint.toString(), {
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    return {
      payload: null,
      httpStatus: res.status,
      errorSummary: `WeatherAPI returned HTTP ${res.status}`,
    };
  }

  const data = (await res.json()) as {
    location?: {
      name?: unknown;
      region?: unknown;
      country?: unknown;
    };
    current?: {
      temp_c?: unknown;
      humidity?: unknown;
      precip_mm?: unknown;
      wind_kph?: unknown;
      last_updated_epoch?: unknown;
      condition?: {
        text?: unknown;
        code?: unknown;
      };
    };
  };

  if (
    !data?.location ||
    typeof data.location.name !== 'string' ||
    data.location.name.trim().length === 0 ||
    !data?.current ||
    typeof data.current.temp_c !== 'number' ||
    !Number.isFinite(data.current.temp_c) ||
    typeof data.current.humidity !== 'number' ||
    !Number.isFinite(data.current.humidity)
  ) {
    return {
      payload: null,
      httpStatus: res.status,
      errorSummary: 'WeatherAPI response missing required location or meteorological fields',
    };
  }

  const locationName = data.location.name.trim();
  const locationRegion =
    typeof data.location.region === 'string' && data.location.region.trim()
      ? data.location.region.trim()
      : null;
  const locationCountry =
    typeof data.location.country === 'string' && data.location.country.trim()
      ? data.location.country.trim()
      : null;

  const conditionText =
    typeof data.current.condition?.text === 'string' && data.current.condition.text.trim()
      ? data.current.condition.text.trim()
      : 'Current conditions';
  const conditionCode =
    typeof data.current.condition?.code === 'number' && Number.isFinite(data.current.condition.code)
      ? Math.trunc(data.current.condition.code)
      : null;

  return {
    httpStatus: res.status,
    errorSummary: null,
    payload: {
      cityRegion: formatDisplayCityRegion(
        cleanCity,
        isExplicitUserLocation,
        locationName,
        locationRegion,
        locationCountry
      ),
      locationName,
      locationRegion,
      locationCountry,
      temperatureC: Math.round(data.current.temp_c * 10) / 10,
      humidityPercent: Math.round(data.current.humidity),
      precipitationMm:
        typeof data.current.precip_mm === 'number' && Number.isFinite(data.current.precip_mm)
          ? Math.round(data.current.precip_mm * 10) / 10
          : null,
      windKph:
        typeof data.current.wind_kph === 'number' && Number.isFinite(data.current.wind_kph)
          ? Math.round(data.current.wind_kph * 10) / 10
          : null,
      weatherCondition: conditionText,
      weatherConditionHi: mapWeatherApiConditionToHindi(conditionCode, conditionText),
      weatherCode: conditionCode,
      lastUpdatedEpoch:
        typeof data.current.last_updated_epoch === 'number' &&
        Number.isFinite(data.current.last_updated_epoch)
          ? Math.trunc(data.current.last_updated_epoch)
          : null,
      weatherSource: 'weatherapi',
      backupProviderUsed: true,
    },
  };
}

async function fetchFromWeatherApi(
  cleanCity: string,
  isExplicitUserLocation: boolean,
  apiKey: string,
  timeoutMs: number
): Promise<NormalizedWeatherPayload | null> {
  const result = await fetchFromWeatherApiWithMeta(cleanCity, isExplicitUserLocation, apiKey, timeoutMs);
  return result.payload;
}

function buildSeasonalContextResponse(
  payload: NormalizedWeatherPayload | null,
  fallbackCity: string,
  monthIndex: number,
  profile?: UserProfile
): SeasonalContext {
  const backupProviderStatus = getBackupProviderStatus();

  if (payload) {
    const ritu = resolveRituFromCalendarAndWeather(
      monthIndex,
      payload.temperatureC,
      payload.humidityPercent
    );
    const safeTips = applyProfileSafetyToRitu(ritu, profile);

    return {
      ...payload,
      backupProviderStatus,
      weatherUnavailable: false,
      seasonalContextSource: 'calendar-ritu',
      rituName: ritu.rituName,
      rituNameHi: ritu.rituNameHi,
      rituSanskrit: ritu.rituSanskrit,
      rituSummary: ritu.rituSummary,
      rituSummaryHi: ritu.rituSummaryHi,
      seasonalConsiderations: safeTips.considerations,
      seasonalConsiderationsHi: safeTips.considerationsHi,
    };
  }

  // Both providers failed (or backup not configured after primary failure):
  // Return explicit unavailable status with strictly null meteorological measurements
  return calendarContext(fallbackCity, monthIndex, profile, backupProviderStatus);
}

export function calendarContext(fallbackCity: string, monthIndex: number, profile?: UserProfile,
  backupProviderStatus: SeasonalContext['backupProviderStatus'] = 'not-configured'): SeasonalContext {
  const calendarRitu = resolveRituFromCalendarAndWeather(monthIndex, null, null);
  const safeFallbackTips = applyProfileSafetyToRitu(calendarRitu, profile);

  return {
    cityRegion: fallbackCity,
    locationName: null,
    locationRegion: null,
    locationCountry: null,
    temperatureC: null,
    humidityPercent: null,
    precipitationMm: null,
    windKph: null,
    weatherCondition: 'Live meteorological weather unavailable',
    weatherConditionHi: 'लाइव मौसम डेटा उपलब्ध नहीं है',
    weatherCode: null,
    lastUpdatedEpoch: null,
    weatherSource: 'unavailable',
    backupProviderUsed: false,
    backupProviderStatus,
    weatherUnavailable: true,
    seasonalContextSource: 'calendar-ritu',
    rituName: calendarRitu.rituName,
    rituNameHi: calendarRitu.rituNameHi,
    rituSanskrit: calendarRitu.rituSanskrit,
    rituSummary: calendarRitu.rituSummary,
    rituSummaryHi: calendarRitu.rituSummaryHi,
    seasonalConsiderations: safeFallbackTips.considerations,
    seasonalConsiderationsHi: safeFallbackTips.considerationsHi,
  };
}

async function resolveWeatherPayloadWithFailover(
  cleanCity: string,
  isExplicitUserLocation: boolean,
  timeoutMs: number
): Promise<NormalizedWeatherPayload | null> {
  let resolvedPayload: NormalizedWeatherPayload | null = null;

  // 1. Primary Provider: Open-Meteo
  try {
    resolvedPayload = await fetchFromOpenMeteo(cleanCity, isExplicitUserLocation, timeoutMs);
  } catch (error) {
    const message = sanitizeWeatherErrorMessage(error);
    console.warn(`Open-Meteo weather lookup failed (${message}); checking backup provider.`);
  }

  // 2. Automatic Backup Provider: WeatherAPI.com (only when Open-Meteo failed/incomplete)
  if (!resolvedPayload) {
    const weatherApiKey = getWeatherApiKey();
    if (weatherApiKey) {
      try {
        resolvedPayload = await fetchFromWeatherApi(
          cleanCity,
          isExplicitUserLocation,
          weatherApiKey,
          timeoutMs
        );
      } catch (error) {
        const message = sanitizeWeatherErrorMessage(error, weatherApiKey);
        console.warn(`WeatherAPI backup lookup failed (${message}); weather marked unavailable.`);
      }
    }
  }

  return resolvedPayload;
}

export async function probeOpenMeteoDirect(
  cityRegion = DEFAULT_WEATHER_LOCATION
): Promise<WeatherProbeResult> {
  const cleanCity = (cityRegion ?? '').trim() || DEFAULT_WEATHER_LOCATION;
  try {
    const payload = await fetchFromOpenMeteo(cleanCity, true, getWeatherTimeoutMs());
    if (!payload) {
      return {
        provider: 'open-meteo',
        configured: true,
        connected: false,
        httpStatus: null,
        payload: null,
        errorSummary: 'Open-Meteo returned no resolved location or forecast payload',
      };
    }
    return {
      provider: 'open-meteo',
      configured: true,
      connected: true,
      httpStatus: 200,
      payload,
      errorSummary: null,
    };
  } catch (error) {
    return {
      provider: 'open-meteo',
      configured: true,
      connected: false,
      httpStatus: null,
      payload: null,
      errorSummary: sanitizeWeatherErrorMessage(error),
    };
  }
}

export async function probeWeatherApiDirect(
  cityRegion = DEFAULT_WEATHER_LOCATION
): Promise<WeatherProbeResult> {
  const weatherApiKey = getWeatherApiKey();
  if (!weatherApiKey) {
    return {
      provider: 'weatherapi',
      configured: false,
      connected: false,
      httpStatus: null,
      payload: null,
      errorSummary: 'WEATHERAPI_API_KEY is not configured',
    };
  }

  const cleanCity = (cityRegion ?? '').trim() || DEFAULT_WEATHER_LOCATION;
  try {
    const outcome = await fetchFromWeatherApiWithMeta(
      cleanCity,
      true,
      weatherApiKey,
      getWeatherTimeoutMs()
    );
    return {
      provider: 'weatherapi',
      configured: true,
      connected: Boolean(outcome.payload),
      httpStatus: outcome.httpStatus,
      payload: outcome.payload,
      errorSummary: outcome.errorSummary,
    };
  } catch (error) {
    return {
      provider: 'weatherapi',
      configured: true,
      connected: false,
      httpStatus: null,
      payload: null,
      errorSummary: sanitizeWeatherErrorMessage(error, weatherApiKey),
    };
  }
}

export async function getSeasonalWeatherContext(
  cityRegion: string,
  profile?: UserProfile,
  monthOverride?: number
): Promise<SeasonalContext> {
  const trimmedInput = (cityRegion ?? '').trim();
  const isExplicitUserLocation = trimmedInput.length > 0;
  const cleanCity = isExplicitUserLocation ? trimmedInput : DEFAULT_WEATHER_LOCATION;
  const monthIndex = typeof monthOverride === 'number' ? monthOverride : new Date().getMonth();

  const cacheKey = cleanCity.toLowerCase();
  const ttlMs = getWeatherCacheTtlMs();
  if (ttlMs > 0) {
    const cached = weatherCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return buildSeasonalContextResponse(cached.payload, cleanCity, monthIndex, profile);
    }

    const existingInFlight = inFlightWeatherLookups.get(cacheKey);
    if (existingInFlight) {
      const sharedPayload = await existingInFlight;
      return buildSeasonalContextResponse(sharedPayload, cleanCity, monthIndex, profile);
    }
  }

  const timeoutMs = getWeatherTimeoutMs();
  let resolvedPayload: NormalizedWeatherPayload | null = null;

  if (ttlMs > 0) {
    const lookupPromise = (async () => {
      const payload = await resolveWeatherPayloadWithFailover(
        cleanCity,
        isExplicitUserLocation,
        timeoutMs
      );
      if (payload) {
        weatherCache.set(cacheKey, {
          expiresAt: Date.now() + ttlMs,
          payload,
        });
      }
      return payload;
    })();

    inFlightWeatherLookups.set(cacheKey, lookupPromise);
    try {
      resolvedPayload = await lookupPromise;
    } finally {
      inFlightWeatherLookups.delete(cacheKey);
    }
  } else {
    resolvedPayload = await resolveWeatherPayloadWithFailover(
      cleanCity,
      isExplicitUserLocation,
      timeoutMs
    );
  }

  return buildSeasonalContextResponse(resolvedPayload, cleanCity, monthIndex, profile);
}
