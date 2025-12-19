# 🌐 Application URLs - Quick Reference

## Current Running Services:

### **Police Dashboard (Command Center)**
- **URL:** http://localhost:5173
- **Login:**
  - Username: `officer1`
  - Password: `password123`
- **Features:**
  - View all tourists
  - Monitor alerts
  - View heatmaps
  - Manage incidents

---

### **Tourist Mobile App**
- **URL:** http://localhost:5174
- **No login required for registration**
- **Features:**
  - Register as tourist
  - SOS panic button
  - Safe route navigation
  - Emergency services locator
  - Report unsafe zones
  - 12 languages support

---

### **Backend API**
- **URL:** http://localhost:5000/api
- **Endpoints:**
  - `/api/auth/login`
  - `/api/tourists`
  - `/api/alerts`
  - `/api/dashboard/stats`
  - And many more...

---

### **AI Engine**
- **URL:** http://localhost:8000
- **Docs:** http://localhost:8000/docs
- **Features:**
  - Threat detection
  - Route optimization
  - Safety scoring

---

## 🎯 Quick Actions:

### To Register a Tourist:
1. Go to: http://localhost:5174
2. Click "Register" or "Sign Up"
3. Fill in details
4. Submit

### To View Dashboard:
1. Go to: http://localhost:5173
2. Login with officer1/password123
3. View tourists, alerts, etc.

---

## ✅ Verify All Services Running:

```powershell
netstat -ano | findstr "5000 5173 5174 8000"
```

Should show:
- 5000 - Backend API
- 5173 - Police Dashboard
- 5174 - Tourist App
- 8000 - AI Engine

---

## 🔄 If Ports are Swapped:

If you see the dashboard on 5174 and tourist app on 5173, just use the URLs accordingly:
- Dashboard: http://localhost:5174
- Tourist App: http://localhost:5173

The important thing is which application is running, not the port number!
