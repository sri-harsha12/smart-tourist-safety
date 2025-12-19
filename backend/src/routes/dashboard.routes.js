const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private (Police/Tourism Officials)
 */
router.get('/stats', authenticateToken, authorizeRoles(['POLICE_OFFICER', 'POLICE_ADMIN', 'TOURISM_OFFICIAL']), async (req, res) => {
    try {
        // Total active tourists
        const totalTourists = await db.query(
            "SELECT COUNT(*) as count FROM tourists WHERE status = 'ACTIVE'"
        );

        // Active alerts
        const activeAlerts = await db.query(
            "SELECT COUNT(*) as count FROM alerts WHERE status = 'ACTIVE'"
        );

        // Critical alerts
        const criticalAlerts = await db.query(
            "SELECT COUNT(*) as count FROM alerts WHERE status = 'ACTIVE' AND severity = 'CRITICAL'"
        );

        // Tourists by risk level
        const riskDistribution = await db.query(
            `SELECT 
                COALESCE((SELECT level FROM safety_scores WHERE tourist_id = t.id ORDER BY calculated_at DESC LIMIT 1), 'SAFE') as risk_level,
                COUNT(*) as count
            FROM tourists t
            WHERE status = 'ACTIVE'
            GROUP BY risk_level`
        );

        // Tourists by nationality
        const nationalityDistribution = await db.query(
            `SELECT nationality, COUNT(*) as count
            FROM tourists
            WHERE status = 'ACTIVE'
            GROUP BY nationality
            ORDER BY count DESC
            LIMIT 10`
        );

        // Recent alerts
        const recentAlerts = await db.query(
            `SELECT 
                a.*,
                t.name as tourist_name,
                t.nationality
            FROM alerts a
            JOIN tourists t ON a.tourist_id = t.id
            WHERE a.status = 'ACTIVE'
            ORDER BY a.created_at DESC
            LIMIT 10`
        );

        // Alert trends (last 7 days)
        const alertTrends = await db.query(
            `SELECT 
                DATE(created_at) as date,
                COUNT(*) as count,
                severity
            FROM alerts
            WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
            GROUP BY DATE(created_at), severity
            ORDER BY date DESC`
        );

        res.json({
            success: true,
            data: {
                summary: {
                    totalTourists: parseInt(totalTourists.rows[0].count),
                    activeAlerts: parseInt(activeAlerts.rows[0].count),
                    criticalAlerts: parseInt(criticalAlerts.rows[0].count)
                },
                riskDistribution: riskDistribution.rows,
                nationalityDistribution: nationalityDistribution.rows,
                recentAlerts: recentAlerts.rows,
                alertTrends: alertTrends.rows
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard statistics',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/dashboard/analytics
 * @desc    Get detailed analytics
 * @access  Private (Tourism Officials)
 */
router.get('/analytics', authenticateToken, authorizeRoles(['TOURISM_OFFICIAL', 'SYSTEM_ADMIN']), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        // Tourist arrivals over time
        const arrivals = await db.query(
            `SELECT 
                DATE(arrival_date) as date,
                COUNT(*) as count
            FROM tourists
            WHERE arrival_date BETWEEN $1 AND $2
            GROUP BY DATE(arrival_date)
            ORDER BY date`,
            [startDate || '2024-01-01', endDate || new Date()]
        );

        // Average safety scores over time
        const safetyTrends = await db.query(
            `SELECT 
                DATE(calculated_at) as date,
                AVG(score) as avg_score,
                level
            FROM safety_scores
            WHERE calculated_at BETWEEN $1 AND $2
            GROUP BY DATE(calculated_at), level
            ORDER BY date`,
            [startDate || '2024-01-01', endDate || new Date()]
        );

        // Popular destinations
        const destinations = await db.query(
            `SELECT 
                destination,
                COUNT(*) as visits
            FROM itineraries
            GROUP BY destination
            ORDER BY visits DESC
            LIMIT 20`
        );

        // Response time metrics
        const responseMetrics = await db.query(
            `SELECT 
                AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))) as avg_response_time,
                severity
            FROM alerts
            WHERE resolved_at IS NOT NULL
            GROUP BY severity`
        );

        res.json({
            success: true,
            data: {
                arrivals: arrivals.rows,
                safetyTrends: safetyTrends.rows,
                destinations: destinations.rows,
                responseMetrics: responseMetrics.rows
            }
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching analytics',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/dashboard/heatmap
 * @desc    Get heatmap data for movement or crime visualization
 * @access  Private (Police/Tourism Officials)
 */
router.get('/heatmap', authenticateToken, authorizeRoles(['POLICE_OFFICER', 'POLICE_ADMIN', 'TOURISM_OFFICIAL']), async (req, res) => {
    try {
        const { type = 'movement', timeRange = '24h' } = req.query;

        // Calculate time threshold
        let timeThreshold;
        switch (timeRange) {
            case '1h':
                timeThreshold = "NOW() - INTERVAL '1 hour'";
                break;
            case '24h':
                timeThreshold = "NOW() - INTERVAL '24 hours'";
                break;
            case '7d':
                timeThreshold = "NOW() - INTERVAL '7 days'";
                break;
            case '30d':
                timeThreshold = "NOW() - INTERVAL '30 days'";
                break;
            default:
                timeThreshold = "NOW() - INTERVAL '24 hours'";
        }

        let heatmapPoints = [];
        let stats = {
            totalPoints: 0,
            hotspots: 0,
            lastUpdated: new Date()
        };

        if (type === 'movement') {
            // Tourist movement heatmap
            // Tourist movement heatmap
            const result = await db.query(`
                SELECT 
                    latitude,
                    longitude,
                    COUNT(*) as intensity
                FROM locations
                WHERE timestamp >= ${timeThreshold}
                GROUP BY latitude, longitude
                ORDER BY intensity DESC
            `);

            heatmapPoints = result.rows.map(row => {
                return {
                    lat: parseFloat(row.latitude),
                    lon: parseFloat(row.longitude),
                    intensity: parseInt(row.intensity),
                    type: 'movement'
                };
            });

            stats.totalPoints = heatmapPoints.length;
            stats.hotspots = heatmapPoints.filter(p => p.intensity > 10).length;

        } else if (type === 'crime') {
            // Crime/incident heatmap
            const alertsResult = await db.query(`
                SELECT 
                    location,
                    severity,
                    COUNT(*) as intensity
                FROM alerts
                WHERE created_at >= ${timeThreshold}
                GROUP BY location, severity
                ORDER BY intensity DESC
            `);

            const reportsResult = await db.query(`
                SELECT 
                    location,
                    severity,
                    COUNT(*) as intensity
                FROM unsafe_zone_reports
                WHERE created_at >= ${timeThreshold}
                AND status != 'rejected'
                GROUP BY location, severity
                ORDER BY intensity DESC
            `).catch(() => ({ rows: [] })); // Handle if table doesn't exist

            // Combine alerts and reports
            const allIncidents = [...alertsResult.rows, ...reportsResult.rows];

            heatmapPoints = allIncidents.map(row => {
                const loc = JSON.parse(row.location);
                const severityWeight = {
                    'CRITICAL': 10,
                    'critical': 10,
                    'HIGH': 5,
                    'high': 5,
                    'MEDIUM': 3,
                    'medium': 3,
                    'LOW': 1,
                    'low': 1
                };

                return {
                    lat: loc.latitude,
                    lon: loc.longitude,
                    intensity: parseInt(row.intensity) * (severityWeight[row.severity] || 1),
                    type: 'crime',
                    severity: row.severity
                };
            });

            stats.totalPoints = heatmapPoints.length;
            stats.hotspots = heatmapPoints.filter(p => p.intensity > 20).length;
        }

        // Normalize intensities to 0-1 range
        if (heatmapPoints.length > 0) {
            const maxIntensity = Math.max(...heatmapPoints.map(p => p.intensity));
            heatmapPoints = heatmapPoints.map(p => ({
                ...p,
                normalizedIntensity: p.intensity / maxIntensity
            }));
        }

        res.json({
            success: true,
            data: {
                points: heatmapPoints,
                stats: stats,
                type: type,
                timeRange: timeRange
            }
        });

    } catch (error) {
        console.error('Error fetching heatmap data:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching heatmap data',
            error: error.message
        });
    }
});

// ... existing code ...

/**
 * @route   GET /api/dashboard/investigation/:touristId
 * @desc    Get detailed investigation case file for a tourist
 * @access  Private (Police)
 */
router.get('/investigation/:touristId', authenticateToken, authorizeRoles(['POLICE_OFFICER', 'POLICE_ADMIN']), async (req, res) => {
    try {
        const { touristId } = req.params;

        // 1. Tourist Profile
        const touristRes = await db.query(
            "SELECT * FROM tourists WHERE id = $1",
            [touristId]
        );
        if (touristRes.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Tourist not found' });
        }
        const tourist = touristRes.rows[0];

        // 2. Alert History
        const alertsRes = await db.query(
            "SELECT * FROM alerts WHERE tourist_id = $1 ORDER BY created_at DESC",
            [touristId]
        );

        // 3. Location History (Last 100 points)
        const locationRes = await db.query(
            "SELECT * FROM locations WHERE tourist_id = $1 ORDER BY timestamp DESC LIMIT 100",
            [touristId]
        );

        // 4. Solo Sessions History (if table exists)
        let sessionRes = { rows: [] };
        try {
            sessionRes = await db.query(
                "SELECT * FROM solo_sessions WHERE tourist_id = $1 ORDER BY start_time DESC",
                [touristId]
            );
        } catch (e) {
            // Table might not exist yet if feature wasn't used
        }

        res.json({
            success: true,
            data: {
                profile: tourist,
                alerts: alertsRes.rows,
                locations: locationRes.rows.map(row => ({
                    ...row,
                    lat: parseFloat(row.latitude),
                    lng: parseFloat(row.longitude)
                })),
                soloSessions: sessionRes.rows
            }
        });

    } catch (error) {
        console.error('Error fetching investigation file:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
