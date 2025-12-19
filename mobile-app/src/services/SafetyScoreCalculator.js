/**
 * Safety Score Calculator
 * Calculates tourist safety score based on multiple factors
 */

class SafetyScoreCalculator {
    constructor() {
        this.weights = {
            area: 0.4,      // 40% weight
            behavior: 0.3,  // 30% weight
            alerts: 0.2,    // 20% weight
            time: 0.1       // 10% weight
        };
    }

    /**
     * Calculate overall safety score
     * @param {Object} tourist - Tourist data
     * @returns {Object} Safety score with breakdown
     */
    async calculateScore(tourist) {
        const areaScore = await this.getAreaScore(tourist.currentLocation);
        const behaviorScore = this.getBehaviorScore(
            tourist.locationHistory,
            tourist.plannedItinerary
        );
        const alertScore = this.getAlertScore(tourist.pastAlerts);
        const timeScore = this.getTimeScore();

        const totalScore = Math.round(
            areaScore * this.weights.area +
            behaviorScore * this.weights.behavior +
            alertScore * this.weights.alerts +
            timeScore * this.weights.time
        );

        return {
            score: totalScore,
            level: this.getScoreLevel(totalScore),
            factors: {
                area: Math.round(areaScore * this.weights.area),
                behavior: Math.round(behaviorScore * this.weights.behavior),
                alerts: Math.round(alertScore * this.weights.alerts),
                time: Math.round(timeScore * this.weights.time)
            },
            recommendations: this.getRecommendations(totalScore, {
                areaScore,
                behaviorScore,
                alertScore,
                timeScore
            })
        };
    }

    /**
     * Get area safety score based on location
     */
    async getAreaScore(location) {
        // Updated: Fetch live risk score from AI Engine
        try {
            const response = await fetch(`http://localhost:8000/risk/dynamic?lat=${location.latitude}&lng=${location.longitude}`);
            if (response.ok) {
                const data = await response.json();
                // Normalize 0-100 risk to 100-0 safety
                return Math.max(0, 100 - data.total_risk_score);
            }
        } catch (e) {
            console.error("AI Engine Unreachable", e);
        }

        // Fallback
        const areaSensitivity = this.getAreaSensitivity(location);
        return (1 - areaSensitivity) * 100;
    }

    /**
     * Get area sensitivity (0 = safe, 1 = dangerous)
     */
    getAreaSensitivity(location) {
        // Mock implementation - would query database
        // Check if location is in known risk zones
        const riskZones = [
            { lat: 27.1751, lng: 78.0421, radius: 5000, risk: 0.7 }, // High risk zone
            { lat: 28.6139, lng: 77.2090, radius: 10000, risk: 0.3 }  // Medium risk zone
        ];

        for (const zone of riskZones) {
            const distance = this.calculateDistance(
                location.latitude,
                location.longitude,
                zone.lat,
                zone.lng
            );

            if (distance <= zone.radius) {
                return zone.risk;
            }
        }

        return 0.1; // Default low risk
    }

    /**
     * Analyze travel behavior
     */
    getBehaviorScore(locationHistory, plannedItinerary) {
        if (!locationHistory || locationHistory.length < 2) {
            return 100; // No data, assume safe
        }

        let score = 100;

        // Check deviation from planned route
        const deviation = this.calculateRouteDeviation(
            locationHistory,
            plannedItinerary
        );
        if (deviation > 5) score -= 30; // 5km threshold

        // Check for suspicious patterns
        const suspiciousPattern = this.detectSuspiciousPattern(locationHistory);
        if (suspiciousPattern) score -= 40;

        // Check speed of movement
        const abnormalSpeed = this.detectAbnormalSpeed(locationHistory);
        if (abnormalSpeed) score -= 30;

        return Math.max(0, score);
    }

    /**
     * Calculate deviation from planned route
     */
    calculateRouteDeviation(history, itinerary) {
        if (!itinerary || itinerary.length === 0) return 0;

        const currentLocation = history[history.length - 1];
        let minDistance = Infinity;

        // Find closest planned location
        for (const item of itinerary) {
            if (item.coordinates) {
                const distance = this.calculateDistance(
                    currentLocation.latitude,
                    currentLocation.longitude,
                    item.coordinates.latitude,
                    item.coordinates.longitude
                );
                minDistance = Math.min(minDistance, distance);
            }
        }

        return minDistance / 1000; // Convert to km
    }

    /**
     * Detect suspicious movement patterns
     */
    detectSuspiciousPattern(history) {
        if (history.length < 5) return false;

        // Check for repeated visits to same location
        const locationCounts = {};
        for (const loc of history) {
            const key = `${loc.latitude.toFixed(3)},${loc.longitude.toFixed(3)}`;
            locationCounts[key] = (locationCounts[key] || 0) + 1;
        }

        // If visited same location more than 5 times
        const maxVisits = Math.max(...Object.values(locationCounts));
        if (maxVisits > 5) return true;

        // Check for erratic movement (zigzag pattern)
        let directionChanges = 0;
        for (let i = 2; i < history.length; i++) {
            const bearing1 = this.calculateBearing(
                history[i - 2].latitude,
                history[i - 2].longitude,
                history[i - 1].latitude,
                history[i - 1].longitude
            );
            const bearing2 = this.calculateBearing(
                history[i - 1].latitude,
                history[i - 1].longitude,
                history[i].latitude,
                history[i].longitude
            );

            const change = Math.abs(bearing2 - bearing1);
            if (change > 90) directionChanges++;
        }

        // If more than 50% direction changes > 90 degrees
        if (directionChanges / (history.length - 2) > 0.5) return true;

        return false;
    }

    /**
     * Detect abnormal speed
     */
    detectAbnormalSpeed(history) {
        if (history.length < 2) return false;

        for (let i = 1; i < history.length; i++) {
            const prev = history[i - 1];
            const curr = history[i];

            const distance = this.calculateDistance(
                prev.latitude,
                prev.longitude,
                curr.latitude,
                curr.longitude
            );

            const timeDiff = (new Date(curr.timestamp) - new Date(prev.timestamp)) / 1000; // seconds
            const speed = distance / timeDiff; // m/s

            // Speed > 50 m/s (180 km/h) is abnormal for tourist
            if (speed > 50) return true;
        }

        return false;
    }

    /**
     * Calculate alert history score
     */
    getAlertScore(pastAlerts) {
        if (!pastAlerts || pastAlerts.length === 0) return 100;

        // Recent alerts have more weight
        const now = new Date();
        let score = 100;

        for (const alert of pastAlerts) {
            const daysSince = (now - new Date(alert.timestamp)) / (1000 * 60 * 60 * 24);

            // Alerts in last 7 days
            if (daysSince <= 7) {
                if (alert.severity === 'CRITICAL') score -= 30;
                else if (alert.severity === 'HIGH') score -= 20;
                else if (alert.severity === 'MEDIUM') score -= 10;
            }
            // Alerts in last 30 days
            else if (daysSince <= 30) {
                if (alert.severity === 'CRITICAL') score -= 15;
                else if (alert.severity === 'HIGH') score -= 10;
                else if (alert.severity === 'MEDIUM') score -= 5;
            }
        }

        return Math.max(0, score);
    }

    /**
     * Get time-based risk score
     */
    getTimeScore() {
        const hour = new Date().getHours();

        // Night time (10 PM - 6 AM) is higher risk
        if (hour >= 22 || hour < 6) return 50;

        // Early morning/late evening (6-8 AM, 8-10 PM)
        if ((hour >= 6 && hour < 8) || (hour >= 20 && hour < 22)) return 70;

        // Day time (8 AM - 8 PM)
        return 100;
    }

    /**
     * Get safety level from score
     */
    getScoreLevel(score) {
        if (score >= 80) return 'SAFE';
        if (score >= 60) return 'MODERATE';
        if (score >= 40) return 'CAUTION';
        return 'HIGH_RISK';
    }

    /**
     * Get safety recommendations
     */
    getRecommendations(score, factors) {
        const recommendations = [];

        if (factors.areaScore < 50) {
            recommendations.push('You are in a high-risk area. Stay alert and avoid isolated places.');
        }

        if (factors.behaviorScore < 50) {
            recommendations.push('Your movement pattern seems unusual. Ensure you are following your planned itinerary.');
        }

        if (factors.alertScore < 50) {
            recommendations.push('You have recent alerts. Please be extra cautious.');
        }

        if (factors.timeScore < 70) {
            recommendations.push('It is late. Consider returning to your accommodation.');
        }

        if (score < 40) {
            recommendations.push('URGENT: Your safety score is critically low. Contact emergency services if needed.');
        }

        return recommendations;
    }

    /**
     * Calculate distance between two coordinates (Haversine formula)
     */
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371000; // Earth radius in meters
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    /**
     * Calculate bearing between two coordinates
     */
    calculateBearing(lat1, lon1, lat2, lon2) {
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;

        const y = Math.sin(Δλ) * Math.cos(φ2);
        const x = Math.cos(φ1) * Math.sin(φ2) -
            Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
        const θ = Math.atan2(y, x);

        return (θ * 180 / Math.PI + 360) % 360;
    }
}

export default SafetyScoreCalculator;
