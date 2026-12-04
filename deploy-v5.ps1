# Publishes naser-v5 to naser.trade (Cloudflare Worker). Run from the repo root: .\deploy-v5.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
# The committed wrangler.toml is the Workers Builds preview config (placeholders).
# Production ids stay in gitignored wrangler.local.toml. If pull says wrangler.toml
# would be overwritten, that file is the old production config: rename it to
# wrangler.local.toml, then pull again.
$config = "wrangler.local.toml"
if (-not (Test-Path $config)) { throw "Production config wrangler.local.toml is missing. Rename the existing production wrangler.toml to wrangler.local.toml (do not deploy the committed preview config)." }
$raw = Get-Content $config -Raw
if ($raw -match "REPLACE_WITH_YOUR_D1_DATABASE_ID" -or $raw -match "REPLACE_ME") { throw "wrangler.local.toml still has placeholders. Fill in the real ids before deploying." }
node build.mjs
if ($LASTEXITCODE -ne 0) { throw "Build failed. Nothing was published." }
./run-tests.ps1
# The test runner throws on failure. Never deploy a failing build.
npx wrangler@4 deploy --config $config
if ($LASTEXITCODE -ne 0) { throw "Deploy failed. Run 'npx wrangler@4 login' and try again." }
node tools/check-production.mjs
if ($LASTEXITCODE -ne 0) { throw "Deployment submitted, but production verification failed. Inspect Cloudflare routing, Worker logs and D1 before declaring recovery." }
Write-Host "Deployment verified: https://naser.trade/u/naser" -ForegroundColor Green
