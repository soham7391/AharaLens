import fs from 'node:fs';
import path from 'node:path';
import { getAyurParamConfigStatus } from './ayurParamAdapter.ts';
import { isExternalOcrConfigured } from './ocrService.ts';
import { semanticVerifier } from './semanticVerifierInterface.ts';
import {
  DEFAULT_WEATHER_LOCATION,
  getBackupProviderStatus,
  probeOpenMeteoDirect,
  probeWeatherApiDirect,
  type WeatherProbeResult,
} from './weatherService.ts';

export type DiagnosticConfigurationStatus = 'CONFIGURED' | 'NOT CONFIGURED';
export type DiagnosticConnectionStatus =
  | 'CONNECTED'
  | 'NOT CONFIGURED'
  | 'UNAVAILABLE'
  | 'NOT TESTED';

export interface WeatherProbeSummary {
  cityQuery: string;
  httpStatus: number | null;
  locationName: string | null;
  locationRegion: string | null;
  locationCountry: string | null;
  temperatureC: number | null;
  humidityPercent: number | null;
  precipitationMm: number | null;
  windKph: number | null;
  weatherCondition: string | null;
  weatherSource: 'open-meteo' | 'weatherapi';
}

export interface IntegrationDiagnosticItem {
  id:
    | 'open-meteo'
    | 'weatherapi'
    | 'ayurparam'
    | 'ocr'
    | 'semantic-verifier'
    | 'firebase';
  name: string;
  configurationStatus: DiagnosticConfigurationStatus;
  connectionStatus: DiagnosticConnectionStatus;
  detail: string;
  weatherSample?: WeatherProbeSummary;
}

export interface IntegrationDiagnosticReport {
  checkedAt: string;
  probeLiveWeatherExecuted: boolean;
  integrations: IntegrationDiagnosticItem[];
}

export interface RunDiagnosticOptions {
  probeLiveWeather?: boolean;
  city?: string;
  bypassCache?: boolean;
}

interface CachedProbe {
  expiresAt: number;
  result: WeatherProbeResult;
}

const DEFAULT_PROBE_CACHE_TTL_MS = 12 * 60 * 1000;
let cachedOpenMeteoProbe: CachedProbe | null = null;
let cachedWeatherApiProbe: CachedProbe | null = null;

export function clearDiagnosticProbeCache(): void {
  cachedOpenMeteoProbe = null;
  cachedWeatherApiProbe = null;
}

function getProbeCacheTtlMs(): number {
  const raw = process.env.WEATHER_CACHE_TTL_MS;
  if (raw === undefined || raw.trim() === '') return DEFAULT_PROBE_CACHE_TTL_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_PROBE_CACHE_TTL_MS;
}

function toWeatherSummary(cityQuery: string, res: WeatherProbeResult): WeatherProbeSummary | undefined {
  if (!res.payload) return undefined;
  return {
    cityQuery,
    httpStatus: res.httpStatus,
    locationName: res.payload.locationName,
    locationRegion: res.payload.locationRegion,
    locationCountry: res.payload.locationCountry,
    temperatureC: res.payload.temperatureC,
    humidityPercent: res.payload.humidityPercent,
    precipitationMm: res.payload.precipitationMm,
    windKph: res.payload.windKph,
    weatherCondition: res.payload.weatherCondition,
    weatherSource: res.payload.weatherSource,
  };
}

function inspectFirebaseConfiguration(): IntegrationDiagnosticItem {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');

  if (!fs.existsSync(configPath)) {
    return {
      id: 'firebase',
      name: 'Firebase Authentication & Cloud Firestore',
      configurationStatus: 'NOT CONFIGURED',
      connectionStatus: 'UNAVAILABLE',
      detail: 'firebase-applet-config.json was not found.',
    };
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as Record<string, unknown>;
    const projectId = typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
    const appId = typeof parsed.appId === 'string' ? parsed.appId.trim() : '';
    const apiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '';
    const authDomain = typeof parsed.authDomain === 'string' ? parsed.authDomain.trim() : '';
    const firestoreDatabaseId =
      typeof parsed.firestoreDatabaseId === 'string' ? parsed.firestoreDatabaseId.trim() : '';
    const hasRules = fs.existsSync(rulesPath);

    const isValid =
      Boolean(projectId) &&
      projectId !== 'remixed-project-id' &&
      Boolean(appId) &&
      Boolean(apiKey) &&
      Boolean(authDomain) &&
      Boolean(firestoreDatabaseId);

    if (!isValid) {
      return {
        id: 'firebase',
        name: 'Firebase Authentication & Cloud Firestore',
        configurationStatus: 'NOT CONFIGURED',
        connectionStatus: 'UNAVAILABLE',
        detail: 'firebase-applet-config.json contains missing or placeholder configuration values.',
      };
    }

    return {
      id: 'firebase',
      name: 'Firebase Authentication & Cloud Firestore',
      configurationStatus: 'CONFIGURED',
      connectionStatus: 'NOT TESTED',
      detail: `Configured with project config and named Firestore database${hasRules ? ' (firestore.rules present)' : ' (firestore.rules missing)'}. Live Auth/Firestore session verification requires browser or emulator E2E testing.`,
    };
  } catch {
    return {
      id: 'firebase',
      name: 'Firebase Authentication & Cloud Firestore',
      configurationStatus: 'NOT CONFIGURED',
      connectionStatus: 'UNAVAILABLE',
      detail: 'firebase-applet-config.json could not be parsed.',
    };
  }
}

async function getOrRunWeatherProbe(
  provider: 'open-meteo' | 'weatherapi',
  city: string,
  bypassCache: boolean
): Promise<WeatherProbeResult> {
  const ttlMs = getProbeCacheTtlMs();
  const now = Date.now();

  if (!bypassCache && ttlMs > 0) {
    const existing = provider === 'open-meteo' ? cachedOpenMeteoProbe : cachedWeatherApiProbe;
    if (existing && existing.expiresAt > now) {
      return existing.result;
    }
  }

  const result =
    provider === 'open-meteo'
      ? await probeOpenMeteoDirect(city)
      : await probeWeatherApiDirect(city);

  if (ttlMs > 0) {
    const entry: CachedProbe = { expiresAt: now + ttlMs, result };
    if (provider === 'open-meteo') {
      cachedOpenMeteoProbe = entry;
    } else {
      cachedWeatherApiProbe = entry;
    }
  }

  return result;
}

export async function runIntegrationDiagnostics(
  options: RunDiagnosticOptions = {}
): Promise<IntegrationDiagnosticReport> {
  const probeLiveWeather = options.probeLiveWeather === true;
  const city = (options.city ?? '').trim() || DEFAULT_WEATHER_LOCATION;
  const bypassCache = options.bypassCache === true;

  // 1. Open-Meteo (Primary weather provider, no API key required)
  let openMeteoItem: IntegrationDiagnosticItem;
  if (probeLiveWeather) {
    const omRes = await getOrRunWeatherProbe('open-meteo', city, bypassCache);
    openMeteoItem = {
      id: 'open-meteo',
      name: 'Open-Meteo (Primary Weather)',
      configurationStatus: 'CONFIGURED',
      connectionStatus: omRes.connected ? 'CONNECTED' : 'UNAVAILABLE',
      detail: omRes.connected
        ? `Connected for ${omRes.payload?.locationName ?? city} (HTTP ${omRes.httpStatus ?? 200}).`
        : omRes.errorSummary || 'Open-Meteo probe failed.',
      weatherSample: toWeatherSummary(city, omRes),
    };
  } else {
    openMeteoItem = {
      id: 'open-meteo',
      name: 'Open-Meteo (Primary Weather)',
      configurationStatus: 'CONFIGURED',
      connectionStatus: 'NOT TESTED',
      detail: 'Public API requires no key; live weather probe was not requested.',
    };
  }

  // 2. WeatherAPI (Backup weather provider, requires WEATHERAPI_API_KEY)
  const weatherApiConfigured = getBackupProviderStatus() === 'configured';
  let weatherApiItem: IntegrationDiagnosticItem;
  if (!weatherApiConfigured) {
    weatherApiItem = {
      id: 'weatherapi',
      name: 'WeatherAPI.com (Backup Weather)',
      configurationStatus: 'NOT CONFIGURED',
      connectionStatus: 'NOT CONFIGURED',
      detail: 'WEATHERAPI_API_KEY is not set; manual server configuration required.',
    };
  } else if (probeLiveWeather) {
    const waRes = await getOrRunWeatherProbe('weatherapi', city, bypassCache);
    weatherApiItem = {
      id: 'weatherapi',
      name: 'WeatherAPI.com (Backup Weather)',
      configurationStatus: 'CONFIGURED',
      connectionStatus: waRes.connected ? 'CONNECTED' : 'UNAVAILABLE',
      detail: waRes.connected
        ? `Connected to WeatherAPI current.json for ${waRes.payload?.locationName ?? city} (HTTP ${waRes.httpStatus ?? 200}).`
        : waRes.errorSummary || 'WeatherAPI connection probe failed.',
      weatherSample: toWeatherSummary(city, waRes),
    };
  } else {
    weatherApiItem = {
      id: 'weatherapi',
      name: 'WeatherAPI.com (Backup Weather)',
      configurationStatus: 'CONFIGURED',
      connectionStatus: 'NOT TESTED',
      detail: 'WEATHERAPI_API_KEY is set; live weather probe was not requested.',
    };
  }

  // 3. AyurParam-2.9B (NEVER send actual inference requests from diagnostic check)
  const ayurStatus = getAyurParamConfigStatus();
  let ayurParamItem: IntegrationDiagnosticItem;
  if (ayurStatus.mode === 'misconfigured') {
    ayurParamItem = {
      id: 'ayurparam',
      name: `AyurParam (${ayurStatus.modelName})`,
      configurationStatus: 'NOT CONFIGURED',
      connectionStatus: 'UNAVAILABLE',
      detail: 'AYURPARAM_MODE=live is set without AYURPARAM_API_URL (fail-explicit mode active).',
    };
  } else if (ayurStatus.configured) {
    ayurParamItem = {
      id: 'ayurparam',
      name: `AyurParam (${ayurStatus.modelName})`,
      configurationStatus: 'CONFIGURED',
      connectionStatus: 'NOT TESTED',
      detail: `Endpoint configured in ${ayurStatus.mode} mode; live model inference not invoked during integration check.`,
    };
  } else {
    ayurParamItem = {
      id: 'ayurparam',
      name: `AyurParam (${ayurStatus.modelName})`,
      configurationStatus: 'NOT CONFIGURED',
      connectionStatus: 'NOT CONFIGURED',
      detail: `AYURPARAM_API_URL is not set (running in ${ayurStatus.mode} mode).`,
    };
  }

  // 4. OCR Service
  const ocrConfigured = isExternalOcrConfigured();
  const ocrItem: IntegrationDiagnosticItem = {
    id: 'ocr',
    name: 'External Packaged-Label OCR',
    configurationStatus: ocrConfigured ? 'CONFIGURED' : 'NOT CONFIGURED',
    connectionStatus: ocrConfigured ? 'NOT TESTED' : 'NOT CONFIGURED',
    detail: ocrConfigured
      ? 'OCR_SERVICE_URL is configured; live image extraction probe not executed.'
      : 'OCR_SERVICE_URL is not set; manual text and sample presets active.',
  };

  // 5. Independent Semantic Verifier
  const semanticStatus = semanticVerifier.getStatus();
  const semanticItem: IntegrationDiagnosticItem = {
    id: 'semantic-verifier',
    name: 'Independent Multilingual NLI Semantic Verifier',
    configurationStatus: semanticStatus.configured ? 'CONFIGURED' : 'NOT CONFIGURED',
    connectionStatus: 'UNAVAILABLE',
    detail: semanticStatus.configured
      ? 'SEMANTIC_VERIFIER_URL is set, but MultilingualNliVerifierStub remains unconnected (unavailable).'
      : 'SEMANTIC_VERIFIER_URL is not set; deterministic verification only.',
  };

  // 6. Firebase Configuration
  const firebaseItem = inspectFirebaseConfiguration();

  return {
    checkedAt: new Date().toISOString(),
    probeLiveWeatherExecuted: probeLiveWeather,
    integrations: [
      openMeteoItem,
      weatherApiItem,
      ayurParamItem,
      ocrItem,
      semanticItem,
      firebaseItem,
    ],
  };
}
