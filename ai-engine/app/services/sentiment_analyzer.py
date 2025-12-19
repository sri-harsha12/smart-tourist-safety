from typing import Dict, List
import random
from datetime import datetime

class SentimentAnalyzer:
    """
    Analyzes crowd sentiment from social media and news sources.
    Simulates NLP processing on feed data.
    """
    
    def __init__(self):
        self.keywords_positive = ["festival", "celebration", "happy", "peaceful", "enjoying", "beautiful"]
        self.keywords_negative = ["protest", "riot", "fire", "accident", "fight", "tension", "police", "danger"]
        
        # Cache for simulated data to keep it consistent for short durations
        self.cache = {}

    def get_city_sentiment(self, city: str) -> Dict:
        """
        Get the current sentiment analysis for a specific city.
        """
        if city in self.cache and (datetime.now() - self.cache[city]["timestamp"]).seconds < 300:
            return self.cache[city]
            
        # Simulate Analysis
        sentiment_score = 0.0 # -1.0 to 1.0
        
        # Random simulation logic based on city name hash for consistency
        seed = sum(ord(c) for c in city) + datetime.now().hour
        random.seed(seed)
        
        sentiment_score = random.uniform(-0.5, 0.8) # Slight positive bias generally
        
        # Generate fake "sources"
        sources = []
        num_sources = random.randint(5, 20)
        
        for _ in range(num_sources):
            is_positive = random.random() > 0.3
            if is_positive:
                keyword = random.choice(self.keywords_positive)
                text = f"People are {keyword} in {city} today."
            else:
                keyword = random.choice(self.keywords_negative)
                text = f"Reports of {keyword} near {city} center."
            
            sources.append({
                "text": text,
                "platform": random.choice(["Twitter", "News", "Reddit"]),
                "timestamp": datetime.now().isoformat()
            })
            
            # Adjust score based on this "tweet"
            if is_positive:
                sentiment_score += 0.05
            else:
                sentiment_score -= 0.15

        sentiment_score = max(min(sentiment_score, 1.0), -1.0)
        
        # Determine Status
        if sentiment_score < -0.6:
            status = "High Unrest"
            alert_level = "Critical"
        elif sentiment_score < -0.2:
            status = "Tension Rising"
            alert_level = "High"
        elif sentiment_score < 0.2:
            status = "Neutral/Mixed"
            alert_level = "Medium"
        else:
            status = "Peaceful"
            alert_level = "Low"

        result = {
            "city": city,
            "sentiment_score": round(sentiment_score, 2),
            "status": status,
            "alert_level": alert_level,
            "trending_keywords": [s["text"].split()[2] for s in sources[:5]], # varied keywords
            "source_count": num_sources,
            "timestamp": datetime.now()
        }
        
        self.cache[city] = result
        return result

    def get_regional_alerts(self, lat: float, lng: float) -> List[Dict]:
        """
        Get sentiment-derived alerts for a geolocation.
        Maps lat/lng to nearest city (mock) and checks sentiment.
        """
        # Mock reverse geocoding
        # In real app, use Geopy or Google Maps API
        city = "Delhi" # Default mock
        if 18 < lat < 20: city = "Mumbai"
        elif 12 < lat < 14: city = "Bangalore"
        
        sentiment = self.get_city_sentiment(city)
        
        alerts = []
        if sentiment["alert_level"] in ["High", "Critical"]:
            alerts.append({
                "type": "Civil Unrest",
                "severity": sentiment["alert_level"],
                "message": f"High tension detected in {city}. Avoid large crowds.",
                "source": "Social Media Sentiment Analysis"
            })
            
        return alerts
