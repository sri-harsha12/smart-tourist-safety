from typing import Dict, List
import random
from datetime import datetime
from .crime_profiler import CrimeProfiler
from .sentiment_analyzer import SentimentAnalyzer

class GeoRiskEngine:
    """
    Real-time Geo-Risk Evolution Engine.
    Aggregates static crime data, dynamic crowd sentiment, and live reports 
    to calculate an evolving risk score for a location.
    """
    
    def __init__(self, crime_profiler: CrimeProfiler, sentiment_analyzer: SentimentAnalyzer):
        self.crime_profiler = crime_profiler
        self.sentiment_analyzer = sentiment_analyzer
        # Cache for risk updates
        self.live_risk_cache = {}

    def get_dynamic_risk(self, lat: float, lng: float, radius_km: float = 1.0) -> Dict:
        """
        Calculate the real-time dynamic risk score for a location.
        Combines:
        1. Base Crime Risk (Static/Historical)
        2. Crowd Sentiment (Dynamic/Social)
        3. Environmental/Time Factors (Real-time context)
        """
        
        # 1. Get Base Crime Risk (0-100)
        crime_analysis = self.crime_profiler.get_crime_risk(lat, lng, radius_km)
        base_score = crime_analysis["risk_score"]
        
        # 2. Get Crowd Sentiment Impact (-1.0 to 1.0)
        # Approximate city resolution for sentiment
        alerts = self.sentiment_analyzer.get_regional_alerts(lat, lng)
        sentiment_mod = 0
        sentiment_desc = "Normal"
        
        if alerts:
            # If there are alerts, risk increases significantly
            top_severity = alerts[0]["severity"]
            if top_severity == "Critical":
                sentiment_mod = 40
                sentiment_desc = "Critical Unrest"
            elif top_severity == "High":
                sentiment_mod = 25
                sentiment_desc = "High Tension"
            elif top_severity == "Medium":
                sentiment_mod = 10
                sentiment_desc = "Moderate Tension"
        
        # 3. Time of Day Adjustment
        hour = datetime.now().hour
        time_mod = 0
        if 23 <= hour or hour <= 4:
            time_mod = 20 # Late night
        elif 20 <= hour < 23:
            time_mod = 10 # Evening
            
        # Calculate Total Dynamic Score
        total_score = base_score + sentiment_mod + time_mod
        
        # Cap at 100
        total_score = min(max(total_score, 0), 100)
        
        # Determine Status
        status = "Safe"
        if total_score > 80: status = "Critical"
        elif total_score > 60: status = "High"
        elif total_score > 40: status = "Medium"
        elif total_score > 20: status = "Low-Medium"
        
        return {
            "lat": lat,
            "lng": lng,
            "total_risk_score": total_score,
            "risk_level": status,
            "components": {
                "historical_crime_risk": base_score,
                "crowd_sentiment_impact": sentiment_mod,
                "time_factor": time_mod
            },
            "context": {
                "sentiment_status": sentiment_desc,
                "crime_hotspot": crime_analysis["risk_level"]
            },
            "timestamp": datetime.now().isoformat()
        }

    def get_heatmap_updates(self) -> List[Dict]:
        """
        Generate dynamic risk updates for the heatmap.
        Simulate evolving risks in key cities.
        """
        updates = []
        # Centers: Delhi, Mumbai, Agra, Jaipur, Bangalore
        centers = [
            {"lat": 28.6139, "lng": 77.2090, "city": "Delhi"},
            {"lat": 18.9220, "lng": 72.8347, "city": "Mumbai"},
            {"lat": 27.1751, "lng": 78.0421, "city": "Agra"},
            {"lat": 26.9124, "lng": 75.7873, "city": "Jaipur"},
            {"lat": 12.9716, "lng": 77.5946, "city": "Bangalore"}
        ]
        
        for center in centers:
            # Get dynamic risk for this center
            risk = self.get_dynamic_risk(center["lat"], center["lng"])
            updates.append({
                "lat": center["lat"],
                "lng": center["lng"],
                "risk_score": risk["total_risk_score"],
                "level": risk["risk_level"]
            })
            
        return updates
