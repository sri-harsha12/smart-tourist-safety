from typing import List, Dict
import random
from datetime import datetime

class DarkWebMonitor:
    """
    Simulated Dark Web Monitor for Kidnapping & Trafficking Signals.
    Scans for suspicious posts/signals relative to tourist locations.
    """
    
    def __init__(self):
        # Simulated "Dark Web" Keywords
        self.threat_keywords = [
            "foreign tourist", "wealthy target", "kidnap", "ransom",
            "trafficking", "fake guide", "isolated route", "easy target"
        ]
        
        self.threat_cache = {}

    def scan_threats(self, lat: float, lng: float, radius_km: float = 50.0) -> List[Dict]:
        """
        Scan for threats relevant to a specific region.
        Returns a list of potential threats.
        """
        # Determine region roughly
        # For simulation, we map coordinates to region names
        region = "Unknown"
        if 28 < lat < 29 and 76 < lng < 78: region = "Delhi NCR"
        elif 18 < lat < 20 and 72 < lng < 74: region = "Mumbai Region"
        elif 26 < lat < 28 and 77 < lng < 79: region = "Agra/Mathura"
        
        # Consistent random seed based on region + date
        if region == "Unknown":
            return []
            
        seed = sum(ord(c) for c in region) + datetime.now().day
        random.seed(seed)
        
        threats = []
        if random.random() > 0.7: # 30% chance of threat in scanning
            threat_type = random.choice(["Trafficking Chatter", "Kidnapping Risk", "Scam Operation"])
            severity = random.choice(["Medium", "High"])
            
            threats.append({
                "type": threat_type,
                "severity": severity,
                "region": region,
                "description": f"Intercepted chatter regarding '{random.choice(self.threat_keywords)}' in {region}.",
                "timestamp": datetime.now().isoformat(),
                "confidence": round(random.uniform(0.6, 0.9), 2),
                "source": "DarkNet Node 4xc9"
            })
            
        return threats

    def check_specific_tourist(self, tourist_id: str, profile_data: Dict) -> Dict:
        """
        Check if a specific tourist is being targeted (Simulated).
        """
        # Checks if tourist details appear in leaked databases/chatter
        is_targeted = False
        threat_detail = None
        
        # Simulation: Deterministic based on specific ID for demo purposes
        if tourist_id.endswith("999"): # Demo ID for threat
            is_targeted = True
            threat_detail = {
                "level": "CRITICAL",
                "message": "Identity detected in target list on marketplace.",
                "action": "Immediate Police Protection Recommended"
            }
            
        return {
            "is_targeted": is_targeted,
            "threat_detail": threat_detail,
            "scan_timestamp": datetime.now().isoformat()
        }
