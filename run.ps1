# BantayBatangas - Main Launcher
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "   BantayBatangas - Interactive Application      " -ForegroundColor Green
Write-Host "=================================================`n" -ForegroundColor Cyan

$appPath = Join-Path $PSScriptRoot "index.html"
Write-Host "[LAUNCHING] Opening BantayBatangas in your default browser..." -ForegroundColor Cyan
Start-Process $appPath

Write-Host "`nAll 6 screens from your PDF wireframes are ready and fully interactive:" -ForegroundColor White
Write-Host "  1. Start Page (Location Search & Current Location)" -ForegroundColor Gray
Write-Host "  2. Map & Results Page (Live Hazard Cards & Seismic Assessment Table)" -ForegroundColor Gray
Write-Host "  3. Route to Shelter (Route line, Walk/Drive ETA, Shelter Info Card)" -ForegroundColor Gray
Write-Host "  4. AI Chat Box (BantayBot Quick Questions & Action Cards)" -ForegroundColor Gray
Write-Host "  5. Layers Menu (Toggle Hazard Layers, Facilities & Basemaps)" -ForegroundColor Gray
Write-Host "  6. Emergency Hotlines (911 Banner, Categories, Call & Save)" -ForegroundColor Gray
Write-Host "`nEnjoy testing your project!" -ForegroundColor Green
