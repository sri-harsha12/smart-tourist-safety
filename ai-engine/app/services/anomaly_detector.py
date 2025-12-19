import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict
import math

class AnomalyDetector:
    """
    Detects anomalies in tourist location patterns using rule-based and statistical methods
    """
    
    def __init__(self):
        # Thresholds
        self.SUDDEN_STOP_THRESHOLD = 0.001  # km (very small movement)
        self.INACTIVITY_THRESHOLD_MINUTES = 60  # 1 hour
        self.SPEED_ANOMALY_THRESHOLD = 150  # km/h (unrealistic for normal travel)
        self.ROUTE_DEVIATION_THRESHOLD = 5  # km from planned route
        
    def detect(self, current_location: Dict, location_history: List[Dict], tourist_id: str, audio_data: Dict = None) -> Dict:
        """
        Main anomaly detection function
        """
        anomalies = []
        risk_factors = []
        
        # Check for sudden stop
        sudden_stop = self._check_sudden_stop(current_location, location_history)
        if sudden_stop['detected']:
            anomalies.append('sudden_stop')
            risk_factors.append(sudden_stop['reason'])
        
        # Check for audio distress (Silent Mode)
        audio_distress = self._check_audio_distress(audio_data)
        if audio_distress['detected']:
            anomalies.append('audio_distress')
            risk_factors.append(audio_distress['reason'])

        # Check for prolonged inactivity
        inactivity = self._check_inactivity(location_history)
        if inactivity['detected']:
            anomalies.append('prolonged_inactivity')
            risk_factors.append(inactivity['reason'])
        
        # Check for unusual speed
        speed_anomaly = self._check_speed_anomaly(current_location, location_history)
        if speed_anomaly['detected']:
            anomalies.append('unusual_speed')
            risk_factors.append(speed_anomaly['reason'])
        
        # Check for erratic movement
        erratic = self._check_erratic_movement(location_history)
        if erratic['detected']:
            anomalies.append('erratic_movement')
            risk_factors.append(erratic['reason'])
        
        is_anomaly = len(anomalies) > 0
        confidence = self._calculate_confidence(anomalies, risk_factors)
        
        return {
            "is_anomaly": is_anomaly,
            "anomaly_types": anomalies,
            "confidence": confidence,
            "risk_factors": risk_factors,
            "sudden_stop": sudden_stop['detected'],
            "details": {
                "sudden_stop": sudden_stop,
                "inactivity": inactivity,
                "speed_anomaly": speed_anomaly,
                "erratic_movement": erratic,
                "audio_distress": audio_distress
            }
        }
    
    def _check_sudden_stop(self, current_location: Dict, location_history: List[Dict]) -> Dict:
        """
        Detect if tourist suddenly stopped moving
        """
        if len(location_history) < 3:
            return {"detected": False, "reason": None}
        
        # Get last 3 locations
        recent = location_history[-3:]
        
        # Calculate distances
        distances = []
        for i in range(len(recent) - 1):
            dist = self._haversine_distance(
                recent[i]['latitude'], recent[i]['longitude'],
                recent[i+1]['latitude'], recent[i+1]['longitude']
            )
            distances.append(dist)
        
        # Check if movement suddenly stopped
        avg_movement = np.mean(distances)
        current_dist = self._haversine_distance(
            recent[-1]['latitude'], recent[-1]['longitude'],
            current_location['latitude'], current_location['longitude']
        )
        
        if avg_movement > 0.5 and current_dist < self.SUDDEN_STOP_THRESHOLD:
            return {
                "detected": True,
                "reason": f"Tourist was moving (avg {avg_movement:.2f}km) but suddenly stopped",
                "previous_movement": avg_movement,
                "current_movement": current_dist
            }
        
        return {"detected": False, "reason": None}
    
    def _check_inactivity(self, location_history: List[Dict]) -> Dict:
        """
        Detect prolonged inactivity (no location updates)
        """
        if len(location_history) < 2:
            return {"detected": False, "reason": None}
        
        # Get time since last update
        last_update = datetime.fromisoformat(location_history[-1]['timestamp'].replace('Z', '+00:00'))
        time_diff = datetime.now() - last_update.replace(tzinfo=None)
        
        if time_diff > timedelta(minutes=self.INACTIVITY_THRESHOLD_MINUTES):
            return {
                "detected": True,
                "reason": f"No location update for {time_diff.total_seconds() / 60:.0f} minutes",
                "inactive_duration_minutes": time_diff.total_seconds() / 60
            }
        
        # Check if tourist hasn't moved significantly
        if len(location_history) >= 5:
            recent = location_history[-5:]
            max_distance = 0
            for i in range(len(recent) - 1):
                dist = self._haversine_distance(
                    recent[i]['latitude'], recent[i]['longitude'],
                    recent[i+1]['latitude'], recent[i+1]['longitude']
                )
                max_distance = max(max_distance, dist)
            
            if max_distance < 0.1:  # Less than 100m movement in last 5 updates
                return {
                    "detected": True,
                    "reason": f"Tourist hasn't moved significantly (max {max_distance*1000:.0f}m in last 5 updates)",
                    "max_movement_meters": max_distance * 1000
                }
        
        return {"detected": False, "reason": None}
    
    def _check_speed_anomaly(self, current_location: Dict, location_history: List[Dict]) -> Dict:
        """
        Detect unrealistic speeds (possible GPS error or emergency)
        """
        if len(location_history) < 1:
            return {"detected": False, "reason": None}
        
        last_loc = location_history[-1]
        
        # Calculate speed
        distance = self._haversine_distance(
            last_loc['latitude'], last_loc['longitude'],
            current_location['latitude'], current_location['longitude']
        )
        
        time_diff = (
            datetime.fromisoformat(current_location['timestamp'].replace('Z', '+00:00')) -
            datetime.fromisoformat(last_loc['timestamp'].replace('Z', '+00:00'))
        ).total_seconds() / 3600  # hours
        
        if time_diff > 0:
            speed = distance / time_diff  # km/h
            
            if speed > self.SPEED_ANOMALY_THRESHOLD:
                return {
                    "detected": True,
                    "reason": f"Unrealistic speed detected: {speed:.0f} km/h",
                    "speed_kmh": speed,
                    "distance_km": distance
                }
        
        return {"detected": False, "reason": None}
    
    def _check_erratic_movement(self, location_history: List[Dict]) -> Dict:
        """
        Detect erratic/zigzag movement patterns
        """
        if len(location_history) < 5:
            return {"detected": False, "reason": None}
        
        recent = location_history[-5:]
        
        # Calculate direction changes
        direction_changes = 0
        prev_bearing = None
        
        for i in range(len(recent) - 1):
            bearing = self._calculate_bearing(
                recent[i]['latitude'], recent[i]['longitude'],
                recent[i+1]['latitude'], recent[i+1]['longitude']
            )
            
            if prev_bearing is not None:
                angle_diff = abs(bearing - prev_bearing)
                if angle_diff > 180:
                    angle_diff = 360 - angle_diff
                
                if angle_diff > 90:  # Sharp turn
                    direction_changes += 1
            
            prev_bearing = bearing
        
        if direction_changes >= 3:
            return {
                "detected": True,
                "reason": f"Erratic movement: {direction_changes} sharp direction changes",
                "direction_changes": direction_changes
            }
        
        return {"detected": False, "reason": None}
    
    def check_route_deviation(self, current_location: Dict, planned_itinerary: List[Dict], 
                             location_history: List[Dict]) -> Dict:
        """
        Check if tourist is deviating from planned route
        """
        if not planned_itinerary or len(planned_itinerary) == 0:
            return {
                "is_deviating": False,
                "reason": "No planned itinerary available"
            }
        
        # Find nearest planned location
        min_distance = float('inf')
        nearest_point = None
        
        for point in planned_itinerary:
            if 'latitude' in point and 'longitude' in point:
                dist = self._haversine_distance(
                    current_location['latitude'], current_location['longitude'],
                    point['latitude'], point['longitude']
                )
                if dist < min_distance:
                    min_distance = dist
                    nearest_point = point
        
        if min_distance > self.ROUTE_DEVIATION_THRESHOLD:
            return {
                "is_deviating": True,
                "reason": f"Tourist is {min_distance:.1f}km away from planned route",
                "distance_km": min_distance,
                "nearest_planned_point": nearest_point
            }
        
        return {
            "is_deviating": False,
            "distance_km": min_distance,
            "nearest_planned_point": nearest_point
        }
    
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
    
    def _calculate_bearing(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate bearing between two points in degrees
        """
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
        
        dlon = lon2 - lon1
        x = math.sin(dlon) * math.cos(lat2)
        y = math.cos(lat1) * math.sin(lat2) - math.sin(lat1) * math.cos(lat2) * math.cos(dlon)
        
        bearing = math.atan2(x, y)
        bearing = math.degrees(bearing)
        bearing = (bearing + 360) % 360
        
        return bearing
    
    def _check_audio_distress(self, audio_data: Dict) -> Dict:
        """
        Analyze audio features for distress signals (Placeholder for Deep Learning model)
        """
        if not audio_data:
            return {"detected": False, "reason": None}
            
        # Placeholder logic: Check for high decibel or specific keywords if pre-processed
        # In production, this would use a CNN/RNN model
        
        if audio_data.get('decibel_level', 0) > 90:
            return {
                "detected": True,
                "reason": "High decibel noise detected (potential scream/shout)"
            }
            
        if 'help' in audio_data.get('transcription', '').lower():
            return {
                "detected": True,
                "reason": "Distress keyword 'help' detected in audio"
            }
            
        return {"detected": False, "reason": None}

    def _calculate_confidence(self, anomalies: List[str], risk_factors: List[str]) -> float:
        """
        Calculate confidence score for anomaly detection
        """
        if len(anomalies) == 0:
            return 0.0
        
        # Base confidence
        confidence = 0.5
        
        # Increase confidence based on number of anomalies
        confidence += len(anomalies) * 0.15
        
        # Boost confidence for critical anomalies
        if 'audio_distress' in anomalies:
            confidence += 0.3
        if 'sudden_stop' in anomalies and 'prolonged_inactivity' in anomalies:
            confidence += 0.2
        
        # Cap at 0.99
        return min(confidence, 0.99)
