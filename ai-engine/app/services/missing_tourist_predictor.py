import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict
from app.services.route_optimizer import RouteOptimizer
from app.services.risk_scorer import RiskScorer

class MissingTouristPredictor:
    """
    Predicts if a tourist is likely to go missing based on behavior patterns.
    High "Missing Probability" triggers pre-emptive checks.
    """
    
    def __init__(self, route_optimizer: RouteOptimizer, risk_scorer: RiskScorer):
        self.route_optimizer = route_optimizer
        self.risk_scorer = risk_scorer
        
        # Thresholds
        self.MISSING_SCORE_THRESHOLD = 75.0
        self.ISOLATION_TIME_THRESHOLD_HOURS = 2.0
    
    def predict_missing_risk(self, tourist_id: str, location_history: List[Dict], 
                            battery_level: float = 100.0, signal_strength: float = 1.0) -> Dict:
        """
        Analyze tourist behavior to predict probability of going missing.
        """
        if not location_history or len(location_history) < 2:
            return {"risk_score": 0.0, "risk_level": "Low"}
            
        score = 0.0
        factors = []
        
        # 1. Connectivity Loss Prediction
        if signal_strength < 0.2:
            score += 30
            factors.append("Critically low signal in current area")
            
        if battery_level < 15.0:
            score += 25
            factors.append("Low battery levels detected")
            
        # 2. Deviation from Safe Zones
        latest = location_history[-1]
        risk_score = self.risk_scorer._calculate_location_risk(latest)
        if risk_score > 60:
            score += 20
            factors.append("Tourist entered high-risk zone")
            
        # 3. Off-Route Analysis
        # Simplification: Check if "lost" logic (erratic + no progress) detected
        
        # 4. Check for sudden silence (similar to inactivity but predictive)
        # E.g. Speed was high then suddenly 0 in a remote area
        recent_speed = self._calculate_recent_speed(location_history)
        isolation_risk = self.risk_scorer._calculate_isolation_risk(latest, location_history)
        
        if isolation_risk > 30 and battery_level < 20:
             score += 40
             factors.append("High Isolation + Low Battery = Critical Missing Risk")

        score = min(score, 100.0)
        
        # Risk Level
        if score > 80: level = "CRITICAL"
        elif score > 50: level = "HIGH"
        elif score > 20: level = "MEDIUM"
        else: level = "LOW"
        
        return {
            "tourist_id": tourist_id,
            "missing_probability_score": score,
            "risk_level": level,
            "contributing_factors": factors,
            "action_required": level in ["CRITICAL", "HIGH"],
            "automated_check_in_trigger": level == "CRITICAL",
            "timestamp": datetime.now().isoformat()
        }

    def _calculate_recent_speed(self, history: List[Dict]) -> float:
        if len(history) < 2: return 0.0
        p1 = history[-2]
        p2 = history[-1]
        dist = self.risk_scorer._haversine_distance(
            p1['latitude'], p1['longitude'], p2['latitude'], p2['longitude']
        )
        return dist # simplified speed metric (dist per update)
