import axios from 'axios';

// Connect directly to AI Engine (FastAPI) running on port 8000
const AI_URL = 'http://localhost:8000';

const aiApi = axios.create({
    baseURL: AI_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const aiService = {
    // Risk & Profiling
    getCrimeRisk: (lat, lng) => aiApi.get(`/crime/risk?lat=${lat}&lng=${lng}`),
    getCrimeHotspots: () => aiApi.get('/crime/hotspots'),
    getCitySentiment: (city) => aiApi.get(`/sentiment/city?city=${city}`),

    // Simulations
    simulateCrowd: (zoneCenter, numAgents = 100, panicFactor = 0.5) =>
        aiApi.post('/police/simulate-crowd', { zoneCenter, numAgents, panicFactor }),

    // Emergency
    classifyIncident: (description, locationRisk) =>
        aiApi.post('/emergency/classify', { description, locationRisk }),

    predictMissingRisk: (touristId, locationHistory) =>
        aiApi.post('/predict/missing-risk', { touristId, locationHistory }),

    reIDSearch: (missingTrail) =>
        aiApi.post('/emergency/reid-search', { missing_trail: missingTrail }),

    // Fraud
    verifyUserLegitimacy: (userProfile, usageHistory) =>
        aiApi.post('/security/verify-user', { userProfile, usageHistory }),

    relayToEmbassy: (touristProfile, incidentDetails) =>
        aiApi.post('/emergency/relay-embassy', { touristProfile, incidentDetails })
};

export default aiService;
