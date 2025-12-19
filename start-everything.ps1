# Start Everything - All-in-One Script
# This script starts Docker databases and all application services

Write-Host "🚀 Starting Smart Tourist Safety System..." -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Step 1: Start Docker databases
Write-Host "`n📦 Step 1: Starting Docker databases..." -ForegroundColor Yellow
Set-Location d:\projects\SIH
docker-compose up -d postgres redis mongodb

# Wait for databases to be ready
Write-Host "⏳ Waiting for databases to start (15 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Check database status
Write-Host "`n✅ Checking database status..." -ForegroundColor Yellow
docker-compose ps

# Step 2: Start application services
Write-Host "`n🚀 Step 2: Starting application services..." -ForegroundColor Yellow

# Backend
Write-Host "  → Starting Backend Server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\backend; Write-Host 'TERMINAL 1: Backend Server' -ForegroundColor Green; npm run dev"

Start-Sleep -Seconds 2

# AI Engine
Write-Host "  → Starting AI Engine..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\ai-engine; Write-Host 'TERMINAL 2: AI Engine' -ForegroundColor Green; .\venv\Scripts\activate; uvicorn app.main:app --reload --port 8000"

Start-Sleep -Seconds 2

# Tourist App
Write-Host "  → Starting Tourist App..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\tourist-app; Write-Host 'TERMINAL 3: Tourist App' -ForegroundColor Green; npm run dev"

Start-Sleep -Seconds 2

# Dashboard
Write-Host "  → Starting Police Dashboard..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\dashboard; Write-Host 'TERMINAL 4: Police Dashboard' -ForegroundColor Green; npm run dev"

# Display access information
Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "✅ All services are starting!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

Write-Host "`n🌐 Access URLs:" -ForegroundColor Yellow
Write-Host "  Police Dashboard: " -NoNewline -ForegroundColor White
Write-Host "http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Tourist App:      " -NoNewline -ForegroundColor White
Write-Host "http://localhost:5174" -ForegroundColor Cyan
Write-Host "  Backend API:      " -NoNewline -ForegroundColor White
Write-Host "http://localhost:5000/api" -ForegroundColor Cyan
Write-Host "  AI Engine:        " -NoNewline -ForegroundColor White
Write-Host "http://localhost:8000/docs" -ForegroundColor Cyan

Write-Host "`n🔐 Dashboard Login:" -ForegroundColor Yellow
Write-Host "  Username: " -NoNewline -ForegroundColor White
Write-Host "officer1" -ForegroundColor Green
Write-Host "  Password: " -NoNewline -ForegroundColor White
Write-Host "password123" -ForegroundColor Green

Write-Host "`n⏱️  Wait 30-60 seconds for all services to fully start" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "`n✨ System is ready! Press Ctrl+C in each terminal to stop." -ForegroundColor Green
