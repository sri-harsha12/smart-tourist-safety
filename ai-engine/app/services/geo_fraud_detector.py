from typing import Dict, List
import random
from datetime import datetime

class GeoFraudDetector:
    """
    Detects location-based frauds such as:
    1. Route Diversions (Taxi scams taking longer routes)
    2. Fake Service Hubs (Fake travel agencies locations)
    3. Overpricing Anomalies
    """
    
    def __init__(self):
        # Mock database of known scam locations
        self.scam_hotspots = [
            {"lat": 28.632, "lon": 77.215, "radius": 0.5, "type": "Fake Travel Agency Hub"},
            {"lat": 18.922, "lon": 72.835, "radius": 0.3, "type": "Unauthorized Guides Area"}
        ]
        
    def check_route_fraud(self, origin: Dict, destination: Dict, 
                         actual_distance: float = None, fare_quoted: float = None) -> Dict:
        """
        Check if a transport route/fare seems fraudulent.
        """
        # Calculate optimal distance (Haversine as heuristic)
        optimal_dist = self._haversine_distance(
            origin['lat'], origin['lon'], 
            destination['lat'], destination['lon']
        )
        
        warnings = []
        is_fraud = False
        
        # 1. Route Deviation Check
        if actual_distance and actual_distance > optimal_dist * 1.5:
            warnings.append(f"Route is {actual_distance/optimal_dist:.1f}x longer than necessary. Potential metering scam.")
            is_fraud = True
            
        # 2. Fare Check (Simple heuristic: 20 INR per km)
        expected_fare = optimal_dist * 20
        # Allow 50% buffer
        max_fair_price = expected_fare * 1.5 
        
        if fare_quoted and fare_quoted > max_fair_price:
            warnings.append(f"Fare quoted ({fare_quoted}) is significantly higher than estimated ({int(expected_fare)}-{int(max_fair_price)}).")
            is_fraud = True
            
        risk_score = 80 if is_fraud else 10
        
        return {
            "is_fraudulent": is_fraud,
            "risk_score": risk_score,
            "warnings": warnings,
            "optimal_distance_km": round(optimal_dist, 2),
            "estimated_fair_price": round(expected_fare, 2)
        }

    def check_location_integrity(self, lat: float, lon: float) -> Dict:
        """
        Check if current location is a known scam hotspot.
        """
        for hotspot in self.scam_hotspots:
            dist = self._haversine_distance(lat, lon, hotspot['lat'], hotspot['lon'])
            if dist < hotspot['radius']:
                return {
                    "is_suspicious": True,
                    "type": hotspot['type'],
                    "advice": "Verify service providers in this area via the app.",
                    "distance_km": round(dist, 2)
                }
                
        return {"is_suspicious": False}

    def _haversine_distance(self, lat1, lon1, lat2, lon2):
        import math
        R = 6371
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        return R * c
