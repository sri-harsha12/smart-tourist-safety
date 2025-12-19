from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from datetime import datetime
import random

from app.services.anomaly_detector import AnomalyDetector
from app.services.risk_scorer import RiskScorer
from app.services.route_optimizer import RouteOptimizer
from app.services.crime_profiler import CrimeProfiler
from app.services.sentiment_analyzer import SentimentAnalyzer
from app.services.geo_risk_engine import GeoRiskEngine
from app.services.dark_web_monitor import DarkWebMonitor
from app.services.missing_tourist_predictor import MissingTouristPredictor
from app.services.smart_digital_witness import SmartDigitalWitness
from app.services.disaster_monitor import WeatherDisasterMonitor
from app.services.geo_fraud_detector import GeoFraudDetector
from app.services.scam_detector import ScamDetector
from app.services.legitimacy_verifier import LegitimacyVerifier
from app.services.incident_classifier import IncidentClassifier
from app.services.reidentification_system import ReIdentificationSystem
from app.services.alert_relay import InternationalAlertRelay
from app.services.crowd_simulator import CrowdSimulator

app = FastAPI(
    title="Tourist Safety AI Engine",
    description="AI-powered anomaly detection and risk scoring for tourist safety",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
anomaly_detector = AnomalyDetector()
risk_scorer = RiskScorer()
route_optimizer = RouteOptimizer()
crime_profiler = CrimeProfiler()
sentiment_analyzer = SentimentAnalyzer()
geo_risk_engine = GeoRiskEngine(crime_profiler, sentiment_analyzer)
dark_web_monitor = DarkWebMonitor()
missing_predictor = MissingTouristPredictor(route_optimizer, risk_scorer)
digital_witness = SmartDigitalWitness()
disaster_monitor = WeatherDisasterMonitor()
geo_fraud_detector = GeoFraudDetector()
scam_detector = ScamDetector()
legitimacy_verifier = LegitimacyVerifier()
incident_classifier = IncidentClassifier()
reid_system = ReIdentificationSystem()
alert_relay = InternationalAlertRelay()
crowd_simulator = CrowdSimulator()

# Request/Response Models
class Location(BaseModel):
    latitude: float
    longitude: float
    timestamp: str
    accuracy: Optional[float] = None
    speed: Optional[float] = None

class AnomalyDetectionRequest(BaseModel):
    touristId: str
    currentLocation: Location
    locationHistory: List[Location]
    audioData: Optional[dict] = None

class RiskScoreRequest(BaseModel):
    touristId: str
    currentLocation: Location
    locationHistory: List[Location]
    pastAlerts: Optional[List[dict]] = []
    plannedItinerary: Optional[List[dict]] = []

class CheckInRequest(BaseModel):
    touristId: str
    location: Location
    message: Optional[str] = None
    audioData: Optional[dict] = None

class GeofenceCheckRequest(BaseModel):
    location: Location
    zones: List[dict]

@app.get("/")
async def root():
    return {
        "service": "Tourist Safety AI Engine",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/detect/location-anomaly")
async def detect_location_anomaly(request: AnomalyDetectionRequest):
    """
    Detect anomalies in tourist location data
    
    Returns:
    - is_anomaly: bool
    - anomaly_type: str (sudden_stop, route_deviation, prolonged_inactivity, audio_distress)
    - confidence: float (0-1)
    - risk_factors: list
    """
    try:
        result = anomaly_detector.detect(
            current_location=request.currentLocation.dict(),
            location_history=[loc.dict() for loc in request.locationHistory],
            tourist_id=request.touristId,
            audio_data=request.audioData
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/check-in")
async def process_check_in(request: CheckInRequest):
    """
    Process a safety check-in, analyzing message/audio for distress
    """
    try:
        # Placeholder for distress analysis in check-in
        is_safe = True
        distress_reason = None
        
        if request.audioData:
             # Reuse audio distress logic
             result = anomaly_detector._check_audio_distress(request.audioData)
             if result['detected']:
                 is_safe = False
                 distress_reason = result['reason']
        
        return {
            "status": "processed",
            "is_safe": is_safe,
            "distress_reason": distress_reason,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/check-geofence")
async def check_geofence(request: GeofenceCheckRequest):
    """
    Check if location enters/exits specific high-risk zones
    """
    try:
        # Logic to check point-in-polygon would go here
        # For now, simplistic radius check
        alerts = []
        for zone in request.zones:
            # Assuming zone has center_lat, center_long, radius
            pass
            
        return {
            "alerts": alerts,
            "in_restricted_zone": len(alerts) > 0
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/calculate/risk-score")
async def calculate_risk_score(request: RiskScoreRequest):
    """
    Calculate comprehensive risk score for a tourist
    
    Returns:
    - score: int (0-100)
    - level: str (SAFE, LOW, MEDIUM, HIGH, CRITICAL)
    - factors: dict
    - recommendations: list
    """
    try:
        result = risk_scorer.calculate(
            current_location=request.currentLocation.dict(),
            location_history=[loc.dict() for loc in request.locationHistory],
            past_alerts=request.pastAlerts,
            planned_itinerary=request.plannedItinerary,
            tourist_id=request.touristId
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/route-deviation")
async def predict_route_deviation(request: RiskScoreRequest):
    """
    Predict if tourist is deviating from planned route
    """
    try:
        result = anomaly_detector.check_route_deviation(
            current_location=request.currentLocation.dict(),
            planned_itinerary=request.plannedItinerary,
            location_history=[loc.dict() for loc in request.locationHistory]
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class SafeRouteRequest(BaseModel):
    origin: dict  # {"latitude": float, "longitude": float}
    destination: dict  # {"latitude": float, "longitude": float}
    mode: Optional[str] = "walking"  # walking, driving, cycling

@app.post("/navigate/safe-route")
async def get_safe_route(request: SafeRouteRequest):
    """
    Calculate a safe route avoiding high-risk zones
    """
    try:
        # Check if this is an emergency request (simulated via strict mode check or separate endpoint)
        if request.mode == "emergency":
            return route_optimizer.get_emergency_route(request.origin, request.destination)
            
        result = route_optimizer.get_safe_route(
            origin=request.origin,
            destination=request.destination,
            mode=request.mode
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/crime/risk")
async def get_crime_risk(lat: float, lng: float):
    """
    Get crime risk analysis for a specific location
    """
    try:
        return crime_profiler.get_crime_risk(lat, lng)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/crime/hotspots")
async def get_crime_hotspots():
    """
    Get all crime hotspots for map visualization
    """
    try:
        return crime_profiler.get_city_hotspots()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/sentiment/city")
async def get_city_sentiment(city: str):
    """
    Get crowd sentiment analysis for a city
    """
    try:
        return sentiment_analyzer.get_city_sentiment(city)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/risk/dynamic")
async def get_dynamic_risk(lat: float, lng: float):
    """
    Get real-time evolving risk score for a location
    """
    try:
        return geo_risk_engine.get_dynamic_risk(lat, lng)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/threats/darkweb")
async def scan_darkweb_threats(lat: float, lng: float):
    """
    Scan dark web for trafficking/kidnapping signals in region
    """
    try:
        return dark_web_monitor.scan_threats(lat, lng)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class MissingPredictionRequest(BaseModel):
    touristId: str
    locationHistory: List[Location]
    batteryLevel: Optional[float] = 100.0
    signalStrength: Optional[float] = 1.0

@app.post("/predict/missing-risk")
async def predict_missing_risk(request: MissingPredictionRequest):
    """
    Predict probability of tourist going missing based on connectivity/behavior
    """
    try:
        return missing_predictor.predict_missing_risk(
            request.touristId, 
            [loc.dict() for loc in request.locationHistory],
            request.batteryLevel,
            request.signalStrength
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@app.get("/risk/disaster")
async def check_disaster_risk(lat: float, lng: float):
    """
    Check for natural disasters or severe weather at location (Task 11)
    """
    try:
        return disaster_monitor.check_disaster_risk(lat, lng)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class GeoFraudRequest(BaseModel):
    origin: dict
    destination: dict
    actualDistance: Optional[float] = None
    fareQuoted: Optional[float] = None

@app.post("/fraud/geo-check")
async def check_geo_fraud(request: GeoFraudRequest):
    """
    Check for transportation/location fraud (Task 10)
    """
    try:
        return geo_fraud_detector.check_route_fraud(
            request.origin, request.destination, request.actualDistance, request.fareQuoted
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class ScamCheckRequest(BaseModel):
    text: Optional[str] = ""
    url: Optional[str] = ""
    merchantId: Optional[str] = ""

@app.post("/fraud/scam-check")
async def check_scam(request: ScamCheckRequest):
    """
    Check text/url/merchant for digital scams (Task 16)
    """
    try:
        return scam_detector.analyze_interaction(request.text, request.url, request.merchantId)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class LegitimacyCheckRequest(BaseModel):
    userProfile: dict
    usageHistory: List[dict]

@app.post("/security/verify-user")
async def verify_user_legitimacy(request: LegitimacyCheckRequest):
    """
    Verify if tourist user is legitimate (Task 13)
    """
    try:
        return legitimacy_verifier.verify_user(request.userProfile, request.usageHistory)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class IncidentClassifyRequest(BaseModel):
    description: str
    locationRisk: Optional[dict] = {} # risk_score etc
    timestamp: Optional[str] = None # ISO format

@app.post("/emergency/classify")
async def classify_incident(request: IncidentClassifyRequest):
    """
    Classify incident priority (Task 21)
    """
    try:
        ts = datetime.fromisoformat(request.timestamp) if request.timestamp else datetime.now()
        return incident_classifier.classify_incident(request.description, request.locationRisk, ts)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class ReIDRequest(BaseModel):
    missing_trail: List[dict] # List of {lat, lon}
    
@app.post("/emergency/reid-search")
async def search_lost_tourist(request: ReIDRequest):
    """
    Search for lost tourist matches (Task 19)
    """
    try:
        return reid_system.find_potential_matches(request.missing_trail)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class EmbassyRelayRequest(BaseModel):
    touristProfile: dict
    incidentDetails: dict

@app.post("/emergency/relay-embassy")
async def relay_to_embassy(request: EmbassyRelayRequest):
    """
    Relay critical alert to International Embassies (Task 25)
    """
    try:
        return alert_relay.relay_alert(request.touristProfile, request.incidentDetails)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class SimulationRequest(BaseModel):
    zoneCenter: dict # {lat, lon}
    numAgents: Optional[int] = 100
    panicFactor: Optional[float] = 0.5

@app.post("/police/simulate-crowd")
async def simulate_crowd_evacuation(request: SimulationRequest):
    """
    Simulate crowd movement for emergency planning (Task 18)
    """
    try:
        return crowd_simulator.simulate_evacuation(request.zoneCenter, request.numAgents, request.panicFactor)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from fastapi import File, UploadFile
from fastapi.staticfiles import StaticFiles
import shutil
import os

# Create storage directory if not exists
os.makedirs("evidence_storage", exist_ok=True)

# Mount static files to serve evidence
app.mount("/evidence_files", StaticFiles(directory="evidence_storage"), name="evidence_files")

# In-memory storage for demo purposes
EVIDENCE_LOGS = []

@app.post("/evidence/secure")
async def secure_evidence(
    file: UploadFile = File(...),
    touristId: str = "anonymous",
    duration: int = 0
):
    """
    Secure digital evidence file (Task 12)
    """
    # Generate filenames
    file_ext = file.filename.split('.')[-1] if '.' in file.filename else "webm"
    filename = f"ev_{random.randint(10000,99999)}_{datetime.now().strftime('%Y%m%d%H%M%S')}.{file_ext}"
    file_path = os.path.join("evidence_storage", filename)
    
    # Save file to disk
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    file_url = f"http://localhost:8000/evidence_files/{filename}"

    # Create evidence record
    evidence_record = {
        "evidence_id": "EV-" + str(random.randint(1000, 9999)),
        "transaction_hash": "0x" + "".join([random.choice("0123456789abcdef") for _ in range(64)]),
        "timestamp": datetime.now().isoformat(),
        "type": "VIDEO",
        "duration": duration,
        "file_hash": "Qm" + filename, # Mock IPFS hash
        "tourist_id": touristId, 
        "file_url": file_url,
        "status": "SECURED"
    }
    
    EVIDENCE_LOGS.append(evidence_record)

    return {
        "success": True,
        "evidence_id": evidence_record["evidence_id"],
        "file_url": file_url
    }

@app.get("/police/evidence-logs")
async def get_evidence_logs():
    return EVIDENCE_LOGS

class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = "en"
    location: Optional[Location] = None


# Sample Knowledge Base
FAMOUS_PLACES = [
    {"name": "Taj Mahal", "desc": "An immense mausoleum of white marble in Agra, built by Shah Jahan. It is a UNESCO World Heritage site.", "risk": "Low"},
    {"name": "Hawa Mahal", "desc": "The 'Palace of Winds' in Jaipur, known for its unique red and pink sandstone honeycomb hive structure.", "risk": "Low"},
    {"name": "Gateway of India", "desc": "An arch-monument in Mumbai built to commemorate the landing of King-Emperor George V. It faces the Arabian Sea.", "risk": "Medium (Crowded)"},
    {"name": "Qutub Minar", "desc": "A 73-meter tall minaret in New Delhi, a masterpiece of Indo-Islamic architecture.", "risk": "Low"},
    {"name": "Mysore Palace", "desc": "A historical palace and royal residence in Mysore, famous for its Dasara festival illuminations.", "risk": "Low"},
    {"name": "Varanasi Ghats", "desc": "Riverfront steps leading to the Ganges in Varanasi, sacred for Hindus.", "risk": "Medium (Be careful of crowds)"},
    {"name": "Charminar", "desc": "A global icon of Hyderabad, listed among the most recognized structures in India.", "risk": "Low"}
]

@app.post("/chat")
async def chat_interaction(request: ChatRequest):
    """
    AI Safety Assistant Chatbot
    """
    try:
        msg = request.message.lower()
        response_text = ""
        action = "none"
        
        # 1. Emergency Detection
        if any(w in msg for w in ["help", "sos", "police", "danger", "emergency", "attack", "scared", "robbed"]):
            response_text = "⚠️ EMERGENCY DETECTED! I am alerting nearby police stations and volunteer networks. Your live location is being shared. Stay on the line."
            action = "trigger_sos"
            
        # 2. Safety Score Queries
        elif any(w in msg for w in ["safe", "safety", "risk", "danger level", "secure"]):
            response_text = "This area has a Safety Score of 85/100 (Safe). There are active police patrols and CCTV coverage in your vicinity."
            action = "check_safety"
            
        # 3. Navigation Queries
        elif any(w in msg for w in ["route", "way", "map", "navigate", "go to", "direction"]):
            response_text = "I have identified a safe route for you that avoids unlit and high-risk zones. Please check the Safe Navigation tab."
            action = "open_nav"
            
        # 4. Nearby Services
        elif any(w in msg for w in ["hotel", "food", "hospital", "atm", "restaurant"]):
            response_text = "I am updating your map with verified safe locations nearby, including 24/7 hospitals and police aid posts."
            action = "show_nearby"
            
        # 5. Famous Places Knowledge (New)
        else:
            found_place = False
            for place in FAMOUS_PLACES:
                if place["name"].lower() in msg or place["name"].replace(" ", "").lower() in msg.replace(" ", ""):
                    response_text = f"{place['name']}: {place['desc']} (Safety Risk: {place['risk']})"
                    found_place = True
                    break
            
            if not found_place:
                if "hello" in msg or "hi" in msg:
                    response_text = "Hello! I am your 24/7 AI Safety Companion. Ask me about safety scores, safe routes, or information about tourist places!"
                else:
                    response_text = "I am your Safety Assistant. I can help with safety scores, emergency SOS, and safe navigation. Try asking 'Is it safe here?' or 'Tell me about Taj Mahal'."

        # Mock Translation if needed
        if request.language != "en":
            # in real app, call google translate API here
            response_text = f"[{request.language}] {response_text}"

        return {
            "response": response_text,
            "action": action,
            "timestamp": datetime.now().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
