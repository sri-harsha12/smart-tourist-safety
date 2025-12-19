# AI Engine - Tourist Safety System

## Overview
This is the AI/ML microservice for the Tourist Safety System. It provides:
- Location anomaly detection
- Risk score calculation
- Route deviation prediction
- Behavior pattern analysis

## Setup

### 1. Create Virtual Environment
```bash
python -m venv venv
venv\Scripts\activate  # Windows
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Run Server
```bash
python -m app.main
```

Or using uvicorn directly:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check
```
GET /health
```

### Detect Location Anomaly
```
POST /detect/location-anomaly
```

**Request Body:**
```json
{
  "touristId": "uuid",
  "currentLocation": {
    "latitude": 28.6139,
    "longitude": 77.2090,
    "timestamp": "2024-01-01T12:00:00Z"
  },
  "locationHistory": [...]
}
```

**Response:**
```json
{
  "is_anomaly": true,
  "anomaly_types": ["sudden_stop", "prolonged_inactivity"],
  "confidence": 0.85,
  "risk_factors": ["Tourist was moving but suddenly stopped"]
}
```

### Calculate Risk Score
```
POST /calculate/risk-score
```

**Response:**
```json
{
  "score": 65,
  "level": "HIGH",
  "factors": {
    "location_risk": 70,
    "behavior_risk": 45,
    "alert_history_risk": 80
  },
  "recommendations": [...]
}
```

## Features

### Anomaly Detection
- **Sudden Stop**: Detects if tourist stops moving unexpectedly
- **Prolonged Inactivity**: Flags no movement for extended periods
- **Speed Anomaly**: Identifies unrealistic speeds
- **Erratic Movement**: Detects zigzag or unusual patterns
- **Route Deviation**: Checks if tourist is off planned route

### Risk Scoring
- **Location Risk**: Proximity to high-risk zones
- **Behavior Risk**: Movement pattern analysis
- **Alert History**: Past incidents
- **Time Risk**: Time of day considerations
- **Isolation Risk**: Distance from populated areas

## Testing

```bash
# Test health endpoint
curl http://localhost:8000/health

# Test anomaly detection
curl -X POST http://localhost:8000/detect/location-anomaly \
  -H "Content-Type: application/json" \
  -d @test_data.json
```

## Integration with Backend

The Node.js backend calls these endpoints when:
1. Tourist location is updated
2. Risk score needs recalculation
3. Route deviation check is needed

See `backend/src/routes/location.routes.js` for integration code.
