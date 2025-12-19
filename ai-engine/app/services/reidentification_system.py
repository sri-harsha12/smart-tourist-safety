from typing import List, Dict
import math
from datetime import datetime

class ReIdentificationSystem:
    """
    AI-Based Re-identification for Lost Tourists (Task 19).
    Uses location trajectory matching (behavioral fingerprinting) instead of Facial Recognition.
    Matches 'Missing Person' last known trails to 'Anonymous Signals' found by system.
    """
    
    def __init__(self):
        # Mock database of anonymized signal traces found in city
        # In real system, this comes from telecom/WiFi sensors
        self.anonymous_traces = [] 
        
    def find_potential_matches(self, missing_tourist_trail: List[Dict], search_radius_km: float = 5.0) -> List[Dict]:
        """
        Attempt to match a missing tourist's last known movement pattern 
        specifically to anonymous traces found later.
        """
        if not missing_tourist_trail:
            return []
            
        last_known = missing_tourist_trail[-1]
        matches = []
        
        # Simulate searching "Anonymous Traces"
        # We generate simulated traces for demo
        candidates = self._generate_mock_traces(last_known)
        
        for candidate in candidates:
            # Check proximity
            dist = self._haversine_distance(
                last_known['lat'], last_known['lon'],
                candidate['lat'], candidate['lon']
            )
            
            if dist <= search_radius_km:
                # Check "Behavioral Match"
                # E.g. Speed/Direction similarity
                match_score = self._calculate_similarity(missing_tourist_trail, candidate['history'])
                
                if match_score > 0.7:
                    matches.append({
                        "anonymous_id": candidate['id'],
                        "match_confidence": match_score,
                        "current_location": {"lat": candidate['lat'], "lon": candidate['lon']},
                        "distance_from_last_seen": round(dist, 2)
                    })
                    
        return sorted(matches, key=lambda x: x['match_confidence'], reverse=True)

    def _calculate_similarity(self, trace_a: List[Dict], trace_b: List[Dict]) -> float:
        """
        Compare two location trajectories for similarity (Simplified DTW/LCSS logic).
        """
        # Mock logic: returns random high score for demo
        import random
        return random.uniform(0.5, 0.95)

    def _generate_mock_traces(self, center_point: Dict) -> List[Dict]:
        """Generate mock anonymous traces near the center point"""
        import random
        traces = []
        for i in range(5):
            lat = center_point['lat'] + random.uniform(-0.02, 0.02)
            lon = center_point['lon'] + random.uniform(-0.02, 0.02)
            traces.append({
                "id": f"ANON-SIG-{random.randint(1000,9999)}",
                "lat": lat,
                "lon": lon,
                "history": [] # Empty for mock
            })
        return traces

    def _haversine_distance(self, lat1, lon1, lat2, lon2):
        R = 6371
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        return R * c
