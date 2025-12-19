import numpy as np
from datetime import datetime
from typing import List, Dict
import math

class RiskScorer:
    """
    Calculate comprehensive risk scores for tourists based on multiple factors
    """
    
    def __init__(self):
        # Risk zone definitions (example coordinates for India)
        self.HIGH_RISK_ZONES = [
            {"name": "Border Area", "lat": 34.0, "lon": 74.0, "radius_km": 50},
            {"name": "Dense Forest", "lat": 26.5, "lon": 92.5, "radius_km": 30},
        ]
        
    def calculate(self, current_location: Dict, location_history: List[Dict],
                 past_alerts: List[Dict], planned_itinerary: List[Dict], tourist_id: str) -> Dict:
        """
        Calculate comprehensive risk score (0-100)
        """
        scores = {
            "location_risk": self._calculate_location_risk(current_location),
            "behavior_risk": self._calculate_behavior_risk(location_history),
            "alert_history_risk": self._calculate_alert_risk(past_alerts),
            "time_risk": self._calculate_time_risk(current_location),
            "isolation_risk": self._calculate_isolation_risk(current_location, location_history),
            "environment_risk": self._calculate_environment_risk(current_location)
        }
        
        # Weighted average
        weights = {
            "location_risk": 0.25,
            "behavior_risk": 0.20,
            "alert_history_risk": 0.15,
            "time_risk": 0.15,
            "isolation_risk": 0.10,
            "environment_risk": 0.15
        }
        
        total_score = sum(scores[key] * weights[key] for key in scores)
        
        # Determine risk level
        level = self._get_risk_level(total_score)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(scores, level)
        
        return {
            "score": int(total_score),
            "level": level,
            "factors": scores,
            "recommendations": recommendations,
            "timestamp": datetime.now().isoformat()
        }
    
    def _calculate_location_risk(self, current_location: Dict) -> float:
        """
        Risk based on current location (proximity to high-risk zones)
        """
        lat = current_location['latitude']
        lon = current_location['longitude']
        
        min_distance = float('inf')
        
        for zone in self.HIGH_RISK_ZONES:
            distance = self._haversine_distance(lat, lon, zone['lat'], zone['lon'])
            if distance < zone['radius_km']:
                # Inside high-risk zone
                return 80.0
            min_distance = min(min_distance, distance)
        
        # Risk decreases with distance from high-risk zones
        if min_distance < 50:
            return 60.0
        elif min_distance < 100:
            return 40.0
        elif min_distance < 200:
            return 20.0
        else:
            return 10.0
    
    def _calculate_behavior_risk(self, location_history: List[Dict]) -> float:
        """
        Risk based on movement patterns
        """
        if len(location_history) < 3:
            return 30.0  # Insufficient data
        
        risk = 0.0
        
        # Check for erratic movement
        recent = location_history[-10:] if len(location_history) >= 10 else location_history
        
        speeds = []
        for i in range(len(recent) - 1):
            distance = self._haversine_distance(
                recent[i]['latitude'], recent[i]['longitude'],
                recent[i+1]['latitude'], recent[i+1]['longitude']
            )
            
            time_diff = (
                datetime.fromisoformat(recent[i+1]['timestamp'].replace('Z', '+00:00')) -
                datetime.fromisoformat(recent[i]['timestamp'].replace('Z', '+00:00'))
            ).total_seconds() / 3600
            
            if time_diff > 0:
                speed = distance / time_diff
                speeds.append(speed)
        
        if speeds:
            avg_speed = np.mean(speeds)
            speed_variance = np.var(speeds)
            
            # High variance = erratic behavior
            if speed_variance > 100:
                risk += 30.0
            elif speed_variance > 50:
                risk += 15.0
            
            # Very slow movement
            if avg_speed < 1:
                risk += 20.0
        
        return min(risk, 100.0)
    
    def _calculate_alert_risk(self, past_alerts: List[Dict]) -> float:
        """
        Risk based on past alert history
        """
        if not past_alerts or len(past_alerts) == 0:
            return 0.0
        
        # Count alerts in last 24 hours
        recent_alerts = 0
        critical_alerts = 0
        
        for alert in past_alerts:
            if alert.get('severity') == 'CRITICAL':
                critical_alerts += 1
            recent_alerts += 1
        
        risk = recent_alerts * 15 + critical_alerts * 25
        
        return min(risk, 100.0)
    
    def _calculate_time_risk(self, current_location: Dict) -> float:
        """
        Risk based on time of day
        """
        current_hour = datetime.now().hour
        
        # Higher risk during night hours
        if 22 <= current_hour or current_hour <= 5:
            return 60.0
        elif 20 <= current_hour <= 22 or 5 <= current_hour <= 7:
            return 30.0
        else:
            return 10.0
    
    def _calculate_isolation_risk(self, current_location: Dict, location_history: List[Dict]) -> float:
        """
        Risk based on isolation (distance from populated areas)
        """
        # Simplified: check if location is changing frequently
        # In real implementation, would check proximity to cities/towns
        
        if len(location_history) < 5:
            return 20.0
        
        recent = location_history[-5:]
        total_distance = 0
        
        for i in range(len(recent) - 1):
            dist = self._haversine_distance(
                recent[i]['latitude'], recent[i]['longitude'],
                recent[i+1]['latitude'], recent[i+1]['longitude']
            )
            total_distance += dist
        
        # If tourist hasn't moved much, might be in isolated area
        if total_distance < 1:  # Less than 1km in last 5 updates
            return 40.0
        
        return 15.0
    
    def _calculate_environment_risk(self, current_location: Dict) -> float:
        """
        Risk based on environment factors (weather, terrain - simulated)
        """
        # In real app, call Weather API or GIS data
        # For now, simulate based on location hash
        lat = current_location.get('latitude', 0)
        lon = current_location.get('longitude', 0)
        
        # Simulate bad weather or dangerous terrain
        val = (lat + lon) * 100
        if int(val) % 10 == 0:
            return 70.0 # High risk environment (e.g. Storm)
        elif int(val) % 5 == 0:
            return 40.0 # Medium risk
            
        return 10.0

    def _get_risk_level(self, score: float) -> str:
        """
        Convert numerical score to risk level
        """
        if score >= 80:
            return "CRITICAL"
        elif score >= 60:
            return "HIGH"
        elif score >= 40:
            return "MEDIUM"
        elif score >= 20:
            return "LOW"
        else:
            return "SAFE"
    
    def _generate_recommendations(self, scores: Dict, level: str) -> List[str]:
        """
        Generate safety recommendations based on risk factors
        """
        recommendations = []
        
        if scores['location_risk'] > 50:
            recommendations.append("You are near a high-risk area. Consider moving to a safer location.")
        
        if scores['time_risk'] > 40:
            recommendations.append("It's late at night. Avoid traveling alone and stay in well-lit areas.")
        
        if scores['behavior_risk'] > 50:
            recommendations.append("Your movement pattern seems unusual. Contact emergency services if you need help.")
        
        if scores['alert_history_risk'] > 30:
            recommendations.append("You have recent alerts. Please stay vigilant and keep emergency contacts informed.")
        
        if scores['isolation_risk'] > 30:
            recommendations.append("You appear to be in an isolated area. Share your location with trusted contacts.")
            
        if scores.get('environment_risk', 0) > 40:
            recommendations.append("Environmental conditions (weather/terrain) may be unsafe. Proceed with caution.")
        
        if level == "CRITICAL":
            recommendations.append("⚠️ CRITICAL RISK: Contact local authorities immediately if you feel unsafe.")
        
        if not recommendations:
            recommendations.append("You are in a safe area. Continue to stay aware of your surroundings.")
        
        return recommendations
    
    def _haversine_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate distance between two points in kilometers
        """
        R = 6371  # Earth's radius in km
        
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.asin(math.sqrt(a))
        
        return R * c
