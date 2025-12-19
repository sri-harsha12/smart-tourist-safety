/**
 * Safety Score Calculator Service
 * Backend version for calculating tourist safety scores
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
     */
    calculateScore(tourist) {
        const areaScore = this.getAreaScore(tourist.currentLocation);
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

    getAreaScore(location) {
        if (!location) return 100;
        // Simplified - would query risk zones from database
        return 85;
    }

    getBehaviorScore(locationHistory, plannedItinerary) {
        if (!locationHistory || locationHistory.length < 2) return 100;
        return 90;
    }

    getAlertScore(pastAlerts) {
        if (!pastAlerts || pastAlerts.length === 0) return 100;

        let score = 100;
        const now = new Date();

        for (const alert of pastAlerts) {
            const daysSince = (now - new Date(alert.created_at)) / (1000 * 60 * 60 * 24);

            if (daysSince <= 7) {
                if (alert.severity === 'CRITICAL') score -= 30;
                else if (alert.severity === 'HIGH') score -= 20;
                else if (alert.severity === 'MEDIUM') score -= 10;
            }
        }

        return Math.max(0, score);
    }

    getTimeScore() {
        const hour = new Date().getHours();
        if (hour >= 22 || hour < 6) return 50;
        if ((hour >= 6 && hour < 8) || (hour >= 20 && hour < 22)) return 70;
        return 100;
    }

    getScoreLevel(score) {
        if (score >= 80) return 'SAFE';
        if (score >= 60) return 'MODERATE';
        if (score >= 40) return 'CAUTION';
        return 'HIGH_RISK';
    }

    getRecommendations(score, factors) {
        const recommendations = [];

        if (factors.areaScore < 50) {
            recommendations.push('You are in a high-risk area. Stay alert and avoid isolated places.');
        }

        if (factors.timeScore < 70) {
            recommendations.push('It is late. Consider returning to your accommodation.');
        }

        if (score < 40) {
            recommendations.push('URGENT: Your safety score is critically low. Contact emergency services if needed.');
        }

        return recommendations;
    }
}

module.exports = SafetyScoreCalculator;
