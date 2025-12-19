# API Testing Guide

## Test the Backend API

The backend is now running on http://localhost:5000

### 1. Health Check
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-12-04T...",
  "uptime": 123.456
}
```

### 2. Register a User (Police Officer)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"officer1\",
    \"email\": \"officer@police.gov\",
    \"password\": \"password123\",
    \"role\": \"POLICE_OFFICER\",
    \"fullName\": \"John Doe\",
    \"designation\": \"Inspector\",
    \"department\": \"Tourism Police\",
    \"phone\": \"+91-9876543210\"
  }"
```

### 3. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"officer1\",
    \"password\": \"password123\"
  }"
```

Save the token from the response!

### 4. Register a Tourist
```bash
curl -X POST http://localhost:5000/api/tourists/register \
  -H "Content-Type: application/json" \
  -d "{
    \"blockchainHash\": \"0x1234567890abcdef\",
    \"name\": \"Alice Smith\",
    \"nationality\": \"USA\",
    \"passportNumber\": \"US123456789\",
    \"age\": 28,
    \"gender\": \"FEMALE\",
    \"email\": \"alice@example.com\",
    \"phone\": \"+1-555-0123\",
    \"arrivalDate\": \"2025-12-01\",
    \"departureDate\": \"2025-12-15\",
    \"accommodation\": \"Hotel Taj, Mumbai\",
    \"emergencyContacts\": [
      {
        \"name\": \"Bob Smith\",
        \"relationship\": \"Spouse\",
        \"phone\": \"+1-555-0124\",
        \"email\": \"bob@example.com\"
      }
    ]
  }"
```

### 5. Update Tourist Location
```bash
curl -X POST http://localhost:5000/api/locations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{
    \"touristId\": \"TOURIST_ID_FROM_STEP_4\",
    \"latitude\": 19.0760,
    \"longitude\": 72.8777,
    \"accuracy\": 10.5,
    \"address\": \"Gateway of India, Mumbai\"
  }"
```

### 6. Get Dashboard Stats (Requires Authentication)
```bash
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 7. Create Panic Alert
```bash
curl -X POST http://localhost:5000/api/alerts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{
    \"touristId\": \"TOURIST_ID_HERE\",
    \"type\": \"PANIC_BUTTON\",
    \"severity\": \"CRITICAL\",
    \"description\": \"Emergency - tourist needs immediate help\",
    \"location\": {
      \"latitude\": 19.0760,
      \"longitude\": 72.8777,
      \"address\": \"Gateway of India, Mumbai\"
    }
  }"
```

### 8. Get All Alerts
```bash
curl http://localhost:5000/api/alerts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 9. Get Tourist Safety Score
```bash
curl http://localhost:5000/api/tourists/TOURIST_ID/safety-score
```

## PowerShell Testing (Windows)

If curl doesn't work, use PowerShell:

### Health Check
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/health" -Method Get
```

### Register User
```powershell
$body = @{
    username = "officer1"
    email = "officer@police.gov"
    password = "password123"
    role = "POLICE_OFFICER"
    fullName = "John Doe"
    designation = "Inspector"
    department = "Tourism Police"
    phone = "+91-9876543210"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

### Login
```powershell
$loginBody = @{
    username = "officer1"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
  -Method Post `
  -ContentType "application/json" `
  -Body $loginBody

$token = $response.data.token
Write-Host "Token: $token"
```

### Get Dashboard Stats
```powershell
$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/dashboard/stats" `
  -Method Get `
  -Headers $headers
```

## Using Postman

1. Import the collection from `docs/api/postman_collection.json` (if available)
2. Set base URL: `http://localhost:5000`
3. For authenticated requests, add header:
   - Key: `Authorization`
   - Value: `Bearer YOUR_TOKEN`

## Common Issues

### Database Connection Error
- Make sure PostgreSQL is running
- Check credentials in `.env` file
- Run database initialization if needed

### Port Already in Use
- Change PORT in `.env` file
- Or stop the process using port 5000

### JWT Secret Error
- Make sure JWT_SECRET is set in `.env` file
- Should be at least 32 characters

## Next Steps

1. ✅ Backend is running
2. Test the API endpoints above
3. Set up the database (PostgreSQL)
4. Configure environment variables
5. Start building the mobile app UI
6. Create dashboard components

## WebSocket Testing

The server also has WebSocket support on port 5001. You can test it using:

```javascript
const io = require('socket.io-client');
const socket = io('http://localhost:5001');

socket.on('connect', () => {
  console.log('Connected to WebSocket');
  socket.emit('subscribe_dashboard');
});

socket.on('new_alert', (data) => {
  console.log('New alert:', data);
});

socket.on('location_update', (data) => {
  console.log('Location update:', data);
});
```
