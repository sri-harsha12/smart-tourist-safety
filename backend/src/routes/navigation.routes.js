const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const aiService = require('../services/ai.service');

/**
 * @route   POST /api/navigation/safe-route
 * @desc    Calculate safe route avoiding high-risk zones
 * @access  Public (for tourist use)
 */
router.post('/safe-route', async (req, res) => {
    try {
        const { origin, destination, mode } = req.body;

        if (!origin || !destination) {
            return res.status(400).json({
                success: false,
                message: 'Origin and destination are required'
            });
        }

        // Call AI Engine for safe route
        const routeData = await aiService.getSafeRoute(origin, destination, mode || 'walking');

        if (!routeData) {
            return res.status(500).json({
                success: false,
                message: 'Unable to calculate safe route'
            });
        }

        res.json({
            success: true,
            data: routeData
        });
    } catch (error) {
        console.error('Error calculating safe route:', error);
        res.status(500).json({
            success: false,
            message: 'Error calculating safe route',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/navigation/risk-zones
 * @desc    Get list of high-risk zones
 * @access  Public
 */
router.get('/risk-zones', async (req, res) => {
    try {
        // This would ideally come from database or AI Engine config
        // For now, return a static list
        const riskZones = [
            { name: "Border Area", lat: 34.0, lon: 74.0, radius_km: 50, level: "CRITICAL" },
            { name: "Dense Forest", lat: 26.5, lon: 92.5, radius_km: 30, level: "HIGH" },
            { name: "Protest Zone", lat: 28.61, lon: 77.23, radius_km: 5, level: "MEDIUM" }
        ];

        res.json({
            success: true,
            data: riskZones
        });
    } catch (error) {
        console.error('Error fetching risk zones:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching risk zones',
            error: error.message
        });
    }
});

module.exports = router;
