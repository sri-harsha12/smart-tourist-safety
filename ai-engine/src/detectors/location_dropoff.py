"""
AI-Based Anomaly Detection System
Location Dropoff Detector using Isolation Forest
"""

import numpy as np
from sklearn.ensemble import IsolationForest
from datetime import datetime, timedelta
import joblib
import os


class LocationDropoffDetector:
    def __init__(self, model_path='models/location_dropoff_model.pkl'):
        self.model = IsolationForest(
            contamination=0.1,
            random_state=42,
            n_estimators=100
        )
        self.location_buffer = []
        self.trained = False
        self.model_path = model_path
        
        # Load existing model if available
        if os.path.exists(model_path):
            self.load_model()
    
    def haversine_distance(self, lat1, lon1, lat2, lon2):
        """Calculate distance between two points using Haversine formula"""
        R = 6371000  # Earth radius in meters
        
        phi1 = np.radians(lat1)
        phi2 = np.radians(lat2)
        delta_phi = np.radians(lat2 - lat1)
        delta_lambda = np.radians(lon2 - lon1)
        
        a = (np.sin(delta_phi/2)**2 + 
             np.cos(phi1) * np.cos(phi2) * np.sin(delta_lambda/2)**2)
        c = 2 * np.arctan2(np.sqrt(a), np.sqrt(1-a))
        
        return R * c
    
    def add_location(self, location):
        """Add location to buffer"""
        self.location_buffer.append({
            'latitude': location['latitude'],
            'longitude': location['longitude'],
            'timestamp': datetime.fromisoformat(location['timestamp']) 
                        if isinstance(location['timestamp'], str) 
                        else location['timestamp'],
            'accuracy': location.get('accuracy', 10.0),
            'speed': location.get('speed', 0.0)
        })
        
        # Keep only last 100 locations
        if len(self.location_buffer) > 100:
            self.location_buffer.pop(0)
    
    def extract_features(self, locations):
        """Extract features for anomaly detection"""
        if len(locations) < 2:
            return np.array([])
        
        features = []
        
        for i in range(1, len(locations)):
            prev = locations[i-1]
            curr = locations[i]
            
            # Calculate time difference in seconds
            time_diff = (curr['timestamp'] - prev['timestamp']).total_seconds()
            
            # Calculate distance in meters
            distance = self.haversine_distance(
                prev['latitude'], prev['longitude'],
                curr['latitude'], curr['longitude']
            )
            
            # Calculate speed (m/s)
            speed = distance / time_diff if time_diff > 0 else 0
            
            # Calculate acceleration
            if i > 1 and len(features) > 0:
                prev_speed = features[-1][2]
                acceleration = (speed - prev_speed) / time_diff if time_diff > 0 else 0
            else:
                acceleration = 0
            
            # Direction change (bearing)
            if i > 1:
                prev_bearing = np.arctan2(
                    curr['longitude'] - prev['longitude'],
                    curr['latitude'] - prev['latitude']
                )
                curr_bearing = np.arctan2(
                    locations[i]['longitude'] - curr['longitude'],
                    locations[i]['latitude'] - curr['latitude']
                ) if i < len(locations) - 1 else prev_bearing
                direction_change = abs(curr_bearing - prev_bearing)
            else:
                direction_change = 0
            
            features.append([
                distance,                    # Distance traveled
                time_diff,                   # Time elapsed
                speed,                       # Current speed
                acceleration,                # Acceleration
                curr['accuracy'],            # GPS accuracy
                direction_change,            # Direction change
                curr.get('speed', speed)     # Reported speed
            ])
        
        return np.array(features)
    
    def train(self, historical_locations=None):
        """Train the model on historical data"""
        if historical_locations:
            self.location_buffer = historical_locations
        
        if len(self.location_buffer) < 10:
            return False
        
        features = self.extract_features(self.location_buffer)
        if len(features) == 0:
            return False
        
        self.model.fit(features)
        self.trained = True
        self.save_model()
        return True
    
    def detect_anomaly(self, new_location):
        """Detect if new location is anomalous"""
        if not self.trained:
            # Auto-train if we have enough data
            if len(self.location_buffer) >= 10:
                self.train()
            else:
                self.add_location(new_location)
                return {
                    'is_anomaly': False,
                    'score': 0,
                    'reason': 'Insufficient data for training',
                    'sudden_stop': False,
                    'signal_loss': False
                }
        
        self.add_location(new_location)
        
        # Get recent locations
        recent = self.location_buffer[-10:]
        features = self.extract_features(recent)
        
        if len(features) == 0:
            return {
                'is_anomaly': False,
                'score': 0,
                'reason': 'Insufficient features'
            }
        
        # Predict anomaly
        prediction = self.model.predict(features[-1:])
        anomaly_score = self.model.score_samples(features[-1:])
        
        is_anomaly = prediction[0] == -1
        
        # Additional checks
        sudden_stop = self.check_sudden_stop(recent)
        signal_loss = self.check_signal_loss(recent)
        unusual_speed = self.check_unusual_speed(recent)
        
        return {
            'is_anomaly': is_anomaly or sudden_stop or signal_loss or unusual_speed,
            'score': float(anomaly_score[0]),
            'sudden_stop': sudden_stop,
            'signal_loss': signal_loss,
            'unusual_speed': unusual_speed,
            'location': new_location,
            'confidence': abs(float(anomaly_score[0]))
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
        
        if len(speeds) < 2:
            return False
        
        avg_speed = np.mean(speeds[:-1])
        current_speed = speeds[-1]
        
        # If average speed > 2 m/s (walking) and current speed < 0.1 m/s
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
        time_since_update = (current_time - last_update).total_seconds()
        if time_since_update > 600:  # 10 minutes
            return True
        
        # Check for sudden jump in accuracy (signal degradation)
        if len(locations) >= 3:
            recent_accuracy = [loc['accuracy'] for loc in locations[-3:]]
            if recent_accuracy[-1] > 50 and np.mean(recent_accuracy[:-1]) < 20:
                return True
        
        return False
    
    def check_unusual_speed(self, locations):
        """Check for unusually high speed (possible data error or emergency)"""
        if len(locations) < 2:
            return False
        
        last_two = locations[-2:]
        time_diff = (last_two[1]['timestamp'] - 
                    last_two[0]['timestamp']).total_seconds()
        distance = self.haversine_distance(
            last_two[0]['latitude'],
            last_two[0]['longitude'],
            last_two[1]['latitude'],
            last_two[1]['longitude']
        )
        
        speed = distance / time_diff if time_diff > 0 else 0
        
        # Speed > 50 m/s (180 km/h) is unusual for tourist movement
        if speed > 50:
            return True
        
        return False
    
    def save_model(self):
        """Save trained model to disk"""
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        joblib.dump(self.model, self.model_path)
    
    def load_model(self):
        """Load trained model from disk"""
        try:
            self.model = joblib.load(self.model_path)
            self.trained = True
            return True
        except Exception as e:
            print(f"Error loading model: {e}")
            return False


if __name__ == "__main__":
    # Example usage
    detector = LocationDropoffDetector()
    
    # Simulate location data
    test_locations = [
        {
            'latitude': 27.1751,
            'longitude': 78.0421,
            'timestamp': datetime.now() - timedelta(minutes=10),
            'accuracy': 10.0
        },
        {
            'latitude': 27.1755,
            'longitude': 78.0425,
            'timestamp': datetime.now() - timedelta(minutes=9),
            'accuracy': 12.0
        },
        {
            'latitude': 27.1760,
            'longitude': 78.0430,
            'timestamp': datetime.now() - timedelta(minutes=8),
            'accuracy': 8.0
        }
    ]
    
    # Train on normal data
    detector.train(test_locations)
    
    # Test with new location
    new_location = {
        'latitude': 27.1765,
        'longitude': 78.0435,
        'timestamp': datetime.now(),
        'accuracy': 15.0
    }
    
    result = detector.detect_anomaly(new_location)
    print("Anomaly Detection Result:", result)
