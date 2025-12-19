# 🚀 Smart Tourist Safety System - Complete Setup & Run Guide

## Prerequisites

Before running the system, ensure you have:
- ✅ Node.js (v16 or higher)
- ✅ Python (v3.8 or higher)
- ✅ PostgreSQL database
- ✅ Git

---

## 📁 Project Structure

```
SIH/
├── backend/          # Node.js/Express Backend (Port 5000)
├── dashboard/        # Police Dashboard (Port 5173)
├── tourist-app/      # Tourist Mobile App (Port 5174)
└── ai-engine/        # Python/FastAPI AI Engine (Port 8000)
```

---

## 🎯 Step-by-Step Running Instructions

### **Step 1: Start the Backend Server**

```powershell
# Navigate to backend directory
cd d:\projects\SIH\backend

# Install dependencies (first time only)
npm install

# Start the backend server
npm run dev
```

**Expected Output:**
```
Server running on port 5000
Database connected successfully
```

**Backend will run on:** `http://localhost:5000`

---

### **Step 2: Start the AI Engine**

```powershell
# Open a NEW terminal
# Navigate to AI engine directory
cd d:\projects\SIH\ai-engine

# Create virtual environment (first time only)
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate

# Install dependencies (first time only)
pip install -r requirements.txt

# Start the AI engine
uvicorn app.main:app --reload --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

**AI Engine will run on:** `http://localhost:8000`

---

### **Step 3: Start the Tourist App**

```powershell
# Open a NEW terminal
# Navigate to tourist app directory
cd d:\projects\SIH\tourist-app

# Install dependencies (first time only)
npm install

# Start the tourist app
npm run dev
```

**Expected Output:**
```
VITE v5.x.x ready in XXX ms
➜ Local:   http://localhost:5174/
```

**Tourist App will run on:** `http://localhost:5174`

---

### **Step 4: Start the Police Dashboard**

```powershell
# Open a NEW terminal
# Navigate to dashboard directory
cd d:\projects\SIH\dashboard

# Install dependencies (first time only)
npm install

# Start the dashboard
npm run dev
```

**Expected Output:**
```
VITE v5.x.x ready in XXX ms
➜ Local:   http://localhost:5173/
```

**Dashboard will run on:** `http://localhost:5173`

---

## 🌐 Access the Applications

### **For Tourists:**
1. Open browser: `http://localhost:5174`
2. Register as a new tourist
3. Access features:
   - Safe Route Navigator
   - Emergency Locator
   - Report Unsafe Zones
   - Geofencing Alerts
   - Real-time Safety Score
   - Language Selection (12 languages)

### **For Police/Officials:**
1. Open browser: `http://localhost:5173`
2. Login with credentials:
   - Email: `officer@police.gov.in`
   - Password: `password123`
3. Access dashboard features:
   - View all tourists
   - Monitor alerts
   - View heatmaps
   - Manage incidents

---

## 🔧 Quick Start Script (All Services)

Create a file `start-all.ps1`:

```powershell
# Start all services in separate terminals

# Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\backend; npm run dev"

# AI Engine
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\ai-engine; .\venv\Scripts\activate; uvicorn app.main:app --reload --port 8000"

# Tourist App
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\tourist-app; npm run dev"

# Dashboard
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\dashboard; npm run dev"

Write-Host "All services starting..."
Write-Host "Backend: http://localhost:5000"
Write-Host "AI Engine: http://localhost:8000"
Write-Host "Tourist App: http://localhost:5174"
Write-Host "Dashboard: http://localhost:5173"
```

**Run it:**
```powershell
.\start-all.ps1
```

---

## 📊 Service Status Check

### Check if all services are running:

```powershell
# Check ports
netstat -ano | findstr "5000 5173 5174 8000"
```

**Expected Output:**
```
TCP    0.0.0.0:5000    LISTENING
TCP    0.0.0.0:5173    LISTENING
TCP    0.0.0.0:5174    LISTENING
TCP    0.0.0.0:8000    LISTENING
```

---

## 🐛 Troubleshooting

### **Port Already in Use:**

```powershell
# Find process using port (e.g., 5000)
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /F /PID <PID>
```

### **Backend Not Connecting to Database:**

1. Ensure PostgreSQL is running
2. Check `.env` file in backend:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/tourist_safety
   ```

### **AI Engine Import Errors:**

```powershell
# Reinstall dependencies
cd d:\projects\SIH\ai-engine
pip install -r requirements.txt --force-reinstall
```

### **Frontend Build Errors:**

```powershell
# Clear cache and reinstall
cd d:\projects\SIH\tourist-app
rm -rf node_modules package-lock.json
npm install
```

---

## 🎯 Testing the Features

### **1. Test Safe Route Navigator:**
1. Go to Tourist App
2. Click "Safe Route" button
3. Enter coordinates or use current location
4. Click "Calculate Safe Route"
5. View route avoiding danger zones

### **2. Test Emergency Locator:**
1. Click "Emergency Services Nearby"
2. View hospitals and police stations
3. Click call or navigate buttons

### **3. Test Geofencing:**
1. Navigate to a high-risk zone coordinate
2. Wait for automatic alert
3. See warning dialog with safety recommendations

### **4. Test Multilingual:**
1. Click translate icon (🌐) in header
2. Select any of 12 languages
3. App switches instantly

### **5. Test Dashboard Heatmap:**
1. Login to dashboard
2. Scroll to bottom
3. Toggle between Movement/Crime
4. Select time range
5. View color-coded heatmap

---

## 📝 Environment Variables

### **Backend (.env):**
```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/tourist_safety
JWT_SECRET=your_secret_key_here
AI_ENGINE_URL=http://localhost:8000
```

### **Tourist App (.env):**
```env
VITE_API_URL=http://localhost:5000/api
```

### **Dashboard (.env):**
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🔐 Default Credentials

### **Police Dashboard:**
- Email: `officer@police.gov.in`
- Password: `password123`

### **Tourist Registration:**
- Register through the app
- No default credentials needed

---

## 📦 Database Setup (First Time)

```sql
-- Create database
CREATE DATABASE tourist_safety;

-- Run migrations (tables will be auto-created on first API call)
-- The system uses auto-table creation for most tables
```

---

## ✅ Verification Checklist

- [ ] Backend running on port 5000
- [ ] AI Engine running on port 8000
- [ ] Tourist App running on port 5174
- [ ] Dashboard running on port 5173
- [ ] Database connected
- [ ] Can register tourist
- [ ] Can login to dashboard
- [ ] All features accessible

---

## 🎉 You're All Set!

The Smart Tourist Safety System is now running with:
- ✅ Real-time location tracking
- ✅ AI-powered safety features
- ✅ Geofencing alerts
- ✅ Emergency services
- ✅ Multilingual support (12 languages)
- ✅ Police dashboard with heatmaps
- ✅ Crowdsourced safety reporting

---

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section
2. Verify all services are running
3. Check browser console for errors
4. Review terminal logs for error messages

---

**Happy Testing! 🚀**
