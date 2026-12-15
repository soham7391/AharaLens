import { createHash } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';
import { once } from 'node:events';

const model = '.local-ayurparam/model.gguf';
const mac = process.platform === 'darwin';
const runtime = mac ? ['/opt/homebrew/bin/llama-server','/usr/local/bin/llama-server'].find(existsSync) ?? 'llama-server'
  : '.local-ayurparam/runtime/llama-server.exe';
const evaluate = process.argv[2] === 'evaluate';
async function verify(path, expected) {
  const sha = createHash('sha256');
  for await (const chunk of createReadStream(path)) sha.update(chunk);
  if (sha.digest('hex') !== expected) throw new Error('Unexpected SHA-256 for ' + path);
}
if (!mac) await verify(runtime, '8f3d4c007ce18d85ceb1258030510c4270a4a6d4cc6273a29ac348d4a580f9a9');
await verify(model, 'c188720f790981a1fe13142dcfc6bea2bb2dc177484689bba66a5b8cac4fee94');
const probe = createServer();
probe.listen(0, '127.0.0.1');
await once(probe, 'listening');
const port = String(probe.address().port);
await new Promise(resolve => probe.close(resolve));
const url = 'http://127.0.0.1:' + port;
function startupFailure(error) {
  console.error('Local AyurParam could not start (' + error.code + '). ' +
    (mac ? 'Install llama.cpp with Homebrew and check llama-server --version.' : 'Check runtime permissions, Windows Application Control and installed dependencies.'));
  process.exit(1);
}
let server, child;
try {
  server = spawn(runtime, ['-m', model, '--host', '127.0.0.1', '--port', port,
    '-c', '2048', '-np', '1', '-t', '6', '--no-webui', '--log-disable'],
    { windowsHide: true, stdio: 'inherit' });
  server.once('error', startupFailure);
} catch (error) {
  startupFailure(error);
}
function stop() {
  child?.kill();
  server.kill();
}
process.once('exit', stop);
process.once('SIGINT', () => process.exit(130));
process.once('SIGTERM', () => process.exit(143));
try {
  console.log('Loading local AyurParam Q4_K_M with llama-server...');
  const deadline = Date.now() + 120000;
  while (true) {
    if (server.exitCode !== null || Date.now() > deadline) throw new Error('Local llama-server failed to start');
    const health = await fetch(url + '/health', { signal: AbortSignal.timeout(2000) }).catch(() => null);
    if (health?.ok) break;
    await wait(500);
  }
  const args = evaluate ? ['server/scripts/evaluate.ts', '--live'] : ['server.ts'];
  child = spawn(process.execPath, ['--import', 'tsx', ...args], {
    stdio: 'inherit', windowsHide: true,
    env: { ...process.env, AYURPARAM_MODE: 'live', AYURPARAM_API_FORMAT: 'llama-completion',
      AYURPARAM_API_URL: url + '/completion', AYURPARAM_API_KEY: '',
      PORT: process.env.PORT || '3001', AYURPARAM_MODEL_ID: 'AyurParam Q4_K_M (local passage selection)',
      AYURPARAM_MAX_CONCURRENCY: '1', AYURPARAM_MAX_RETRIES: '0', AYURPARAM_TIMEOUT_MS: '60000' },
  });
  process.exitCode = (await once(child, 'exit'))[0] ?? 1;
} finally {
  stop();
}
