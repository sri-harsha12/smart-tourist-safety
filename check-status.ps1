Write-Host "Checking Smart Tourist Safety System Status..." -ForegroundColor Cyan
Write-Host "------------------------------------------------"

# 1. Check Docker
Write-Host "[1] Checking Docker..." -NoNewline
$dockerCheck = docker ps 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host " [OK]" -ForegroundColor Green
    
    # Check Database Container
    Write-Host "    Checking Database..." -NoNewline
    $postgres = docker ps | Select-String "tourist-safety-postgres"
    if ($postgres) {
        Write-Host " [RUNNING]" -ForegroundColor Green
    }
    else {
        Write-Host " [STOPPED]" -ForegroundColor Red
        Write-Host "    -> Run: docker-compose up -d postgres" -ForegroundColor Yellow
    }
}
else {
    Write-Host " [FAILED]" -ForegroundColor Red
    Write-Host "    -> CRITICAL: Please open 'Docker Desktop' application!" -ForegroundColor Red
}

# 2. Check Backend
Write-Host "[2] Checking Backend API (Port 5000)..." -NoNewline
$backend = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if ($backend) {
    Write-Host " [RUNNING]" -ForegroundColor Green
}
else {
    Write-Host " [STOPPED]" -ForegroundColor Red
    Write-Host "    -> Run: cd backend; npm run dev" -ForegroundColor Yellow
}

# 3. Check Tourist App
Write-Host "[3] Checking Tourist App (Port 5173)..." -NoNewline
$tourist = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
if ($tourist) {
    Write-Host " [RUNNING]" -ForegroundColor Green
}
else {
    Write-Host " [STOPPED]" -ForegroundColor Red
    Write-Host "    -> Run: cd tourist-app; npm run dev" -ForegroundColor Yellow
}

# 4. Check Police Dashboard
Write-Host "[4] Checking Police Dashboard (Port 5174)..." -NoNewline
$dashboard = Get-NetTCPConnection -LocalPort 5174 -State Listen -ErrorAction SilentlyContinue
if ($dashboard) {
    Write-Host " [RUNNING]" -ForegroundColor Green
}
else {
    Write-Host " [STOPPED]" -ForegroundColor Red
    Write-Host "    -> Run: cd dashboard; npm run dev" -ForegroundColor Yellow
}

# 5. Check AI Engine
Write-Host "[5] Checking AI Engine (Port 8000)..." -NoNewline
$ai = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
if ($ai) {
    Write-Host " [RUNNING]" -ForegroundColor Green
}
else {
    Write-Host " [STOPPED]" -ForegroundColor Red
    Write-Host "    -> Run: cd ai-engine; pip install -r requirements.txt; uvicorn app.main:app --reload --port 8000" -ForegroundColor Yellow
}

Write-Host "------------------------------------------------"
Write-Host "Done."
