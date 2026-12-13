$ErrorActionPreference = "Stop"

Write-Host "Running tests..."
npm test
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$body = '{"password":"changeme"}'
$session = $null
$login = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $body -SessionVariable session
if (-not $login.success) { throw "Login failed" }

$dash = Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -WebSession $session
Write-Host "Dashboard customers=$($dash.totals.customers) requests=$($dash.totals.requests)"
Write-Host "Local verification passed."
