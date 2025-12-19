import requests
import json
import uuid

AI_URL = "http://localhost:8000"

def test_anomaly_detection():
    print("🧠 Testing AI Engine Anomaly Detection...")
    
    # 1. Normal Movement (Should be Safe)
    normal_payload = {
        "touristId": str(uuid.uuid4()),
        "currentLocation": {"latitude": 28.6139, "longitude": 77.2090, "timestamp": "2024-01-01T10:00:00"},
        "locationHistory": [
            {"latitude": 28.6138, "longitude": 77.2089, "timestamp": "2024-01-01T09:59:00"},
            {"latitude": 28.6137, "longitude": 77.2088, "timestamp": "2024-01-01T09:58:00"}
        ]
    }
    
    try:
        res = requests.post(f"{AI_URL}/detect/location-anomaly", json=normal_payload)
        print(f"Normal Test: Status {res.status_code}")
        print(f"Response: {json.dumps(res.json(), indent=2)}")
    except Exception as e:
        print(f"FAILED: {e}")

    print("\n--------------------------------\n")

    # 2. Abnormal Movement (Sudden Jump / High Speed)
    abnormal_payload = {
        "touristId": str(uuid.uuid4()),
        "currentLocation": {"latitude": 28.9139, "longitude": 77.5090, "timestamp": "2024-01-01T10:00:00"}, # Huge jump in 1 min
        "locationHistory": [
            {"latitude": 28.6139, "longitude": 77.2090, "timestamp": "2024-01-01T09:59:00"}
        ]
    }

    try:
        res = requests.post(f"{AI_URL}/detect/location-anomaly", json=abnormal_payload)
        print(f"Anomaly Test: Status {res.status_code}")
        print(f"Response: {json.dumps(res.json(), indent=2)}")
        
        data = res.json()
        if data.get("is_anomaly"):
            print("✅ SUCCESS! AI detected the anomaly.")
        else:
            print("❌ FAILURE! AI missed the anomaly.")
            
    except Exception as e:
        print(f"FAILED: {e}")

if __name__ == "__main__":
    test_anomaly_detection()
