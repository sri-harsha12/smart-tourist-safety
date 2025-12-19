# 🚀 Quick Start - Copy & Paste Commands

## Open 4 PowerShell Terminals and Copy-Paste These:

---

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

## 🌐 Access URLs:

- **Police Dashboard:** http://localhost:5173/login
  - Username: `officer1`
  - Password: `password123`

- **Tourist App:** http://localhost:5174

- **Backend API:** http://localhost:5000/api

- **AI Engine Docs:** http://localhost:8000/docs

---

## 🛑 Stop All Services:

Press `Ctrl + C` in each terminal window.

---

## 📊 Check if Services are Running:

```powershell
netstat -ano | findstr "5000 5173 5174 8000"
```

Should show all 4 ports in LISTENING state.

---

## 🔄 Restart a Service:

If any service crashes, just copy-paste the commands again in that terminal.

---

## ⚡ Alternative: Run All at Once

You can also run the `start-all.ps1` script:
```powershell
cd d:\projects\SIH
.\start-all.ps1
```

This will open 4 separate windows automatically.
