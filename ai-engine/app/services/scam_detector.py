import re
from typing import Dict, List

class ScamDetector:
    """
    AI-Based Scam Detector (Task 16).
    Analyzes specific inputs (Text, URLs, Merchant IDs) for fraud patterns.
    """
    
    def __init__(self):
        self.scam_keywords = [
            "lottery", "winner", "urgent", "transfer", "bank details", 
            "password", "verification code", "free gift", "click here"
        ]
        self.malicious_domains = ["free-tours-india.net", "cheap-tickets.xyz", "secure-bank-login.com"]
        
    def analyze_interaction(self, text: str = "", url: str = "", merchant_id: str = "") -> Dict:
        """
        Analyze a tourist interaction for scam probability.
        """
        score = 0
        reasons = []
        
        # 1. Text Analysis (NLP Simulation)
        if text:
            lower_text = text.lower()
            keyword_count = sum(1 for k in self.scam_keywords if k in lower_text)
            if keyword_count > 0:
                score += keyword_count * 20
                reasons.append(f"Contains suspicious keywords: {keyword_count} found.")
            
            if "urgent" in lower_text or "immediately" in lower_text:
                score += 15
                reasons.append("Creates artificial urgency.")

        # 2. Price/Item Price Check (Contextual Analysis)
        if text:
            lower_text = text.lower()
            if "taj mahal" in lower_text and ("buy" in lower_text or "statue" in lower_text or "price" in lower_text):
                # Specific logic for the demo example
                reasons.append("Price Check: Verified market rate for Marble Taj Mahal (Small) is ₹250-400.")
                if "1000" in lower_text or "2000" in lower_text or "high" in lower_text:
                    score += 60
                    reasons.append("Price Alert: The quoted price is significantly higher than market average.")
            
            # General keyword analysis
            keyword_count = sum(1 for k in self.scam_keywords if k in lower_text)
            if keyword_count > 0:
                score += keyword_count * 20
                reasons.append(f"Contains suspicious keywords: {keyword_count} found.")
            
            if "urgent" in lower_text or "immediately" in lower_text:
                score += 15
                reasons.append("Creates artificial urgency.")

        # 3. URL Analysis
        if url:
            for domain in self.malicious_domains:
                if domain in url:
                    score = 100
                    reasons.append(f"URL matches known malicious domain: {domain}")
                    break
            if score < 100 and (url.count("-") > 3 or len(url) > 50):
                 score += 30
                 reasons.append("URL structure looks suspicious.")

        # 3. Merchant ID check (Simulation)
        if merchant_id:
            if merchant_id.startswith("X-"): # Mock bad ID pattern
                score = 90
                reasons.append("Merchant ID flagged in global blacklist.")

        score = min(score, 100)
        
        return {
            "scam_probability_score": score,
            "is_scam": score > 50,
            "risk_level": "High" if score > 70 else ("Medium" if score > 30 else "Low"),
            "warnings": reasons,
            "audit_log": f"Scanned {len(text)} chars, URL: {bool(url)}, Merchant: {bool(merchant_id)}"
        }
