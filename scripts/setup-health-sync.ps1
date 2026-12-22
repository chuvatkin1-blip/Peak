# PEAK — Cloudflare Health Sync setup (Windows PowerShell)
# Run from the PEAK repository root. Requires Node.js and a Cloudflare account.
$ErrorActionPreference = "Stop"

if (-not (Test-Path ".\worker\wrangler.toml")) {
  throw "Open PowerShell in the PEAK repository root (the folder containing worker\wrangler.toml)."
}

Write-Host "`n[1/4] Checking Wrangler..." -ForegroundColor Cyan
npx wrangler --version
if ($LASTEXITCODE -ne 0) { throw "Wrangler could not start. Install Node.js, then retry." }

Write-Host "`n[2/4] Preparing the KV namespace..." -ForegroundColor Cyan
$existing = Read-Host "Does a HEALTH_SYNC namespace already exist in this Cloudflare account? (y/N)"
if ($existing -match "^(y|yes)$") {
  Write-Host "Get its id with: npx wrangler kv namespace list"
  $kvId = Read-Host "Paste the existing HEALTH_SYNC namespace id"
} else {
  npx wrangler kv namespace create HEALTH_SYNC
  if ($LASTEXITCODE -ne 0) { throw "Namespace creation failed. Check Cloudflare login and try again." }
  $kvId = Read-Host "`nPaste the namespace id shown above"
}
if ($kvId -notmatch "^[a-fA-F0-9]{32}$") { throw "That does not look like a Cloudflare KV namespace ID (32 hex characters)." }

$tomlPath = ".\worker\wrangler.toml"
$toml = Get-Content $tomlPath -Raw
if ($toml -match '(?m)^binding\s*=\s*"HEALTH_SYNC"') {
  $toml = [regex]::Replace($toml, '(?ms)\[\[kv_namespaces\]\]\s*binding\s*=\s*"HEALTH_SYNC"\s*id\s*=\s*"[^"]+"', '[[kv_namespaces]]' + [Environment]::NewLine + 'binding = "HEALTH_SYNC"' + [Environment]::NewLine + 'id = "' + $kvId + '"')
} else {
  $toml = $toml.TrimEnd() + [Environment]::NewLine + [Environment]::NewLine + '[[kv_namespaces]]' + [Environment]::NewLine + 'binding = "HEALTH_SYNC"' + [Environment]::NewLine + 'id = "' + $kvId + '"' + [Environment]::NewLine
}
Set-Content -Path $tomlPath -Value $toml -Encoding utf8
Write-Host "KV binding added to worker/wrangler.toml." -ForegroundColor Green

Write-Host "`n[3/4] Generating a private sync token..." -ForegroundColor Cyan
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
$token = ([BitConverter]::ToString($bytes)).Replace("-", "").ToLowerInvariant()
Write-Host "`nCOPY THIS TOKEN NOW. Do not send it in chat or commit it to GitHub:" -ForegroundColor Yellow
Write-Host $token -ForegroundColor Yellow
Write-Host "`nWhen Wrangler asks for the secret value, paste the token above."
npx wrangler secret put HEALTH_SYNC_TOKEN --config .\worker\wrangler.toml
if ($LASTEXITCODE -ne 0) { throw "Secret upload failed. Re-run: npx wrangler secret put HEALTH_SYNC_TOKEN --config .\worker\wrangler.toml" }

Write-Host "`n[4/4] Deploying the Worker..." -ForegroundColor Cyan
npx wrangler deploy --config .\worker\wrangler.toml
if ($LASTEXITCODE -ne 0) { throw "Deployment failed. Fix the Wrangler error and retry the deploy command." }

Write-Host "`nWorker deployed. Next: open PEAK → Settings → Apple Health and paste the same token, then create the daily iPhone Shortcut automation using docs/apple-health-auto-sync.md." -ForegroundColor Green
