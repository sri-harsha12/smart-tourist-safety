# System Architecture

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                        │
├─────────────────────────────────────────────────────────────────┤
│  Tourist Mobile App  │  Police Dashboard  │  Tourism Dashboard  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY LAYER                           │
│              (Authentication, Rate Limiting, Routing)            │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                     MICROSERVICES LAYER                          │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│   Tourist    │  Location    │   Alert      │   Analytics       │
│   Service    │  Service     │   Service    │   Service         │
└──────────────┴──────────────┴──────────────┴───────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                      AI/ML PROCESSING LAYER                      │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│  Anomaly     │  Risk Score  │  Prediction  │   Pattern         │
│  Detection   │  Calculator  │  Engine      │   Recognition     │
└──────────────┴──────────────┴──────────────┴───────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│  Blockchain  │  PostgreSQL  │   MongoDB    │   Redis Cache     │
│  (Identity)  │  (Relational)│   (Logs)     │   (Sessions)      │
└──────────────┴──────────────┴──────────────┴───────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES LAYER                       │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│  Maps API    │  SMS Gateway │  Email       │   Push            │
│  (Geo-fence) │  (Alerts)    │  Service     │   Notifications   │
└──────────────┴──────────────┴──────────────┴───────────────────┘
```

## 2. Component Architecture

### 2.1 Digital Tourist ID Platform (Blockchain)

#### Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                    BLOCKCHAIN NETWORK                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Peer Node  │  │   Peer Node  │  │   Peer Node  │         │
│  │  (Tourism)   │  │   (Police)   │  │  (Hospital)  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│         │                  │                  │                 │
│         └──────────────────┴──────────────────┘                 │
│                            │                                     │
│                  ┌─────────────────┐                           │
│                  │  Ordering Node  │                           │
│                  │   (Consensus)   │                           │
│                  └─────────────────┘                           │
│                            │                                     │
│         ┌──────────────────┴──────────────────┐                │
│         │                                      │                │
│  ┌──────────────┐                    ┌──────────────┐         │
│  │   Channel 1  │                    │   Channel 2  │         │
│  │  (Tourist    │                    │  (Emergency  │         │
│  │   Records)   │                    │   Services)  │         │
│  └──────────────┘                    └──────────────┘         │
│         │                                      │                │
│  ┌──────────────┐                    ┌──────────────┐         │
│  │Smart Contract│                    │Smart Contract│         │
│  │ (Tourist ID) │                    │  (Alerts)    │         │
│  └──────────────┘                    └──────────────┘         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                            ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                    IPFS STORAGE LAYER                            │
│  (Encrypted Documents: Passport, Aadhaar, Emergency Contacts)   │
└─────────────────────────────────────────────────────────────────┘
```

#### Smart Contract Functions

**Tourist Identity Contract:**
```solidity
contract TouristIdentity {
    struct Tourist {
        bytes32 touristId;
        string encryptedKYC;      // IPFS hash
        uint256 validFrom;
        uint256 validUntil;
        string nationality;
        bytes32[] itineraryHash;
        address[] emergencyContacts;
        bool isActive;
    }
    
    mapping(bytes32 => Tourist) public tourists;
    
    function registerTourist(...) public returns (bytes32);
    function updateItinerary(...) public;
    function deactivateID(...) public;
    function verifyTourist(...) public view returns (bool);
}
```

#### Key Features Implementation

**1. Tamper-Proof Records:**
- Each transaction is cryptographically signed
- Merkle tree structure ensures data integrity
- Consensus mechanism prevents unauthorized changes
- Audit trail maintained for all modifications

**2. Immutability:**
- Once written, blockchain data cannot be altered
- Historical records permanently preserved
- Version control for itinerary updates
- Timestamped entries for accountability

**3. Temporary ID Validity:**
```javascript
function checkIDValidity(touristId) {
    const tourist = await blockchain.getTourist(touristId);
    const currentTime = Date.now();
    
    if (currentTime < tourist.validFrom || 
        currentTime > tourist.validUntil) {
        return { valid: false, reason: 'ID_EXPIRED' };
    }
    
    if (!tourist.isActive) {
        return { valid: false, reason: 'ID_DEACTIVATED' };
    }
    
    return { valid: true };
}
```

**4. KYC Integration:**
```javascript
async function performKYC(userData) {
    // Step 1: Validate passport/Aadhaar
    const kycData = {
        passportNumber: userData.passport,
        aadhaarNumber: userData.aadhaar,
        fullName: userData.name,
        dateOfBirth: userData.dob,
        nationality: userData.nationality
    };
    
    // Step 2: Verify with government APIs
    const verified = await verifyWithDigiLocker(kycData);
    
    // Step 3: Encrypt sensitive data
    const encryptedKYC = await encryptData(kycData);
    
    // Step 4: Store in IPFS
    const ipfsHash = await ipfs.add(encryptedKYC);
    
    // Step 5: Store hash on blockchain
    const touristId = await blockchain.registerTourist({
        encryptedKYC: ipfsHash,
        nationality: userData.nationality,
        validFrom: userData.arrivalDate,
        validUntil: userData.departureDate
    });
    
    return touristId;
}
```

### 2.2 Mobile Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    MOBILE APP ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              PRESENTATION LAYER (UI)                    │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Home  │  Profile  │  Safety  │  Alerts  │  Settings  │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓ ↑                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              STATE MANAGEMENT LAYER                     │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Redux Store / Provider (Global State)                 │    │
│  │  - User Profile    - Location Data                     │    │
│  │  - Safety Score    - Alerts                            │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓ ↑                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              BUSINESS LOGIC LAYER                       │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Location    │  Geo-fence  │  Safety    │  Alert      │    │
│  │  Tracker     │  Monitor    │  Score     │  Manager    │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓ ↑                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              SERVICE LAYER                              │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  API Client  │  Location  │  Push      │  Storage     │    │
│  │              │  Services  │  Notif.    │  Manager     │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓ ↑                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              NATIVE MODULES                             │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  GPS  │  Camera  │  Contacts  │  Network  │  Storage  │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features Implementation

**1. Tourist Safety Score Calculation:**
```javascript
class SafetyScoreCalculator {
    calculateScore(tourist) {
        let baseScore = 100;
        
        // Factor 1: Area Sensitivity (40% weight)
        const areaSensitivity = this.getAreaSensitivity(
            tourist.currentLocation
        );
        const areaScore = (1 - areaSensitivity) * 40;
        
        // Factor 2: Travel Behavior (30% weight)
        const behaviorScore = this.analyzeBehavior(
            tourist.locationHistory,
            tourist.plannedItinerary
        ) * 30;
        
        // Factor 3: Past Alerts (20% weight)
        const alertScore = this.evaluateAlertHistory(
            tourist.pastAlerts
        ) * 20;
        
        // Factor 4: Time of Day (10% weight)
        const timeScore = this.getTimeRiskScore(
            new Date().getHours()
        ) * 10;
        
        const totalScore = areaScore + behaviorScore + 
                          alertScore + timeScore;
        
        return {
            score: Math.round(totalScore),
            level: this.getScoreLevel(totalScore),
            factors: {
                area: areaScore,
                behavior: behaviorScore,
                alerts: alertScore,
                time: timeScore
            }
        };
    }
    
    getScoreLevel(score) {
        if (score >= 80) return 'SAFE';
        if (score >= 60) return 'MODERATE';
        if (score >= 40) return 'CAUTION';
        return 'HIGH_RISK';
    }
    
    getAreaSensitivity(location) {
        // Query database for area risk level
        // Returns 0 (safe) to 1 (dangerous)
        const areaData = database.getAreaRisk(
            location.latitude,
            location.longitude
        );
        return areaData.riskLevel;
    }
    
    analyzeBehavior(history, itinerary) {
        let score = 1.0;
        
        // Check deviation from planned route
        const deviation = this.calculateDeviation(
            history,
            itinerary
        );
        if (deviation > 5) score -= 0.3; // 5km threshold
        
        // Check visit patterns
        const suspiciousPattern = this.detectSuspiciousPattern(
            history
        );
        if (suspiciousPattern) score -= 0.4;
        
        // Check speed of movement
        const abnormalSpeed = this.detectAbnormalSpeed(history);
        if (abnormalSpeed) score -= 0.3;
        
        return Math.max(0, score);
    }
}
```

**2. Geo-fencing Implementation:**
```javascript
class GeofenceManager {
    constructor() {
        this.geofences = [];
        this.activeMonitoring = false;
    }
    
    async initializeGeofences() {
        // Load restricted zones from backend
        const restrictedZones = await api.getRestrictedZones();
        
        restrictedZones.forEach(zone => {
            this.addGeofence({
                id: zone.id,
                name: zone.name,
                type: zone.type, // RESTRICTED, HIGH_RISK, TOURIST_ONLY
                coordinates: zone.coordinates,
                radius: zone.radius,
                severity: zone.severity
            });
        });
    }
    
    addGeofence(geofence) {
        this.geofences.push(geofence);
    }
    
    startMonitoring() {
        this.activeMonitoring = true;
        
        // Monitor location every 30 seconds
        this.locationWatcher = setInterval(() => {
            this.checkGeofences();
        }, 30000);
        
        // Also check on significant location change
        navigator.geolocation.watchPosition(
            (position) => this.checkGeofences(position),
            (error) => console.error(error),
            {
                enableHighAccuracy: true,
                distanceFilter: 50 // meters
            }
        );
    }
    
    async checkGeofences(position) {
        const currentLocation = position || 
                               await this.getCurrentLocation();
        
        for (const geofence of this.geofences) {
            const isInside = this.isPointInGeofence(
                currentLocation,
                geofence
            );
            
            if (isInside && !geofence.alreadyNotified) {
                this.handleGeofenceEntry(geofence, currentLocation);
                geofence.alreadyNotified = true;
            } else if (!isInside && geofence.alreadyNotified) {
                this.handleGeofenceExit(geofence);
                geofence.alreadyNotified = false;
            }
        }
    }
    
    isPointInGeofence(point, geofence) {
        if (geofence.type === 'CIRCLE') {
            return this.isPointInCircle(
                point,
                geofence.center,
                geofence.radius
            );
        } else if (geofence.type === 'POLYGON') {
            return this.isPointInPolygon(
                point,
                geofence.coordinates
            );
        }
    }
    
    isPointInCircle(point, center, radius) {
        const distance = this.calculateDistance(
            point.latitude,
            point.longitude,
            center.latitude,
            center.longitude
        );
        return distance <= radius;
    }
    
    calculateDistance(lat1, lon1, lat2, lon2) {
        // Haversine formula
        const R = 6371e3; // Earth radius in meters
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;
        
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        
        return R * c;
    }
    
    handleGeofenceEntry(geofence, location) {
        // Trigger notification
        const notification = {
            title: `⚠️ ${geofence.name}`,
            body: this.getNotificationMessage(geofence),
            severity: geofence.severity,
            location: location,
            timestamp: new Date()
        };
        
        // Show local notification
        this.showNotification(notification);
        
        // Send to backend
        api.logGeofenceEntry({
            touristId: store.getState().user.id,
            geofenceId: geofence.id,
            location: location,
            timestamp: notification.timestamp
        });
        
        // Update safety score
        store.dispatch(updateSafetyScore());
    }
    
    getNotificationMessage(geofence) {
        switch(geofence.severity) {
            case 'HIGH':
                return `You have entered a restricted area. Please leave immediately or contact authorities.`;
            case 'MEDIUM':
                return `This area requires caution. Stay alert and avoid isolated places.`;
            case 'LOW':
                return `You are in a tourist-monitored zone. Emergency services are nearby.`;
            default:
                return `Area notification: ${geofence.name}`;
        }
    }
}
```

**3. Panic Button & Emergency Features:**
```javascript
class EmergencyManager {
    async triggerPanicButton() {
        const location = await this.getCurrentLocation();
        const tourist = store.getState().user;
        
        // Create emergency alert
        const alert = {
            touristId: tourist.id,
            type: 'PANIC_BUTTON',
            location: location,
            timestamp: new Date(),
            severity: 'CRITICAL',
            status: 'ACTIVE'
        };
        
        // Send to backend immediately
        const alertId = await api.createEmergencyAlert(alert);
        
        // Notify emergency contacts
        await this.notifyEmergencyContacts(tourist, location);
        
        // Notify nearby police
        await this.notifyNearbyPolice(location, alertId);
        
        // Start live location sharing
        await this.startLiveLocationSharing(alertId);
        
        // Show confirmation to user
        this.showEmergencyConfirmation(alertId);
        
        // Start recording audio (if permission granted)
        await this.startAudioRecording(alertId);
        
        return alertId;
    }
    
    async notifyEmergencyContacts(tourist, location) {
        const contacts = tourist.emergencyContacts;
        
        const message = `
🚨 EMERGENCY ALERT
${tourist.name} has triggered a panic button.
Location: ${location.address}
Coordinates: ${location.latitude}, ${location.longitude}
Time: ${new Date().toLocaleString()}
Track live: ${config.APP_URL}/track/${tourist.id}
        `;
        
        // Send SMS
        await Promise.all(
            contacts.map(contact => 
                smsService.send(contact.phone, message)
            )
        );
        
        // Send push notifications
        await Promise.all(
            contacts.map(contact => 
                pushService.send(contact.deviceToken, {
                    title: '🚨 Emergency Alert',
                    body: `${tourist.name} needs help!`,
                    data: {
                        type: 'EMERGENCY',
                        touristId: tourist.id,
                        location: location
                    }
                })
            )
        );
    }
    
    async startLiveLocationSharing(alertId) {
        // Share location every 10 seconds
        this.locationInterval = setInterval(async () => {
            const location = await this.getCurrentLocation();
            
            await api.updateAlertLocation(alertId, location);
            
            // Broadcast via WebSocket
            websocket.emit('location_update', {
                alertId: alertId,
                location: location,
                timestamp: new Date()
            });
        }, 10000);
    }
    
    stopLiveLocationSharing() {
        if (this.locationInterval) {
            clearInterval(this.locationInterval);
        }
    }
}
```

**4. Multilingual Support:**
```javascript
// i18n configuration
const translations = {
    en: {
        safetyScore: 'Safety Score',
        panicButton: 'Emergency Help',
        restrictedArea: 'Restricted Area Warning',
        // ... more translations
    },
    hi: {
        safetyScore: 'सुरक्षा स्कोर',
        panicButton: 'आपातकालीन सहायता',
        restrictedArea: 'प्रतिबंधित क्षेत्र चेतावनी',
        // ... more translations
    },
    // Add more languages: Bengali, Tamil, Telugu, etc.
};

// Auto-detect or manual selection
const userLanguage = getUserPreferredLanguage() || 
                     detectDeviceLanguage() || 
                     'en';
```

### 2.3 AI-Based Anomaly Detection System

```
┌─────────────────────────────────────────────────────────────────┐
│                  AI ANOMALY DETECTION PIPELINE                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              DATA INGESTION LAYER                       │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Location Stream  │  Activity Stream  │  Alert Stream  │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              PREPROCESSING LAYER                        │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  - Data Cleaning    - Feature Engineering              │    │
│  │  - Normalization    - Time Series Formatting           │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              ML MODEL LAYER                             │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Model 1:      │  Model 2:      │  Model 3:           │    │
│  │  Location      │  Behavior      │  Risk               │    │
│  │  Anomaly       │  Pattern       │  Prediction         │    │
│  │  (Isolation    │  (LSTM)        │  (Random Forest)    │    │
│  │   Forest)      │                │                     │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              DECISION ENGINE                            │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  - Anomaly Scoring    - Threshold Evaluation           │    │
│  │  - Alert Prioritization - Action Recommendation        │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              ALERT GENERATION                           │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Dashboard Alert  │  SMS Alert  │  Push Notification   │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### Anomaly Detection Models

**1. Sudden Location Drop-off Detection:**
```python
import numpy as np
from sklearn.ensemble import IsolationForest
from datetime import datetime, timedelta

class LocationDropoffDetector:
    def __init__(self):
        self.model = IsolationForest(
            contamination=0.1,
            random_state=42
        )
        self.location_buffer = []
        self.trained = False
        
    def add_location(self, location):
        """Add location to buffer"""
        self.location_buffer.append({
            'latitude': location['latitude'],
            'longitude': location['longitude'],
            'timestamp': location['timestamp'],
            'accuracy': location['accuracy']
        })
        
        # Keep only last 100 locations
        if len(self.location_buffer) > 100:
            self.location_buffer.pop(0)
    
    def extract_features(self, locations):
        """Extract features for anomaly detection"""
        features = []
        
        for i in range(1, len(locations)):
            prev = locations[i-1]
            curr = locations[i]
            
            # Calculate time difference
            time_diff = (curr['timestamp'] - 
                        prev['timestamp']).total_seconds()
            
            # Calculate distance
            distance = self.haversine_distance(
                prev['latitude'], prev['longitude'],
                curr['latitude'], curr['longitude']
            )
            
            # Calculate speed (m/s)
            speed = distance / time_diff if time_diff > 0 else 0
            
            # Calculate acceleration
            if i > 1:
                prev_speed = features[-1][2]
                acceleration = (speed - prev_speed) / time_diff
            else:
                acceleration = 0
            
            features.append([
                distance,
                time_diff,
                speed,
                acceleration,
                curr['accuracy']
            ])
        
        return np.array(features)
    
    def train(self):
        """Train the model on historical data"""
        if len(self.location_buffer) < 10:
            return False
        
        features = self.extract_features(self.location_buffer)
        self.model.fit(features)
        self.trained = True
        return True
    
    def detect_anomaly(self, new_location):
        """Detect if new location is anomalous"""
        if not self.trained:
            self.train()
            return {'is_anomaly': False, 'score': 0}
        
        self.add_location(new_location)
        
        # Get recent locations
        recent = self.location_buffer[-10:]
        features = self.extract_features(recent)
        
        # Predict anomaly
        prediction = self.model.predict(features[-1:])
        anomaly_score = self.model.score_samples(features[-1:])
        
        is_anomaly = prediction[0] == -1
        
        # Additional checks
        sudden_stop = self.check_sudden_stop(recent)
        signal_loss = self.check_signal_loss(recent)
        
        return {
            'is_anomaly': is_anomaly or sudden_stop or signal_loss,
            'score': float(anomaly_score[0]),
            'sudden_stop': sudden_stop,
            'signal_loss': signal_loss,
            'location': new_location
        }
    
    def check_sudden_stop(self, locations):
        """Check if tourist suddenly stopped moving"""
        if len(locations) < 5:
            return False
        
        # Calculate average speed in last 5 locations
        speeds = []
        for i in range(1, len(locations)):
            time_diff = (locations[i]['timestamp'] - 
                        locations[i-1]['timestamp']).total_seconds()
            distance = self.haversine_distance(
                locations[i-1]['latitude'],
                locations[i-1]['longitude'],
                locations[i]['latitude'],
                locations[i]['longitude']
            )
            speed = distance / time_diff if time_diff > 0 else 0
            speeds.append(speed)
        
        avg_speed = np.mean(speeds[:-1])
        current_speed = speeds[-1]
        
        # If average speed > 2 m/s and current speed < 0.1 m/s
        if avg_speed > 2.0 and current_speed < 0.1:
            return True
        
        return False
    
    def check_signal_loss(self, locations):
        """Check if GPS signal was lost"""
        if len(locations) < 2:
            return False
        
        last_update = locations[-1]['timestamp']
        current_time = datetime.now()
        
        # If no update in last 10 minutes
        if (current_time - last_update).total_seconds() > 600:
            return True
        
        return False
    
    @staticmethod
    def haversine_distance(lat1, lon1, lat2, lon2):
        """Calculate distance between two points"""
        R = 6371000  # Earth radius in meters
        
        φ1 = np.radians(lat1)
        φ2 = np.radians(lat2)
        Δφ = np.radians(lat2 - lat1)
        Δλ = np.radians(lon2 - lon1)
        
        a = (np.sin(Δφ/2)**2 + 
             np.cos(φ1) * np.cos(φ2) * np.sin(Δλ/2)**2)
        c = 2 * np.arctan2(np.sqrt(a), np.sqrt(1-a))
        
        return R * c
```

**2. Prolonged Inactivity Detection:**
```python
from datetime import datetime, timedelta

class InactivityDetector:
    def __init__(self, threshold_minutes=120):
        self.threshold = timedelta(minutes=threshold_minutes)
        self.last_activity = {}
        
    def update_activity(self, tourist_id, activity_type, timestamp):
        """Update last activity for tourist"""
        if tourist_id not in self.last_activity:
            self.last_activity[tourist_id] = {}
        
        self.last_activity[tourist_id][activity_type] = timestamp
    
    def check_inactivity(self, tourist_id):
        """Check if tourist has been inactive"""
        if tourist_id not in self.last_activity:
            return {'is_inactive': False}
        
        activities = self.last_activity[tourist_id]
        current_time = datetime.now()
        
        # Check different activity types
        inactivity_flags = {}
        
        # Location updates
        if 'location' in activities:
            last_location = activities['location']
            location_inactive = (current_time - last_location) > self.threshold
            inactivity_flags['location'] = location_inactive
        
        # App usage
        if 'app_usage' in activities:
            last_usage = activities['app_usage']
            app_inactive = (current_time - last_usage) > self.threshold
            inactivity_flags['app_usage'] = app_inactive
        
        # Any activity
        last_any_activity = max(activities.values())
        total_inactive = (current_time - last_any_activity) > self.threshold
        
        return {
            'is_inactive': total_inactive,
            'last_activity': last_any_activity,
            'inactive_duration': (current_time - last_any_activity).total_seconds() / 60,
            'flags': inactivity_flags
        }
```

**3. Route Deviation Detection:**
```python
import numpy as np
from sklearn.metrics.pairwise import haversine_distances

class RouteDeviationDetector:
    def __init__(self, max_deviation_km=5):
        self.max_deviation = max_deviation_km
    
    def calculate_deviation(self, planned_route, actual_locations):
        """Calculate deviation from planned route"""
        deviations = []
        
        for location in actual_locations:
            # Find closest point on planned route
            min_distance = float('inf')
            
            for route_point in planned_route:
                distance = self.calculate_distance(
                    location['latitude'],
                    location['longitude'],
                    route_point['latitude'],
                    route_point['longitude']
                )
                
                if distance < min_distance:
                    min_distance = distance
            
            deviations.append({
                'location': location,
                'deviation_km': min_distance / 1000,
                'timestamp': location['timestamp']
            })
        
        # Calculate statistics
        deviation_values = [d['deviation_km'] for d in deviations]
        
        return {
            'deviations': deviations,
            'max_deviation': max(deviation_values),
            'avg_deviation': np.mean(deviation_values),
            'is_deviated': max(deviation_values) > self.max_deviation,
            'deviation_points': [d for d in deviations 
                               if d['deviation_km'] > self.max_deviation]
        }
    
    @staticmethod
    def calculate_distance(lat1, lon1, lat2, lon2):
        """Calculate distance using Haversine formula"""
        R = 6371000  # Earth radius in meters
        
        φ1 = np.radians(lat1)
        φ2 = np.radians(lat2)
        Δφ = np.radians(lat2 - lat1)
        Δλ = np.radians(lon2 - lon1)
        
        a = (np.sin(Δφ/2)**2 + 
             np.cos(φ1) * np.cos(φ2) * np.sin(Δλ/2)**2)
        c = 2 * np.arctan2(np.sqrt(a), np.sqrt(1-a))
        
        return R * c
```

**4. Behavioral Anomaly Detection (LSTM):**
```python
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import numpy as np

class BehaviorAnomalyDetector:
    def __init__(self, sequence_length=24):
        self.sequence_length = sequence_length
        self.model = self.build_model()
        self.scaler = None
        
    def build_model(self):
        """Build LSTM autoencoder for anomaly detection"""
        model = keras.Sequential([
            # Encoder
            layers.LSTM(64, activation='relu', 
                       return_sequences=True,
                       input_shape=(self.sequence_length, 10)),
            layers.LSTM(32, activation='relu', 
                       return_sequences=False),
            layers.RepeatVector(self.sequence_length),
            
            # Decoder
            layers.LSTM(32, activation='relu', 
                       return_sequences=True),
            layers.LSTM(64, activation='relu', 
                       return_sequences=True),
            layers.TimeDistributed(layers.Dense(10))
        ])
        
        model.compile(optimizer='adam', loss='mse')
        return model
    
    def prepare_features(self, tourist_data):
        """Prepare feature vector from tourist data"""
        features = []
        
        for record in tourist_data:
            feature_vector = [
                record['hour_of_day'] / 24.0,
                record['day_of_week'] / 7.0,
                record['speed'],
                record['distance_from_hotel'],
                record['in_tourist_area'],
                record['crowd_density'],
                record['safety_score'] / 100.0,
                record['app_usage_minutes'] / 60.0,
                record['num_photos_taken'],
                record['battery_level'] / 100.0
            ]
            features.append(feature_vector)
        
        return np.array(features)
    
    def train(self, normal_behavior_data):
        """Train on normal behavior patterns"""
        from sklearn.preprocessing import StandardScaler
        
        # Prepare features
        features = self.prepare_features(normal_behavior_data)
        
        # Normalize
        self.scaler = StandardScaler()
        features_scaled = self.scaler.fit_transform(features)
        
        # Create sequences
        sequences = []
        for i in range(len(features_scaled) - self.sequence_length):
            sequences.append(
                features_scaled[i:i+self.sequence_length]
            )
        
        X = np.array(sequences)
        
        # Train autoencoder
        self.model.fit(
            X, X,
            epochs=50,
            batch_size=32,
            validation_split=0.2,
            verbose=0
        )
    
    def detect_anomaly(self, recent_behavior):
        """Detect anomalous behavior"""
        # Prepare features
        features = self.prepare_features(recent_behavior)
        features_scaled = self.scaler.transform(features)
        
        # Reshape for prediction
        X = features_scaled[-self.sequence_length:].reshape(
            1, self.sequence_length, -1
        )
        
        # Predict
        reconstruction = self.model.predict(X, verbose=0)
        
        # Calculate reconstruction error
        mse = np.mean(np.power(X - reconstruction, 2), axis=1)
        
        # Determine threshold (can be learned from training data)
        threshold = 0.05
        
        is_anomaly = mse[0] > threshold
        
        return {
            'is_anomaly': bool(is_anomaly),
            'anomaly_score': float(mse[0]),
            'threshold': threshold,
            'confidence': min(float(mse[0] / threshold), 1.0)
        }
```

**5. Integrated Anomaly Detection System:**
```python
class IntegratedAnomalyDetector:
    def __init__(self):
        self.location_detector = LocationDropoffDetector()
        self.inactivity_detector = InactivityDetector()
        self.route_detector = RouteDeviationDetector()
        self.behavior_detector = BehaviorAnomalyDetector()
        
    async def analyze_tourist(self, tourist_id, current_data):
        """Comprehensive anomaly analysis"""
        results = {}
        
        # 1. Location anomaly
        location_result = self.location_detector.detect_anomaly(
            current_data['location']
        )
        results['location'] = location_result
        
        # 2. Inactivity check
        inactivity_result = self.inactivity_detector.check_inactivity(
            tourist_id
        )
        results['inactivity'] = inactivity_result
        
        # 3. Route deviation
        if current_data.get('planned_route'):
            route_result = self.route_detector.calculate_deviation(
                current_data['planned_route'],
                current_data['location_history']
            )
            results['route_deviation'] = route_result
        
        # 4. Behavior anomaly
        if len(current_data['behavior_history']) >= 24:
            behavior_result = self.behavior_detector.detect_anomaly(
                current_data['behavior_history']
            )
            results['behavior'] = behavior_result
        
        # 5. Calculate overall risk
        risk_assessment = self.calculate_risk(results)
        
        # 6. Generate alerts if necessary
        if risk_assessment['risk_level'] in ['HIGH', 'CRITICAL']:
            await self.trigger_alert(tourist_id, risk_assessment, results)
        
        return {
            'tourist_id': tourist_id,
            'timestamp': datetime.now(),
            'anomalies': results,
            'risk_assessment': risk_assessment
        }
    
    def calculate_risk(self, anomaly_results):
        """Calculate overall risk level"""
        risk_score = 0
        risk_factors = []
        
        # Location anomalies (weight: 30)
        if anomaly_results.get('location', {}).get('is_anomaly'):
            risk_score += 30
            risk_factors.append('Location anomaly detected')
        
        # Inactivity (weight: 25)
        if anomaly_results.get('inactivity', {}).get('is_inactive'):
            duration = anomaly_results['inactivity']['inactive_duration']
            if duration > 180:  # 3 hours
                risk_score += 25
                risk_factors.append(f'Inactive for {duration:.0f} minutes')
        
        # Route deviation (weight: 20)
        if anomaly_results.get('route_deviation', {}).get('is_deviated'):
            max_dev = anomaly_results['route_deviation']['max_deviation']
            risk_score += 20
            risk_factors.append(f'Deviated {max_dev:.1f} km from route')
        
        # Behavior anomaly (weight: 25)
        if anomaly_results.get('behavior', {}).get('is_anomaly'):
            confidence = anomaly_results['behavior']['confidence']
            risk_score += 25 * confidence
            risk_factors.append('Unusual behavior pattern')
        
        # Determine risk level
        if risk_score >= 70:
            risk_level = 'CRITICAL'
        elif risk_score >= 50:
            risk_level = 'HIGH'
        elif risk_score >= 30:
            risk_level = 'MEDIUM'
        else:
            risk_level = 'LOW'
        
        return {
            'risk_score': risk_score,
            'risk_level': risk_level,
            'risk_factors': risk_factors,
            'recommended_action': self.get_recommended_action(risk_level)
        }
    
    def get_recommended_action(self, risk_level):
        """Get recommended action based on risk level"""
        actions = {
            'CRITICAL': [
                'Immediately notify police',
                'Contact emergency contacts',
                'Dispatch nearest patrol unit',
                'Generate E-FIR automatically'
            ],
            'HIGH': [
                'Send alert to tourist',
                'Notify tourism department',
                'Monitor closely',
                'Prepare for escalation'
            ],
            'MEDIUM': [
                'Send safety reminder',
                'Log for review',
                'Continue monitoring'
            ],
            'LOW': [
                'Continue normal monitoring'
            ]
        }
        return actions.get(risk_level, [])
    
    async def trigger_alert(self, tourist_id, risk_assessment, anomaly_details):
        """Trigger appropriate alerts"""
        alert = {
            'tourist_id': tourist_id,
            'type': 'ANOMALY_DETECTED',
            'risk_level': risk_assessment['risk_level'],
            'risk_score': risk_assessment['risk_score'],
            'factors': risk_assessment['risk_factors'],
            'details': anomaly_details,
            'timestamp': datetime.now(),
            'status': 'ACTIVE'
        }
        
        # Save to database
        alert_id = await database.create_alert(alert)
        
        # Notify appropriate parties
        if risk_assessment['risk_level'] == 'CRITICAL':
            await notification_service.notify_police(alert)
            await notification_service.notify_emergency_contacts(alert)
            await notification_service.notify_tourism_dept(alert)
        elif risk_assessment['risk_level'] == 'HIGH':
            await notification_service.notify_tourism_dept(alert)
            await notification_service.notify_tourist(tourist_id, alert)
        
        return alert_id
```

This architecture document continues in the next file...
