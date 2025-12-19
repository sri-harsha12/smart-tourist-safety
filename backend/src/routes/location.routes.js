const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const aiService = require('../services/ai.service');

/**
 * @route   POST /api/locations
 * @desc    Update tourist location
 * @access  Private
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const {
            touristId,
            latitude,
            longitude,
            accuracy,
            altitude,
            speed,
            heading,
            address
        } = req.body;

        // Insert location
        const result = await db.query(
            `INSERT INTO locations (
                tourist_id, latitude, longitude, accuracy, altitude, speed, heading, address
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [touristId, latitude, longitude, accuracy, altitude, speed, heading, address]
        );

        const location = result.rows[0];

        // Emit real-time update via WebSocket
        const io = req.app.get('io');
        io.to('dashboard').emit('location_update', {
            touristId,
            location
        });
        io.to(`tourist_${touristId}`).emit('location_recorded', location);

        // Trigger AI anomaly detection (async)
        triggerAnomalyDetection(touristId, location).catch(err =>
            console.error('Anomaly detection error:', err)
        );

        // Calculate and update safety score (async)
        updateSafetyScore(touristId).catch(err =>
            console.error('Safety score update error:', err)
        );

        res.status(201).json({
            success: true,
            message: 'Location updated successfully',
            data: location
        });
    } catch (error) {
        console.error('Error updating location:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating location',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/locations/tourist/:touristId
 * @desc    Get location history for a tourist
 * @access  Private
 */
router.get('/tourist/:touristId', authenticateToken, async (req, res) => {
    try {
        const { touristId } = req.params;
        const { limit = 100, startDate, endDate } = req.query;

        let query = 'SELECT * FROM locations WHERE tourist_id = $1';
        const params = [touristId];
        let paramCount = 2;

        if (startDate) {
            query += ` AND timestamp >= $${paramCount}`;
            params.push(startDate);
            paramCount++;
        }

        if (endDate) {
            query += ` AND timestamp <= $${paramCount}`;
            params.push(endDate);
            paramCount++;
        }

        query += ` ORDER BY timestamp DESC LIMIT $${paramCount}`;
        params.push(limit);

        const result = await db.query(query, params);

        res.json({
            success: true,
            data: {
                locations: result.rows,
                count: result.rows.length
            }
        });
    } catch (error) {
        console.error('Error fetching locations:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching location history',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/locations/current/:touristId
 * @desc    Get current location for a tourist
 * @access  Private
 */
router.get('/current/:touristId', authenticateToken, async (req, res) => {
    try {
        const { touristId } = req.params;

        const result = await db.query(
            'SELECT * FROM locations WHERE tourist_id = $1 ORDER BY timestamp DESC LIMIT 1',
            [touristId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No location data found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error fetching current location:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching current location',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/locations/heatmap
 * @desc    Get location data for heatmap visualization
 * @access  Private (Police/Tourism Officials)
 */
router.get('/heatmap', authenticateToken, async (req, res) => {
    try {
        const { bounds, timeWindow = 60 } = req.query; // timeWindow in minutes

        let query = `
            SELECT 
                l.latitude,
                l.longitude,
                t.nationality,
                t.id as tourist_id,
                t.name,
                (SELECT level FROM safety_scores WHERE tourist_id = t.id ORDER BY calculated_at DESC LIMIT 1) as risk_level
            FROM locations l
            JOIN tourists t ON l.tourist_id = t.id
            WHERE l.timestamp >= NOW() - INTERVAL '${timeWindow} minutes'
            AND t.status = 'ACTIVE'
        `;

        // Add bounding box filter if provided
        if (bounds) {
            const [minLat, minLng, maxLat, maxLng] = bounds.split(',').map(parseFloat);
            query += ` AND l.latitude BETWEEN ${minLat} AND ${maxLat}`;
            query += ` AND l.longitude BETWEEN ${minLng} AND ${maxLng}`;
        }

        query += ' ORDER BY l.timestamp DESC';

        const result = await db.query(query);

        // Group by tourist to get latest location for each
        const latestLocations = {};
        result.rows.forEach(row => {
            if (!latestLocations[row.tourist_id]) {
                latestLocations[row.tourist_id] = row;
            }
        });

        const heatmapData = Object.values(latestLocations).map(loc => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [parseFloat(loc.longitude), parseFloat(loc.latitude)]
            },
            properties: {
                tourist_id: loc.tourist_id,
                name: loc.name,
                nationality: loc.nationality,
                risk_level: loc.risk_level || 'SAFE',
                density: 1
            }
        }));

        res.json({
            success: true,
            data: {
                type: 'FeatureCollection',
                features: heatmapData
            }
        });
    } catch (error) {
        console.error('Error generating heatmap data:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating heatmap data',
            error: error.message
        });
    }
});

/**
 * Trigger AI anomaly detection (async function)
 */
/**
 * Trigger AI anomaly detection (async function)
 */
async function triggerAnomalyDetection(touristId, location) {
    try {
        // Get recent location history
        const history = await db.query(
            'SELECT * FROM locations WHERE tourist_id = $1 ORDER BY timestamp DESC LIMIT 20',
            [touristId]
        );

        // Call AI engine via service
        const response = await aiService.detectAnomaly(touristId, location, history.rows);

        // If anomaly detected, create alert
        if (response.is_anomaly) {
            await db.query(
                `INSERT INTO alerts (
                    tourist_id, type, severity, description, location, 
                    risk_factors, anomaly_details, status
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                [
                    touristId,
                    'LOCATION_ANOMALY',
                    response.sudden_stop ? 'HIGH' : 'MEDIUM',
                    'Unusual location pattern detected',
                    JSON.stringify(location),
                    JSON.stringify(response.risk_factors || []),
                    JSON.stringify(response),
                    'ACTIVE'
                ]
            );

            // Emit alert via WebSocket
            const io = require('../server').io;
            // Ensure io is ready (it might be circular dep if not careful, but requiring from server.js usually works if exported after init)
            // Ideally pass io from router, but this helper is outside router scope. 
            // Existing code used require('../server').io so we stick to it.
            if (io) {
                io.to('dashboard').emit('new_alert', {
                    touristId,
                    type: 'LOCATION_ANOMALY',
                    severity: response.sudden_stop ? 'HIGH' : 'MEDIUM'
                });
            }
        }
    } catch (error) {
        console.error('Error in anomaly detection:', error.message);
    }
}

/**
 * Update safety score (async function)
 */
/**
 * Update safety score (async function)
 */
async function updateSafetyScore(touristId) {
    try {
        // Get tourist data
        const tourist = await db.query(
            'SELECT * FROM tourists WHERE id = $1',
            [touristId]
        );

        if (tourist.rows.length === 0) return;

        // Get location history
        const locations = await db.query(
            'SELECT * FROM locations WHERE tourist_id = $1 ORDER BY timestamp DESC LIMIT 50',
            [touristId]
        );

        if (locations.rows.length === 0) return;

        // Get alerts
        const alerts = await db.query(
            'SELECT * FROM alerts WHERE tourist_id = $1 ORDER BY created_at DESC LIMIT 20',
            [touristId]
        );

        // Get itinerary
        const itinerary = await db.query(
            'SELECT * FROM itineraries WHERE tourist_id = $1',
            [touristId]
        );

        // Calculate safety score using AI Engine
        const scoreData = await aiService.calculateRiskScore(
            touristId,
            locations.rows[0], // Current location
            locations.rows,
            alerts.rows,
            itinerary.rows
        );

        if (!scoreData) return;

        // Save score
        await db.query(
            `INSERT INTO safety_scores (tourist_id, score, level, factors)
            VALUES ($1, $2, $3, $4)`,
            [touristId, scoreData.score, scoreData.level, JSON.stringify(scoreData.factors)]
        );

        // Emit update via WebSocket
        const io = require('../server').io;
        if (io) {
            io.to(`tourist_${touristId}`).emit('safety_score_updated', scoreData);
        }
    } catch (error) {
        console.error('Error updating safety score:', error.message);
    }
}

module.exports = router;
