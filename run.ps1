# BantayBatangas - launcher (Windows PowerShell)
# Starts the backend + UI and opens it in your browser. No `npm install` needed (zero dependencies).
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "   BantayBatangas - Interactive Application      " -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js 18+ is required. Install it from https://nodejs.org and run this script again." -ForegroundColor Red
    exit 1
}

# Optional .env (KEY=VALUE per line) - e.g. GEMINI_API_KEY for the BantayBot LLM layer
if (Test-Path .env) {
    Get-Content .env | ForEach-Object {
        if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$' -and -not $_.TrimStart().StartsWith('#')) {
            [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim('"'), 'Process')
        }
    }
}

$port = if ($env:PORT) { $env:PORT } else { '3000' }
$url  = "http://127.0.0.1:$port"

Write-Host "[STARTING] Backend on $url ..." -ForegroundColor Cyan
$server = Start-Process node -ArgumentList 'src/server/index.js' -PassThru -NoNewWindow

try {
    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        if ($server.HasExited) { throw "The server stopped unexpectedly (is port $port already in use?)." }
        try { Invoke-WebRequest "$url/api/health" -UseBasicParsing -TimeoutSec 2 | Out-Null; $ready = $true; break } catch { }
    }
    if (-not $ready) { throw "The server did not become ready in time." }

    Write-Host "[LAUNCHING] Opening $url in your default browser..." -ForegroundColor Green
    Start-Process $url
    Write-Host "`nScreens: Start page | Map & Results | Route to Shelter | BantayBot | Layers | Emergency Hotlines" -ForegroundColor Gray
    Write-Host "Press Ctrl+C (or close this window) to stop the server." -ForegroundColor Yellow
    Wait-Process -Id $server.Id
}
finally {
    if ($server -and -not $server.HasExited) { Stop-Process -Id $server.Id -Force }
}
