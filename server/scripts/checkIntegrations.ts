import 'dotenv/config';
import {
  runIntegrationDiagnostics,
  type IntegrationDiagnosticReport,
} from '../services/integrationDiagnosticService.ts';
import { DEFAULT_WEATHER_LOCATION } from '../services/weatherService.ts';

function parseArgs(argv: string[]) {
  let probeLiveWeather = true;
  let serverUrl = '';
  let city = DEFAULT_WEATHER_LOCATION;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--no-live-weather') {
      probeLiveWeather = false;
    } else if (arg === '--live-weather') {
      probeLiveWeather = true;
    } else if (arg === '--server' && argv[i + 1]) {
      serverUrl = argv[i + 1].trim();
      i += 1;
    } else if (arg === '--city' && argv[i + 1]) {
      city = argv[i + 1].trim();
      i += 1;
    }
  }

  return { probeLiveWeather, serverUrl, city };
}

function formatReport(report: IntegrationDiagnosticReport): void {
  console.log(`\nAharaLens Integration Diagnostic (${report.checkedAt})`);
  console.log(`Live weather probe executed: ${report.probeLiveWeatherExecuted ? 'YES' : 'NO'}\n`);

  for (const item of report.integrations) {
    console.log(
      `- ${item.name}: config=${item.configurationStatus} | connection=${item.connectionStatus}`
    );
    console.log(`  Detail: ${item.detail}`);
    if (item.weatherSample) {
      const s = item.weatherSample;
      console.log(
        `  Sample (${s.weatherSource}): ${s.locationName ?? 'N/A'}, ${s.locationRegion ?? 'N/A'}, ${s.locationCountry ?? 'N/A'} | temp=${s.temperatureC}°C | humidity=${s.humidityPercent}% | precip=${s.precipitationMm}mm | wind=${s.windKph}km/h | condition="${s.weatherCondition}"`
      );
    }
  }
  console.log('');
}

async function main(): Promise<void> {
  const { probeLiveWeather, serverUrl, city } = parseArgs(process.argv.slice(2));

  if (serverUrl) {
    const endpoint = new URL('/api/diagnostics/integrations', serverUrl);
    if (probeLiveWeather) {
      endpoint.searchParams.set('probeWeather', 'true');
    }
    endpoint.searchParams.set('city', city);

    const response = await fetch(endpoint.toString(), {
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.error(`Server diagnostic check returned HTTP ${response.status}`);
      process.exitCode = 1;
      return;
    }
    const report = (await response.json()) as IntegrationDiagnosticReport;
    formatReport(report);
    return;
  }

  const report = await runIntegrationDiagnostics({
    probeLiveWeather,
    city,
    bypassCache: true,
  });
  formatReport(report);
}

main().catch((error) => {
  console.error(
    'Integration diagnostic check failed:',
    error instanceof Error ? error.message : 'Unknown error'
  );
  process.exitCode = 1;
});
