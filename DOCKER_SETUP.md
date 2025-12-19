# 🐳 Quick Docker Compose Setup

## Step-by-Step Guide

### Step 1: Create Environment File

```powershell
cd d:\projects\SIH

# Create .env file with required settings
@"
# Database Passwords
POSTGRES_PASSWORD=tourist_safety_2024
MONGO_PASSWORD=tourist_safety_2024

# JWT Secret (IMPORTANT!)
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long_change_this_now

# External API Keys (Optional - add later)
MAPBOX_TOKEN=your_mapbox_token_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here
TWILIO_ACCOUNT_SID=your_twilio_sid_here
TWILIO_AUTH_TOKEN=your_twilio_token_here
"@ | Out-File -FilePath .env -Encoding utf8

Write-Host "✅ .env file created!"
```

### Step 2: Start PostgreSQL Database

```powershell
# Start only PostgreSQL (we don't need all services yet)
docker-compose up -d postgres

Write-Host "⏳ Waiting for PostgreSQL to start..."
Start-Sleep -Seconds 15

Write-Host "✅ PostgreSQL is running!"
```

### Step 3: Initialize Database Tables

```powershell
# Go to backend folder
cd backend

# Make sure .env exists in backend folder too
copy ..\.env.example .env

# Edit backend/.env with your settings
notepad .env
# Update POSTGRES_PASSWORD to match the one above: tourist_safety_2024
# Update JWT_SECRET to match the one above

# Initialize database
npm run init-db
```

### Step 4: Restart Backend Server

```powershell
# Stop the current backend (press Ctrl+C in the terminal running it)
# Then restart it to pick up the new .env settings

npm run dev
```

### Step 5: Verify Everything Works

```powershell
# Test database connection by registering a user
$user = @{
    username = "admin"
    email = "admin@police.gov"
    password = "Admin@123"
    role = "POLICE_ADMIN"
    fullName = "System Administrator"
    designation = "Chief Inspector"
    department = "Tourism Police"
    phone = "+91-9876543210"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
  -Method Post `
  -ContentType "application/json" `
  -Body $user

Write-Host "✅ User registered successfully!"
Write-Host "User ID: $($response.data.id)"
Write-Host "Username: $($response.data.username)"
```

## All-in-One Setup Script

Copy and paste this entire block:

```powershell
# Navigate to project root
cd d:\projects\SIH

# Create .env file
@"
POSTGRES_PASSWORD=tourist_safety_2024
MONGO_PASSWORD=tourist_safety_2024
JWT_SECRET=super_secret_jwt_key_for_tourist_safety_system_2024_change_in_production
MAPBOX_TOKEN=
GOOGLE_MAPS_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
"@ | Out-File -FilePath .env -Encoding utf8

Write-Host "✅ Created .env file"

# Start PostgreSQL
Write-Host "🐳 Starting PostgreSQL..."
docker-compose up -d postgres

Write-Host "⏳ Waiting 15 seconds for PostgreSQL to initialize..."
Start-Sleep -Seconds 15

# Configure backend
cd backend
if (-not (Test-Path .env)) {
    @"
NODE_ENV=development
PORT=5000

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=tourist_safety
POSTGRES_USER=postgres
POSTGRES_PASSWORD=tourist_safety_2024

JWT_SECRET=super_secret_jwt_key_for_tourist_safety_system_2024_change_in_production
JWT_EXPIRE=7d

MONGODB_URI=mongodb://localhost:27017/tourist_safety
REDIS_HOST=localhost
REDIS_PORT=6379

AI_ENGINE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
APP_URL=http://localhost:3000

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
"@ | Out-File -FilePath .env -Encoding utf8
    Write-Host "✅ Created backend/.env file"
}

# Initialize database
Write-Host "📊 Initializing database tables..."
npm run init-db

Write-Host ""
Write-Host "🎉 Setup Complete!"
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Restart your backend server (Ctrl+C then 'npm run dev')"
Write-Host "2. Test the API with the commands in DOCKER_SETUP_COMPLETE.md"
Write-Host ""
```

## Verify Docker Services

```powershell
# Check running containers
docker-compose ps

# Should show:
# tourist-safety-postgres   running   0.0.0.0:5432->5432/tcp

# Check PostgreSQL logs
docker-compose logs postgres

# Connect to PostgreSQL to verify database
docker-compose exec postgres psql -U postgres -d tourist_safety -c "\dt"

# Should list 7 tables:
# tourists, locations, alerts, safety_scores, geofences, itineraries, users
```

## Quick Test

```powershell
# Register admin user
$user = @{
    username = "admin"
    email = "admin@police.gov"
    password = "Admin@123"
    role = "POLICE_ADMIN"
    fullName = "System Admin"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
  -Method Post `
  -ContentType "application/json" `
  -Body $user

# Login
$login = @{
    username = "admin"
    password = "Admin@123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
  -Method Post `
  -ContentType "application/json" `
  -Body $login

$token = $response.data.token
Write-Host "✅ Login successful!"
Write-Host "Token: $($token.Substring(0,20))..."

# Get dashboard stats
$headers = @{ "Authorization" = "Bearer $token" }
$stats = Invoke-RestMethod -Uri "http://localhost:5000/api/dashboard/stats" `
  -Headers $headers

Write-Host "✅ Dashboard stats retrieved!"
Write-Host "Total Tourists: $($stats.data.summary.totalTourists)"
Write-Host "Active Alerts: $($stats.data.summary.activeAlerts)"
```

## Useful Docker Commands

```powershell
# Start all services
docker-compose up -d

# Start only specific services
docker-compose up -d postgres redis mongodb

# Stop all services
docker-compose down

# Stop and remove volumes (CAUTION: deletes data!)
docker-compose down -v

# View logs
docker-compose logs -f postgres

# Restart a service
docker-compose restart postgres

# Check service status
docker-compose ps

# Execute commands in container
docker-compose exec postgres psql -U postgres -d tourist_safety
```

## Troubleshooting

### Port 5432 already in use
```powershell
# Stop local PostgreSQL service
Stop-Service postgresql-x64-16

# Or change port in docker-compose.yml:
# ports:
#   - "5433:5432"  # Use 5433 instead
```

### Database connection failed
```powershell
# Check if PostgreSQL is running
docker-compose ps

# Check logs for errors
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### "npm run init-db" fails
```powershell
# Make sure PostgreSQL is fully started
docker-compose logs postgres | Select-String "ready to accept connections"

# Wait a bit more and try again
Start-Sleep -Seconds 10
npm run init-db
```

## What's Running

After setup:
- ✅ PostgreSQL on `localhost:5432`
- ✅ Database: `tourist_safety`
- ✅ 7 tables created
- ✅ Backend API on `localhost:5000`
- ✅ WebSocket on `localhost:5001`

## Next Steps

1. ✅ Database is running
2. ✅ Tables are created
3. 🎯 Test the API (commands above)
4. 🎯 Register test tourists
5. 🎯 Try panic button
6. 🎯 Build mobile app UI

---

**Your system is now ready to use!** 🚀
