# 🗄️ PostgreSQL Database Setup Guide

## Option 1: Install PostgreSQL (Recommended)

### Step 1: Download PostgreSQL

1. Go to: https://www.postgresql.org/download/windows/
2. Download the **PostgreSQL 16** installer (or latest version)
3. Run the installer

### Step 2: Install PostgreSQL

During installation:
- **Password**: Set a password for the `postgres` user (remember this!)
- **Port**: Keep default `5432`
- **Locale**: Keep default
- **Components**: Install all (PostgreSQL Server, pgAdmin, Command Line Tools)

### Step 3: Verify Installation

Open PowerShell and test:

```powershell
# Check if PostgreSQL is running
Get-Service -Name postgresql*

# Should show "Running" status
```

### Step 4: Create Database

**Option A: Using pgAdmin (GUI)**

1. Open **pgAdmin 4** (installed with PostgreSQL)
2. Connect to PostgreSQL Server (use your password)
3. Right-click on "Databases" → "Create" → "Database"
4. Database name: `tourist_safety`
5. Owner: `postgres`
6. Click "Save"

**Option B: Using Command Line**

```powershell
# Connect to PostgreSQL
psql -U postgres

# Enter your password when prompted

# Create database
CREATE DATABASE tourist_safety;

# Verify
\l

# Exit
\q
```

### Step 5: Configure Backend

1. Copy the environment file:
```powershell
cd d:\projects\SIH\backend
copy .env.example .env
```

2. Edit `.env` file with your settings:
```env
NODE_ENV=development
PORT=5000

# PostgreSQL Configuration
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=tourist_safety
POSTGRES_USER=postgres
POSTGRES_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE

# JWT Configuration (IMPORTANT!)
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long_change_this

# Optional services
MONGODB_URI=mongodb://localhost:27017/tourist_safety
REDIS_HOST=localhost
REDIS_PORT=6379
```

### Step 6: Initialize Database Tables

Run the initialization script:

```powershell
cd d:\projects\SIH\backend
npm run init-db
```

This will create all 7 tables:
- ✅ tourists
- ✅ locations
- ✅ alerts
- ✅ safety_scores
- ✅ geofences
- ✅ itineraries
- ✅ users

You should see:
```
[info]: Starting database initialization...
[info]: Database schema initialized successfully!
[info]: You can now start using the API
```

### Step 7: Verify Database

**Using pgAdmin:**
1. Open pgAdmin
2. Navigate to: Servers → PostgreSQL → Databases → tourist_safety → Schemas → public → Tables
3. You should see 7 tables

**Using Command Line:**
```powershell
psql -U postgres -d tourist_safety

# List all tables
\dt

# Should show:
# tourists
# locations
# alerts
# safety_scores
# geofences
# itineraries
# users

# Exit
\q
```

---

## Option 2: Use Docker (Alternative)

If you have Docker installed:

```powershell
# Start PostgreSQL in Docker
docker run --name tourist-safety-postgres `
  -e POSTGRES_PASSWORD=postgres `
  -e POSTGRES_DB=tourist_safety `
  -p 5432:5432 `
  -d postgres:15-alpine

# Verify it's running
docker ps

# Initialize database
cd d:\projects\SIH\backend
npm run init-db
```

---

## Option 3: Use Full Docker Compose

Use the complete stack:

```powershell
cd d:\projects\SIH

# Create .env file
@"
POSTGRES_PASSWORD=postgres
MONGO_PASSWORD=mongo
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
"@ | Out-File -FilePath .env -Encoding utf8

# Start all services
docker-compose up -d postgres

# Wait 10 seconds for PostgreSQL to start
Start-Sleep -Seconds 10

# Initialize database
cd backend
npm run init-db
```

---

## Troubleshooting

### Issue: "psql: command not found"

**Solution:** Add PostgreSQL to PATH

1. Find PostgreSQL bin folder (usually `C:\Program Files\PostgreSQL\16\bin`)
2. Add to System PATH:
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add: `C:\Program Files\PostgreSQL\16\bin`
   - Restart PowerShell

### Issue: "Connection refused" or "ECONNREFUSED"

**Solution:** PostgreSQL is not running

```powershell
# Start PostgreSQL service
Start-Service postgresql-x64-16

# Or restart it
Restart-Service postgresql-x64-16

# Check status
Get-Service postgresql-x64-16
```

### Issue: "password authentication failed"

**Solution:** Wrong password in `.env`

1. Open `.env` file
2. Update `POSTGRES_PASSWORD` with correct password
3. Restart backend server

### Issue: "database does not exist"

**Solution:** Create the database first

```powershell
psql -U postgres
CREATE DATABASE tourist_safety;
\q
```

### Issue: "npm run init-db" fails

**Solution:** Check database connection

```powershell
# Test connection
psql -U postgres -d tourist_safety -c "SELECT version();"

# If this works, check your .env file
# Make sure all credentials match
```

---

## Quick Setup (Copy-Paste)

If you already have PostgreSQL installed:

```powershell
# 1. Create database
psql -U postgres -c "CREATE DATABASE tourist_safety;"

# 2. Go to backend folder
cd d:\projects\SIH\backend

# 3. Copy environment file
copy .env.example .env

# 4. Edit .env and set your password
notepad .env
# Change POSTGRES_PASSWORD to your actual password
# Change JWT_SECRET to a random 32+ character string

# 5. Initialize database
npm run init-db

# 6. Restart backend (if running)
# Press Ctrl+C in the terminal running the server
# Then: npm run dev
```

---

## Verify Everything Works

After setup, test the API:

```powershell
# 1. Register a user
$user = @{
    username = "admin"
    email = "admin@police.gov"
    password = "Admin@123"
    role = "POLICE_ADMIN"
    fullName = "System Admin"
    designation = "Administrator"
    department = "Tourism Police"
    phone = "+91-9876543210"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
  -Method Post `
  -ContentType "application/json" `
  -Body $user

# 2. Login
$login = @{
    username = "admin"
    password = "Admin@123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
  -Method Post `
  -ContentType "application/json" `
  -Body $login

Write-Host "✅ Login successful! Token: $($response.data.token.Substring(0,20))..."

# 3. Get dashboard stats
$headers = @{ "Authorization" = "Bearer $($response.data.token)" }
$stats = Invoke-RestMethod -Uri "http://localhost:5000/api/dashboard/stats" `
  -Headers $headers

Write-Host "✅ Dashboard stats retrieved!"
Write-Host "Total Tourists: $($stats.data.summary.totalTourists)"
Write-Host "Active Alerts: $($stats.data.summary.activeAlerts)"
```

If all three commands work, **your database is set up correctly!** ✅

---

## Database Schema

Your database will have these tables:

### 1. **tourists** - Tourist information
- id, blockchain_hash, name, nationality, passport_number
- arrival_date, departure_date, emergency_contacts
- kyc_verified, status

### 2. **locations** - Location tracking
- id, tourist_id, latitude, longitude, accuracy
- timestamp, address

### 3. **alerts** - Emergency alerts
- id, tourist_id, type, severity, description
- location, status, fir_number

### 4. **safety_scores** - Safety calculations
- id, tourist_id, score, level, factors
- calculated_at

### 5. **geofences** - Restricted zones
- id, name, type, coordinates, radius
- severity, active

### 6. **itineraries** - Travel plans
- id, tourist_id, destination, activities
- planned_date, coordinates

### 7. **users** - System users (police, officials)
- id, username, email, password_hash, role
- full_name, designation, department

---

## Next Steps After Database Setup

1. ✅ Database is running
2. ✅ Tables are created
3. ✅ Backend can connect
4. 🎯 **Test the API** (use commands above)
5. 🎯 **Register some test tourists**
6. 🎯 **Try the panic button**
7. 🎯 **View dashboard statistics**

---

## Need Help?

**Common Issues:**
- PostgreSQL not installed → Install from postgresql.org
- Wrong password → Check `.env` file
- Database doesn't exist → Run `CREATE DATABASE tourist_safety;`
- Tables not created → Run `npm run init-db`

**Check Logs:**
- Backend logs: `backend/logs/combined.log`
- PostgreSQL logs: Check pgAdmin or Windows Event Viewer

**Still stuck?**
- Check `SYSTEM_STATUS.md` for current status
- Review `API_TESTING.md` for testing examples
- Look at backend terminal output for errors
