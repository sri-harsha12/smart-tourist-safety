# 🔧 Fix "Insufficient Permissions" Error

## Problem
Dashboard shows "Insufficient permissions" when trying to view alerts.

## Quick Fix Steps:

### **Step 1: Login to Dashboard**

1. Navigate to: `http://localhost:5173/login`
2. Use these credentials:
   - **Email:** `officer@police.gov.in`
   - **Password:** `password123`

### **Step 2: If Login Doesn't Work - Create Police User**

Run this in your backend terminal:

```powershell
cd d:\projects\SIH\backend
node create-police-user.js
```

This will create a police officer account.

### **Step 3: Alternative - Register as Police Officer**

If the above doesn't work, you can register directly:

1. Go to: `http://localhost:5173/register` (if available)
2. Or use the tourist app to register, then manually update the database:

```sql
-- Update a user to be a police officer
UPDATE users 
SET role = 'POLICE_OFFICER' 
WHERE email = 'your-email@example.com';
```

### **Step 4: Verify Authentication**

After logging in, check:
1. You should see your name/profile in the top right
2. The "Insufficient permissions" error should disappear
3. Alerts should load (or show "No alerts found" if database is empty)

---

## Why This Happens:

The dashboard routes are protected by authentication middleware:
- `authenticateToken` - Checks if you're logged in
- `authorizeRoles` - Checks if you have the right role (POLICE_OFFICER, POLICE_ADMIN, etc.)

Without proper login, the API returns 403 Forbidden, which shows as "Insufficient permissions".

---

## Test Data (Optional)

If you want to see some alerts, you can create test data:

```sql
-- Insert a test alert
INSERT INTO alerts (tourist_id, type, severity, location, description, status)
VALUES (
    uuid_generate_v4(),
    'SOS',
    'CRITICAL',
    '{"latitude": 28.6139, "longitude": 77.2090}',
    'Test emergency alert',
    'ACTIVE'
);
```

---

## Still Not Working?

Check the browser console (F12) for detailed error messages:
- 401 = Not logged in
- 403 = Logged in but insufficient permissions
- 500 = Server error

Check backend terminal for API errors.
