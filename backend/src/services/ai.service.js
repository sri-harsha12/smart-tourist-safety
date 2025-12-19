const axios = require('axios');
const logger = require('../utils/logger');

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:8000';

class AIService {
    /**
     * Detect anomalies in location data
     */
    async detectAnomaly(touristId, currentLocation, locationHistory, audioData = null) {
        try {
            const response = await axios.post(`${AI_ENGINE_URL}/detect/location-anomaly`, {
                touristId,
                currentLocation,
                locationHistory,
                audioData
            });
            return response.data;
        } catch (error) {
            logger.error('Error calling AI Engine (detectAnomaly):', error.message);
            // Fallback: assume no anomaly if AI is down
            return { is_anomaly: false, confidence: 0 };
        }
    }

    /**
     * Calculate comprehensive risk score
     */
    async calculateRiskScore(touristId, currentLocation, locationHistory, pastAlerts = [], plannedItinerary = []) {
        try {
            const response = await axios.post(`${AI_ENGINE_URL}/calculate/risk-score`, {
                touristId,
                currentLocation,
                locationHistory,
                pastAlerts,
                plannedItinerary
            });
            return response.data;
        } catch (error) {
            logger.error('Error calling AI Engine (calculateRiskScore):', error.message);
            return null;
        }
    }

    /**
     * Process safety check-in
     */
    async processCheckIn(touristId, location, message, audioData = null) {
        try {
            const response = await axios.post(`${AI_ENGINE_URL}/check-in`, {
                touristId,
                location,
                message,
                audioData
            });
            return response.data;
        } catch (error) {
            logger.error('Error calling AI Engine (processCheckIn):', error.message);
            return { status: 'failed', is_safe: true }; // Default to safe to avoid panic
        }
    }

    /**
     * Check geofence status
     */
    async checkGeofence(location, zones) {
        try {
            const response = await axios.post(`${AI_ENGINE_URL}/check-geofence`, {
                location,
                zones
            });
            return response.data;
        } catch (error) {
            logger.error('Error calling AI Engine (checkGeofence):', error.message);
            return { in_restricted_zone: false, alerts: [] };
        }
    }

    /**
     * Get safe route avoiding high-risk zones
     */
    async getSafeRoute(origin, destination, mode = 'walking') {
        try {
            const response = await axios.post(`${AI_ENGINE_URL}/navigate/safe-route`, {
                origin,
                destination,
                mode
            });
            return response.data;
        } catch (error) {
            logger.error('Error calling AI Engine (getSafeRoute):', error.message);
            return null;
        }
    }
}

module.exports = new AIService();
