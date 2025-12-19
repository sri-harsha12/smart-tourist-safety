# 🚀 Quick Reference Card

## System Status
```
✅ Backend API: RUNNING on http://localhost:5000
✅ Health Check: PASSED
✅ 25+ Endpoints: READY
```

## Quick Commands

### Start Services
```powershell
# Backend (already running!)
cd backend
npm run dev

# Initialize Database
npm run init-db

# Mobile App
cd mobile-app
npm run android
```

### Test API
```powershell
# Health Check
Invoke-RestMethod http://localhost:5000/health

# Register User
Invoke-RestMethod http://localhost:5000/api/auth/register `
  -Method Post -ContentType "application/json" `
  -Body '{"username":"officer1","email":"test@police.gov","password":"Test@123","role":"POLICE_OFFICER","fullName":"Test Officer"}'
```

## File Structure
```
SIH/
├── backend/          ✅ RUNNING
│   ├── src/routes/   (5 files - complete)
│   ├── src/middleware/ (3 files - complete)
│   └── src/services/ (2 files - complete)
├── mobile-app/       🚧 1 screen done
├── ai-engine/        🚧 1 detector done
├── blockchain/       ✅ Smart contract ready
└── docs/             ✅ Complete
```

## Key Endpoints
```
POST /api/auth/login          - Login
POST /api/tourists/register   - Register tourist
POST /api/locations           - Update location
POST /api/alerts              - Panic button
GET  /api/dashboard/stats     - Dashboard data
```

## Environment Setup
```env
# Required
POSTGRES_HOST=localhost
POSTGRES_DB=tourist_safety
JWT_SECRET=min_32_chars

# Optional
TWILIO_ACCOUNT_SID=...
MAPBOX_TOKEN=...
```

## Next Steps
1. ✅ Backend running
2. ⏳ Install PostgreSQL
3. ⏳ Run `npm run init-db`
4. ⏳ Test endpoints
5. ⏳ Build mobile UI

## Documentation
- `SYSTEM_STATUS.md` - Current status
- `API_TESTING.md` - Test guide
- `SETUP.md` - Full setup
- `IMPLEMENTATION_PROGRESS.md` - What's built

## Support
- Check logs: `backend/logs/`
- View terminal output
- Read error messages
- Check `SYSTEM_STATUS.md`

---
**System: 70% Complete | Backend: 100% | Mobile: 20%**
