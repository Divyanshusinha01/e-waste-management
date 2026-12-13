# Creates a claimable Neon project (no login required) and wires .env for Prisma.
# To keep it permanently: npx neonctl claim accept <project-id> then sign in at the URL.

$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot\..

if (Test-Path .neon) {
  Write-Host ".neon link already exists. Delete .neon or use claim status first."
}

npx neonctl claim create

if (Test-Path .env.local) {
  $neon = Get-Content .env.local -Raw
  $pooled = [regex]::Match($neon, 'DATABASE_URL="([^"]+)"').Groups[1].Value
  $direct = [regex]::Match($neon, 'DATABASE_URL_UNPOOLED="([^"]+)"').Groups[1].Value
  $pooled = $pooled -replace 'channel_binding=require&', '' -replace '&channel_binding=require', ''
  $direct = $direct -replace 'channel_binding=require&', '' -replace '&channel_binding=require', ''

  $admin = if (Test-Path .env) {
    [regex]::Match((Get-Content .env -Raw), 'ADMIN_PASSWORD="([^"]*)"').Groups[1].Value
  } else { "changeme" }
  if (-not $admin) { $admin = "changeme" }

  @"
DATABASE_URL="$pooled"
DIRECT_URL="$direct"
DATABASE_URL_UNPOOLED="$direct"
ADMIN_PASSWORD="$admin"
SITE_GATE_SECRET="$(if ($env:SITE_GATE_SECRET) { $env:SITE_GATE_SECRET } else { 'neon-dev-secret' })"
"@ | Set-Content -Encoding utf8 .env

  Remove-Item .env.local -ErrorAction SilentlyContinue
}

npx prisma migrate deploy
npm run db:seed
Write-Host "Neon wired. Migrate + seed complete."

Pop-Location