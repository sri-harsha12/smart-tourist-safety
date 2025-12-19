from typing import Dict
from datetime import datetime
import random

class WeatherDisasterMonitor:
    """
    Monitors weather and natural disaster risks.
    Integrates mocked disaster database for demonstration.
    """
    
    def __init__(self):
        # Mock active disasters
        self.active_disasters = [
            {"type": "Flood", "lat": 26.1, "lon": 91.7, "radius_km": 50, "severity": "High", "name": "Assam Floods"},
            {"type": "Cyclone", "lat": 19.8, "lon": 85.8, "radius_km": 100, "severity": "Critical", "name": "Cyclone Dana"}
        ]
        
    def check_disaster_risk(self, lat: float, lon: float) -> Dict:
        """
        Check if a location is affected by any active disaster.
        """
        import math
        
        for disaster in self.active_disasters:
            # Haversine distance
            R = 6371
            dlat = math.radians(disaster['lat'] - lat)
            dlon = math.radians(disaster['lon'] - lon)
            a = math.sin(dlat/2)**2 + math.cos(math.radians(lat)) * math.cos(math.radians(disaster['lat'])) * math.sin(dlon/2)**2
            c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
            dist = R * c
            
            if dist <= disaster['radius_km']:
                return {
                    "is_affected": True,
                    "disaster_type": disaster['type'],
                    "disaster_name": disaster['name'],
                    "severity": disaster['severity'],
                    "distance_to_center_km": round(dist, 1),
                    "advice": "Evacuate immediately to higher ground." if disaster['type'] == "Flood" else "Stay indoors or move to shelter."
                }
                
        # Mock weather check
        # Random bad weather for demo if near water (simulated by lon > 85 for east coast)
        if lon > 85 and random.random() > 0.8:
             return {
                "is_affected": False,
                "warning": "Heavy Rainfall Alert",
                "severity": "Medium",
                "advice": "Avoid coastal areas." 
             }

        return {"is_affected": False, "status": "Clear"}
