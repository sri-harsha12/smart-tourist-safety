from typing import List, Dict
import random
from datetime import datetime, timedelta
import math

class CrimeProfiler:
    def __init__(self):
        # Mock Crime Database
        # In a real system, this would load from a database or CSV
        self.crime_database = self._generate_mock_crimes()

    def _generate_mock_crimes(self) -> List[Dict]:
        """Generate realistic-looking mock crime data around key Indian tourist cities"""
        crimes = []
        crime_types = ["Theft", "Harassment", "Scam", "Assault", "Pickpocketing"]
        
        # Centers: Delhi, Mumbai, Agra, Jaipur, Bangalore
        centers = [
            {"lat": 28.6139, "lng": 77.2090, "city": "Delhi"},
            {"lat": 18.9220, "lng": 72.8347, "city": "Mumbai"},
            {"lat": 27.1751, "lng": 78.0421, "city": "Agra"}, # Taj Mahal
            {"lat": 26.9124, "lng": 75.7873, "city": "Jaipur"},
            {"lat": 12.9716, "lng": 77.5946, "city": "Bangalore"}
        ]

        for center in centers:
            # Generate 50 crimes around each center
            for _ in range(50):
                # Random offset 0.001 to 0.05 degrees (approx 100m to 5km)
                lat_offset = random.uniform(-0.05, 0.05)
                lng_offset = random.uniform(-0.05, 0.05)
                
                crimes.append({
                    "id": f"CRIME-{random.randint(1000, 9999)}",
                    "type": random.choice(crime_types),
                    "lat": center["lat"] + lat_offset,
                    "lng": center["lng"] + lng_offset,
                    "timestamp": (datetime.now() - timedelta(days=random.randint(0, 365))).isoformat(),
                    "severity": random.choice(["Low", "Medium", "High"]),
                    "description": "Reported incident in the vicinity."
                })
        return crimes

    def get_crime_risk(self, lat: float, lng: float, radius_km: float = 2.0) -> Dict:
        """
        Analyze crime risk for a specific location based on historical density.
        """
        nearby_crimes = []
        high_severity_count = 0
        
        for crime in self.crime_database:
            dist = self._haversine_distance(lat, lng, crime["lat"], crime["lng"])
            if dist <= radius_km:
                nearby_crimes.append(crime)
                if crime["severity"] == "High":
                    high_severity_count += 1
        
        count = len(nearby_crimes)
        
        # Determine Risk Level
        if count == 0:
            risk_level = "Low"
            score = 10
        elif count < 5:
            risk_level = "Low-Medium"
            score = 30
        elif count < 15:
            risk_level = "Medium"
            score = 50
        elif count < 30:
            risk_level = "High"
            score = 75
        else:
            risk_level = "Critical"
            score = 90
            
        # Adjust for severity
        if high_severity_count > 2:
            score += 10
            risk_level = "High (Severe Incidents)"

        score = min(score, 100)

        # Analyze Patterns
        common_types = {}
        for c in nearby_crimes:
            common_types[c["type"]] = common_types.get(c["type"], 0) + 1
        
        top_types = sorted(common_types.items(), key=lambda x: x[1], reverse=True)[:3]
        top_types_str = [t[0] for t in top_types]

        return {
            "risk_score": score,
            "risk_level": risk_level,
            "incident_count": count,
            "common_crime_types": top_types_str,
            "radius_km": radius_km,
            "analysis_timestamp": datetime.now().isoformat()
        }

    def get_city_hotspots(self) -> List[Dict]:
        """
        Return simplified hotspots for map visualization.
        For simplicity, we return the crimes themselves as heat points.
        """
        return [{
            "lat": c["lat"],
            "lng": c["lng"],
            "intensity": 1.0 if c["severity"] == "Low" else (2.0 if c["severity"] == "Medium" else 3.0),
            "type": c["type"]
        } for c in self.crime_database]

    def _haversine_distance(self, lat1, lon1, lat2, lon2):
        R = 6371  # Earth radius in km
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat / 2) * math.sin(dlat / 2) + \
            math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * \
            math.sin(dlon / 2) * math.sin(dlon / 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c
