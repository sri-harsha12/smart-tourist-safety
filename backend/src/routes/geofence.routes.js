const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * Define high-risk zones (in production, this would come from database)
 */
const HIGH_RISK_ZONES = [
    {
        name: "Border Area - Kashmir",
        type: "RESTRICTED_ZONE",
        lat: 34.0,
        lon: 74.0,
        radius_km: 50,
        severity: "CRITICAL",
        warning_message: "This is a restricted border area. Unauthorized entry is prohibited.",
        description: "High-security military zone with restricted civilian access."
    },
    {
        name: "Dense Forest - Assam",
        type: "WILDLIFE_ZONE",
        lat: 26.5,
        lon: 92.5,
        radius_km: 30,
        severity: "HIGH",
        warning_message: "Wildlife sanctuary with limited mobile connectivity.",
        description: "Dense forest area with wildlife. Travel only with authorized guides."
    },
    {
        name: "Protest Zone - Central Delhi",
        type: "CIVIL_UNREST",
        lat: 28.61,
        lon: 77.23,
        radius_km: 2,
        severity: "MEDIUM",
        warning_message: "Active protest area. Avoid if possible.",
        description: "Area with frequent public demonstrations and gatherings."
    }
];

/**
 * @route   POST /api/geofence/check
 * @desc    Check if location is within high-risk geofence
 * @access  Public
 */
router.post('/check', async (req, res) => {
    try {
        const { tourist_id, location } = req.body;

        if (!location || !location.latitude || !location.longitude) {
            return res.status(400).json({
                success: false,
                message: 'Location is required'
            });
        }

        const userLat = parseFloat(location.latitude);
        const userLon = parseFloat(location.longitude);

        // Check against all high-risk zones
        let inDangerZone = false;
        let closestZone = null;
        let minDistance = Infinity;

        for (const zone of HIGH_RISK_ZONES) {
            const distance = calculateDistance(userLat, userLon, zone.lat, zone.lon);

            if (distance < zone.radius_km) {
                inDangerZone = true;
                closestZone = { ...zone, distance_km: distance };
                break;
            }

            if (distance < minDistance) {
                minDistance = distance;
                closestZone = { ...zone, distance_km: distance };
            }
        }

        // Log geofence entry for analytics
        if (inDangerZone && tourist_id) {
            try {
                await db.query(
                    `INSERT INTO geofence_logs (tourist_id, zone_name, zone_type, location, entered_at)
                     VALUES ($1, $2, $3, $4, NOW())
                     ON CONFLICT DO NOTHING`,
                    [tourist_id, closestZone.name, closestZone.type, JSON.stringify(location)]
                );
            } catch (logError) {
                console.error('Error logging geofence entry:', logError);
            }
        }

        // Emit real-time alert to dashboard if entering danger zone
        if (inDangerZone) {
            const io = req.app.get('io');
            if (io) {
                io.to('dashboard').emit('geofence_alert', {
                    tourist_id,
                    zone: closestZone,
                    location,
                    timestamp: new Date()
                });
            }
        }

        res.json({
            success: true,
            data: {
                in_danger_zone: inDangerZone,
                zone: closestZone,
                distance_to_zone: minDistance
            }
        });
    } catch (error) {
        console.error('Geofence check error:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking geofence',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/geofence/zones
 * @desc    Get all high-risk zones
 * @access  Public
 */
router.get('/zones', async (req, res) => {
    try {
        // Also fetch user-reported unsafe zones
        let userReportedZones = [];
        try {
            const result = await db.query(`
                SELECT 
                    location,
                    type,
                    severity,
                    COUNT(*) as report_count
                FROM unsafe_zone_reports
                WHERE status = 'verified'
                AND created_at >= NOW() - INTERVAL '30 days'
                GROUP BY location, type, severity
                HAVING COUNT(*) >= 3
            `);

            userReportedZones = result.rows.map(row => {
                const loc = JSON.parse(row.location);
                return {
                    name: `Reported ${row.type}`,
                    type: 'USER_REPORTED',
                    lat: loc.latitude,
                    lon: loc.longitude,
                    radius_km: 1,
                    severity: row.severity.toUpperCase(),
                    warning_message: `${row.report_count} users reported this area as unsafe.`,
                    description: `Community-reported ${row.type} zone.`
                };
            });
        } catch (dbError) {
            console.error('Error fetching user-reported zones:', dbError);
        }

        const allZones = [...HIGH_RISK_ZONES, ...userReportedZones];

        res.json({
            success: true,
            data: {
                zones: allZones,
                count: allZones.length
            }
        });
    } catch (error) {
        console.error('Error fetching zones:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching zones',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/geofence/history/:touristId
 * @desc    Get geofence entry history for a tourist
 * @access  Private
 */
router.get('/history/:touristId', async (req, res) => {
    try {
        const { touristId } = req.params;
        const { limit = 50 } = req.query;

        const result = await db.query(
            `SELECT * FROM geofence_logs
             WHERE tourist_id = $1
             ORDER BY entered_at DESC
             LIMIT $2`,
            [touristId, limit]
        );

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error fetching geofence history:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching history',
            error: error.message
        });
    }
});

// Helper function
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

module.exports = router;
