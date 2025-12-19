from typing import Dict, List, Tuple
from datetime import datetime

class IncidentClassifier:
    """
    AI-Based Incident Priority Classifier (Task 21).
    Classifies emergency alerts (SOS) into Critical, High, or Medium priority
    to optmize police response dispatch.
    """
    
    def __init__(self):
        # Weighted Keywords
        self.critical_keywords = [
            "attack", "gun", "knife", "kidnap", "rape", "blood", "fire", 
            "trapped", "dying", "heart attack", "unconscious"
        ]
        self.high_keywords = [
            "robbery", "theft", "follow", "stalk", "scared", "harass", 
            "accident", "hurt", "lost"
        ]
        self.medium_keywords = [
            "suspicious", "wallet", "scam", "argument", "drunk"
        ]
        
    def classify_incident(self, description: str, location_context: Dict, time_context: datetime) -> Dict:
        """
        Classifies an incident based on description (NLP), location risk, and time.
        """
        score = 0
        factors = []
        
        # 1. NLP Keyword Analysis
        desc_lower = description.lower()
        if any(k in desc_lower for k in self.critical_keywords):
            score += 80
            factors.append("Critical Intent Detected")
        elif any(k in desc_lower for k in self.high_keywords):
            score += 50
            factors.append("High Priority Keyword")
        elif any(k in desc_lower for k in self.medium_keywords):
            score += 20
            factors.append("Medium Priority Keyword")
            
        # 2. Location Context High-Risk Score
        loc_risk = location_context.get("risk_score", 0)
        if loc_risk > 70:
            score += 30
            factors.append("High Risk Zone")
        elif loc_risk > 40:
             score += 15
             
        # 3. Time Context (Night is riskier)
        hour = time_context.hour
        if 23 <= hour or hour <= 4:
            score += 20
            factors.append("Late Night Incident")
            
        # Determine Priority
        if score >= 80:
            classification = "CRITICAL"
        elif score >= 50:
            classification = "HIGH"
        else:
            classification = "MEDIUM"
            
        return {
            "priority": classification,
            "urgency_score": min(score, 100),
            "factors": factors,
            "recommended_response": self._get_response_plan(classification),
            "timestamp": datetime.now().isoformat()
        }

    def _get_response_plan(self, priority: str) -> str:
        if priority == "CRITICAL":
            return "Dispatch SWAT/Nearest Patrol Immediately. Notify Ambualance."
        elif priority == "HIGH":
            return "Dispatch Nearest Patrol. Monitor CCTV."
        return "Log Incident. Route to Local Station for follow-up."
