# 🚀 Complete Setup Guide - Smart Tourist Safety System
## From Zero to Running - Step by Step

---

## 📋 **Prerequisites Checklist**

Before starting, ensure you have:
- [ ] Windows 10/11
- [ ] Node.js v16+ installed
- [ ] Python 3.8+ installed
- [ ] PostgreSQL installed
- [ ] Git installed
- [ ] Code editor (VS Code recommended)

---

## 🎯 **PART 1: INSTALL PREREQUISITES**

### **Step 1.1: Install Node.js**

1. Download from: https://nodejs.org/
2. Download LTS version (recommended)
3. Run installer → Click "Next" → Finish
4. Verify installation:
   ```powershell
   node --version
   npm --version
   ```

### **Step 1.2: Install Python**

1. Download from: https://www.python.org/downloads/
2. **IMPORTANT:** Check "Add Python to PATH" during installation
3. Run installer → Install Now
4. Verify installation:
   ```powershell
   python --version
   pip --version
   ```

### **Step 1.3: Install PostgreSQL**

1. Download from: https://www.postgresql.org/download/windows/
2. Run installer
3. **IMPORTANT:** Remember the password you set for `postgres` user!
4. Default port: 5432 (keep this)
5. Finish installation
6. Verify installation:
   ```powershell
   psql --version
   ```

---

## 🗄️ **PART 2: SETUP DATABASE**

### **Step 2.1: Start PostgreSQL Service**

```powershell
# Option A: Using Services
# Press Win + R → Type: services.msc → Enter
# Find "postgresql-x64-XX" → Right-click → Start

# Option B: Using Command
net start postgresql-x64-15  # Replace 15 with your version
```

### **Step 2.2: Create Database**

```powershell
# Open PowerShell and connect to PostgreSQL
psql -U postgres
# Enter your PostgreSQL password when prompted
```

Run these SQL commands:
```sql
-- Create database
CREATE DATABASE tourist_safety;

-- Connect to database
\c tourist_safety

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL,
    department VARCHAR(100),
    active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Verify table created
\dt

-- Exit
\q
```

---

## 📁 **PART 3: SETUP PROJECT**

### **Step 3.1: Navigate to Project**

```powershell
cd d:\projects\SIH
```

### **Step 3.2: Install Backend Dependencies**

```powershell
cd backend
npm install
```

### **Step 3.3: Configure Backend Environment**

Create/Edit `backend\.env` file:
```env
# Server
PORT=5000
NODE_ENV=development

# Database (CHANGE YOUR_PASSWORD!)
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/tourist_safety

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# AI Engine
AI_ENGINE_URL=http://localhost:8000
```

**Replace `YOUR_PASSWORD` with your PostgreSQL password!**

### **Step 3.4: Install Tourist App Dependencies**

```powershell
cd ..\tourist-app
npm install
```

### **Step 3.5: Configure Tourist App Environment**

Create/Edit `tourist-app\.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

### **Step 3.6: Install Dashboard Dependencies**

```powershell
cd ..\dashboard
npm install
```

### **Step 3.7: Configure Dashboard Environment**

Create/Edit `dashboard\.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

### **Step 3.8: Setup AI Engine**

```powershell
cd ..\ai-engine

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

---

## 👤 **PART 4: CREATE POLICE USER**

### **Step 4.1: Update Database Script**

Edit `backend\create-user-db.js` (line 8):
```javascript
password: 'YOUR_POSTGRES_PASSWORD',  // Change this to your actual password!
```

### **Step 4.2: Run User Creation Script**

```powershell
cd ..\backend
node create-user-db.js
```

**Expected Output:**
```
✅ Police user created/updated successfully!

🔐 Login Credentials:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Username: officer1
Password: password123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 🚀 **PART 5: START ALL SERVICES**

Open **4 separate PowerShell terminals** and run these commands:

### **Terminal 1: Backend Server**
```powershell
cd d:\projects\SIH\backend
npm run dev
```
✅ Should show: `Server running on port 5000`

### **Terminal 2: AI Engine**
```powershell
cd d:\projects\SIH\ai-engine
.\venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```
✅ Should show: `Uvicorn running on http://127.0.0.1:8000`

### **Terminal 3: Tourist App**
```powershell
cd d:\projects\SIH\tourist-app
npm run dev
```
✅ Should show: `Local: http://localhost:5174/`

### **Terminal 4: Police Dashboard**
```powershell
cd d:\projects\SIH\dashboard
npm run dev
```
✅ Should show: `Local: http://localhost:5173/`

---

## 🌐 **PART 6: ACCESS THE APPLICATIONS**

### **Police Dashboard:**
1. Open browser: `http://localhost:5173/login`
2. Login with:
   - **Username:** `officer1` (NOT email!)
   - **Password:** `password123`
3. ✅ You should see the dashboard!

### **Tourist App:**
1. Open browser: `http://localhost:5174`
2. Register as a new tourist
3. ✅ Access all tourist features!

---

## ✅ **VERIFICATION CHECKLIST**

After completing all steps, verify:

- [ ] PostgreSQL service is running
- [ ] Database `tourist_safety` exists
- [ ] Backend running on port 5000
- [ ] AI Engine running on port 8000
- [ ] Tourist App running on port 5174
- [ ] Dashboard running on port 5173
- [ ] Can login to dashboard with `officer1`
- [ ] Can register as tourist
- [ ] No errors in any terminal

---

## 🐛 **COMMON ISSUES & SOLUTIONS**

### **Issue 1: "Port already in use"**
```powershell
# Find process using port (e.g., 5000)
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /F /PID <PID>
```

### **Issue 2: "Database connection failed"**
- Check PostgreSQL is running: `services.msc`
- Verify password in `.env` file
- Test connection: `psql -U postgres -d tourist_safety`

### **Issue 3: "Invalid credentials" on login**
- Use **USERNAME** (`officer1`) not email
- Password is `password123`
- Run user creation script again

### **Issue 4: "Module not found"**
```powershell
# Reinstall dependencies
cd backend  # or tourist-app or dashboard
rm -rf node_modules package-lock.json
npm install
```

### **Issue 5: "Python module not found"**
```powershell
cd ai-engine
.\venv\Scripts\activate
pip install -r requirements.txt --force-reinstall
```

---

## 📊 **SERVICE STATUS CHECK**

Run this to check all services:
```powershell
netstat -ano | findstr "5000 5173 5174 8000"
```

**Expected Output:**
```
TCP    0.0.0.0:5000    LISTENING    # Backend
TCP    0.0.0.0:5173    LISTENING    # Dashboard
TCP    0.0.0.0:5174    LISTENING    # Tourist App
TCP    0.0.0.0:8000    LISTENING    # AI Engine
```

---

## 🎯 **QUICK START SCRIPT (Optional)**

Create `start-all.ps1` in `d:\projects\SIH\`:

```powershell
# Start all services in separate windows

Write-Host "Starting Smart Tourist Safety System..." -ForegroundColor Green

# Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\backend; npm run dev"

# AI Engine
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\ai-engine; .\venv\Scripts\activate; uvicorn app.main:app --reload --port 8000"

# Tourist App
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\tourist-app; npm run dev"

# Dashboard
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\dashboard; npm run dev"

Write-Host "`nAll services starting..." -ForegroundColor Yellow
Write-Host "Backend:     http://localhost:5000" -ForegroundColor Cyan
Write-Host "AI Engine:   http://localhost:8000" -ForegroundColor Cyan
Write-Host "Tourist App: http://localhost:5174" -ForegroundColor Cyan
Write-Host "Dashboard:   http://localhost:5173" -ForegroundColor Cyan
```

**Run it:**
```powershell
.\start-all.ps1
```

---

## 🎉 **YOU'RE DONE!**

The Smart Tourist Safety System is now fully operational with:

✅ **Backend API** - Handling all requests
✅ **AI Engine** - Threat detection & route optimization
✅ **Tourist App** - 12 languages, safety features
✅ **Police Dashboard** - Monitoring & analytics
✅ **Database** - Storing all data securely

---

## 📞 **NEED HELP?**

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all services are running
3. Check terminal logs for errors
4. Ensure database is accessible

---

## 🔗 **QUICK LINKS**

- **Dashboard Login:** http://localhost:5173/login
- **Tourist App:** http://localhost:5174
- **Backend API:** http://localhost:5000/api
- **AI Engine Docs:** http://localhost:8000/docs

---

**Happy Testing! 🚀**

**Default Credentials:**
- Dashboard Username: `officer1`
- Dashboard Password: `password123`
