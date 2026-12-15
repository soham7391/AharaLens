@echo off
setlocal
cd /d "%~dp0"
echo AharaLens - Know Your Label
echo Keep the demo server window open during the presentation.
node -e "fetch('http://127.0.0.1:4180/api/capabilities',{signal:AbortSignal.timeout(3000)}).then(async r=>{if(!r.ok || (await r.json()).ayurParamMode!=='live')process.exit(1)}).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:4180/"
  exit /b
)
echo Wait until the demo is ready, then open http://127.0.0.1:4180/ in Chrome or Edge.
call npm.cmd run demo
pause
