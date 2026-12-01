# Publishes naser-v5 to naser.trade (Cloudflare Worker). Run: cd "$env:USERPROFILE\OneDrive\Desktop\Website\naser-v5"; .\deploy-v5.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
if (-not (Test-Path "wrangler.toml")) { Copy-Item "$root\..\naser-v4\wrangler.toml" "wrangler.toml" }
node build.mjs
if ($LASTEXITCODE -ne 0) { throw "Build failed. Nothing was published." }
./run-tests.ps1
npx wrangler@4 deploy
if ($LASTEXITCODE -ne 0) { throw "Deploy failed. Run 'npx wrangler@4 login' and try again." }
Write-Host "Done. Check https://www.naser.trade (Ctrl+F5)." -ForegroundColor Green
