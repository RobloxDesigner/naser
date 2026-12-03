# Publishes naser-v5 to naser.trade (Cloudflare Worker). Run: cd "$env:USERPROFILE\OneDrive\Desktop\Website\naser-v5"; .\deploy-v5.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
if (-not (Test-Path "wrangler.toml")) { throw "Production wrangler.toml is missing. Restore the verified local config; do not copy an older release blindly." }
node build.mjs
if ($LASTEXITCODE -ne 0) { throw "Build failed. Nothing was published." }
./run-tests.ps1
# The test runner throws on failure. Never deploy a failing build.
npx wrangler@4 deploy
if ($LASTEXITCODE -ne 0) { throw "Deploy failed. Run 'npx wrangler@4 login' and try again." }
node tools/check-production.mjs
if ($LASTEXITCODE -ne 0) { throw "Deployment submitted, but production verification failed. Inspect Cloudflare routing, Worker logs and D1 before declaring recovery." }
Write-Host "Deployment verified: https://naser.trade/u/naser" -ForegroundColor Green
