# 🚀 Complete Startup Sequence - Copy & Paste Commands

## ⚠️ IMPORTANT: Run in this exact order!

---

## **STEP 0: Start Docker Databases (RUN FIRST!)**

Open PowerShell and run:

```powershell
cd d:\projects\SIH
docker-compose up -d postgres redis mongodb
```

✅ **Expected:** 
```
Creating postgres ... done
Creating redis    ... done
Creating mongodb  ... done
```

**Wait 10-15 seconds for databases to start!**

Check status:
```powershell
docker-compose ps
```

All services should show "Up" status.

---

## **STEP 1: Create Police User (ONE-TIME SETUP)**

After databases are running, create the police user:

```powershell
cd d:\projects\SIH\backend
node create-user-db.js
```

✅ **Expected:** 
```
✅ Police user created/updated successfully!
Username: officer1
Password: password123
```

---

## **STEP 2: Start Application Services**

Now open **4 separate PowerShell terminals** and run these:

### **TERMINAL 1: Backend Server**
```powershell
cd d:\projects\SIH\backend
npm run dev
```
✅ **Expected:** `Server running on port 5000`

---

### **TERMINAL 2: AI Engine**
```powershell
cd d:\projects\SIH\ai-engine
.\venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```
✅ **Expected:** `Uvicorn running on http://127.0.0.1:8000`

---

### **TERMINAL 3: Tourist App**
```powershell
cd d:\projects\SIH\tourist-app
npm run dev
```
✅ **Expected:** `Local: http://localhost:5174/`

---

### **TERMINAL 4: Police Dashboard**
```powershell
cd d:\projects\SIH\dashboard
npm run dev
```
✅ **Expected:** `Local: http://localhost:5173/`

---

## 🌐 **Access the Applications:**

- **Police Dashboard:** http://localhost:5173/login
  - Username: `officer1`
  - Password: `password123`

- **Tourist App:** http://localhost:5174

- **Backend API:** http://localhost:5000/api

- **AI Engine Docs:** http://localhost:8000/docs

---

## 🛑 **Stop Everything:**

### Stop Application Services:
Press `Ctrl + C` in each terminal (1-4)

### Stop Docker Databases:
```powershell
cd d:\projects\SIH
docker-compose down
```

---

## 🔄 **Restart Everything:**

### Start Databases:
```powershell
cd d:\projects\SIH
docker-compose up -d postgres redis mongodb
```

### Then start all 4 application services (see STEP 2 above)

---

## 📊 **Check Service Status:**

### Check Docker Databases:
```powershell
docker-compose ps
```

### Check Application Ports:
```powershell
netstat -ano | findstr "5000 5173 5174 8000"
```

---

## 🐛 **Troubleshooting:**

### Docker not running:
```powershell
# Start Docker Desktop application
# Wait for it to fully start
# Then run: docker-compose up -d postgres redis mongodb
```

### Database connection failed:
```powershell
# Check if Docker containers are running
docker-compose ps

# Restart Docker containers
docker-compose down
docker-compose up -d postgres redis mongodb
```

### Port already in use:
```powershell
# Find and kill process
netstat -ano | findstr :5000
taskkill /F /PID <PID>
```

---

## ⚡ **Quick Start Script (All-in-One)**

Create `start-everything.ps1`:

```powershell
# Start Docker databases
Write-Host "Starting Docker databases..." -ForegroundColor Green
docker-compose up -d postgres redis mongodb

# Wait for databases
Write-Host "Waiting for databases to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Start application services
Write-Host "Starting application services..." -ForegroundColor Green

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\backend; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\ai-engine; .\venv\Scripts\activate; uvicorn app.main:app --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\tourist-app; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\projects\SIH\dashboard; npm run dev"

Write-Host "`nAll services started!" -ForegroundColor Green
Write-Host "Dashboard: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Tourist App: http://localhost:5174" -ForegroundColor Cyan
```

Run it:
```powershell
cd d:\projects\SIH
.\start-everything.ps1
```

---

## ✅ **Complete Startup Checklist:**

- [ ] Docker Desktop is running
- [ ] Docker databases started (`docker-compose up -d`)
- [ ] Databases are healthy (`docker-compose ps`)
- [ ] Police user created (`node create-user-db.js`)
- [ ] Backend running (Terminal 1)
- [ ] AI Engine running (Terminal 2)
- [ ] Tourist App running (Terminal 3)
- [ ] Dashboard running (Terminal 4)
- [ ] Can access dashboard at http://localhost:5173
- [ ] Can login with officer1/password123

---

**Now you have the complete startup sequence!** 🎉
