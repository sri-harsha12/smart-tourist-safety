const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

/**
 * @route   POST /api/safety/report-unsafe-zone
 * @desc    Report an unsafe zone (crowdsourced safety data)
 * @access  Public (for tourists)
 */
router.post('/report-unsafe-zone', async (req, res) => {
    try {
        const { tourist_id, location, type, description, severity } = req.body;

        if (!location || !location.latitude || !location.longitude) {
            return res.status(400).json({
                success: false,
                message: 'Location is required'
            });
        }

        if (!type || !description) {
            return res.status(400).json({
                success: false,
                message: 'Type and description are required'
            });
        }

        // Create table if it doesn't exist
        await db.query(`
            CREATE TABLE IF NOT EXISTS unsafe_zone_reports (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                tourist_id UUID,
                location JSONB NOT NULL,
                type VARCHAR(50) NOT NULL,
                description TEXT NOT NULL,
                severity VARCHAR(20) DEFAULT 'medium',
                status VARCHAR(20) DEFAULT 'pending',
                verified BOOLEAN DEFAULT false,
                verified_by UUID,
                verified_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Insert report into database
        const result = await db.query(
            `INSERT INTO unsafe_zone_reports 
            (tourist_id, location, type, description, severity, status, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, NOW())
            RETURNING *`,
            [
                tourist_id,
                JSON.stringify(location),
                type,
                description,
                severity || 'medium',
                'pending'
            ]
        );

        const report = result.rows[0];

        // Emit real-time notification to dashboard
        const io = req.app.get('io');
        if (io) {
            io.to('dashboard').emit('new_unsafe_zone_report', {
                id: report.id,
                location,
                type,
                severity,
                description
            });
        }

        res.status(201).json({
            success: true,
            message: 'Report submitted successfully',
            data: report
        });
    } catch (error) {
        console.error('Error submitting unsafe zone report:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting report',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/safety/reports/recent
 * @desc    Get recent unsafe zone reports
 * @access  Public
 */
router.get('/reports/recent', async (req, res) => {
    try {
        const { latitude, longitude, radius = 10, limit = 20 } = req.query;

        // Create table if it doesn't exist
        await db.query(`
            CREATE TABLE IF NOT EXISTS unsafe_zone_reports (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                tourist_id UUID,
                location JSONB NOT NULL,
                type VARCHAR(50) NOT NULL,
                description TEXT NOT NULL,
                severity VARCHAR(20) DEFAULT 'medium',
                status VARCHAR(20) DEFAULT 'pending',
                verified BOOLEAN DEFAULT false,
                verified_by UUID,
                verified_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        let query = `
            SELECT 
                id,
                type,
                description,
                severity,
                location,
                status,
                created_at,
                verified
            FROM unsafe_zone_reports
            WHERE status != 'rejected'
            ORDER BY created_at DESC
            LIMIT $1
        `;

        const result = await db.query(query, [limit]);

        // Calculate distance if location provided
        const reports = result.rows.map(report => {
            const reportLocation = JSON.parse(report.location);
            let distance = null;
            let time_ago = getTimeAgo(report.created_at);

            if (latitude && longitude) {
                distance = calculateDistance(
                    parseFloat(latitude),
                    parseFloat(longitude),
                    reportLocation.latitude,
                    reportLocation.longitude
                );
            }

            return {
                ...report,
                location: reportLocation,
                distance: distance ? `${distance.toFixed(2)} km` : 'Unknown',
                time_ago
            };
        });

        // Filter by radius if location provided
        const filteredReports = latitude && longitude
            ? reports.filter(r => {
                const dist = parseFloat(r.distance);
                return !isNaN(dist) && dist <= parseFloat(radius);
            })
            : reports;

        res.json({
            success: true,
            data: filteredReports
        });
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching reports',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/safety/reports/heatmap
 * @desc    Get unsafe zone reports for heatmap visualization
 * @access  Private (Dashboard)
 */
router.get('/reports/heatmap', authenticateToken, async (req, res) => {
    try {
        const { days = 30 } = req.query;

        const result = await db.query(
            `SELECT 
                location,
                type,
                severity,
                COUNT(*) as report_count
            FROM unsafe_zone_reports
            WHERE created_at >= NOW() - INTERVAL '${days} days'
            AND status != 'rejected'
            GROUP BY location, type, severity
            ORDER BY report_count DESC`,
            []
        );

        const heatmapData = result.rows.map(row => {
            const location = JSON.parse(row.location);
            return {
                lat: location.latitude,
                lon: location.longitude,
                type: row.type,
                severity: row.severity,
                intensity: parseInt(row.report_count)
            };
        });

        res.json({
            success: true,
            data: heatmapData
        });
    } catch (error) {
        console.error('Error generating heatmap:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating heatmap',
            error: error.message
        });
    }
});

// Helper functions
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

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";

    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";

    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";

    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";

    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";

    return Math.floor(seconds) + " seconds ago";
}

module.exports = router;
