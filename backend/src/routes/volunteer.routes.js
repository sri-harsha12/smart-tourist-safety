const express = require('express');
const router = express.Router();
const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper for distance calculation (Haversine Formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// 1. Volunteer Registration
router.post('/register', async (req, res) => {
    try {
        const { name, phone, email, password, skills } = req.body;

        // Check existing
        const existing = await db.query("SELECT * FROM volunteers WHERE phone = $1", [phone]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ success: false, message: 'Phone number already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await db.query(`
            INSERT INTO volunteers (name, phone, email, password_hash, status, skills, is_verified)
            VALUES ($1, $2, $3, $4, 'OFFLINE', $5, TRUE) -- Auto-verify for demo
            RETURNING id, name, phone, status
        `, [name, phone, email, hashedPassword, skills || []]);

        res.status(201).json({ success: true, volunteer: result.rows[0] });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// 2. Volunteer Login
router.post('/login', async (req, res) => {
    try {
        const { phone, password } = req.body;

        const result = await db.query("SELECT * FROM volunteers WHERE phone = $1", [phone]);
        if (result.rows.length === 0) return res.status(400).json({ success: false, message: 'Volunteer not found' });

        const volunteer = result.rows[0];
        const validPass = await bcrypt.compare(password, volunteer.password_hash);
        if (!validPass) return res.status(400).json({ success: false, message: 'Invalid password' });

        const token = jwt.sign({ id: volunteer.id, role: 'volunteer' }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });

        res.json({ success: true, token, volunteer: { id: volunteer.id, name: volunteer.name, status: volunteer.status } });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// 3. Update Status & Location (Heartbeat)
router.post('/heartbeat', async (req, res) => {
    try {
        const { volunteerId, status, latitude, longitude } = req.body;

        const location = JSON.stringify({ latitude, longitude });

        await db.query(`
            UPDATE volunteers 
            SET status = $1, location = $2
            WHERE id = $3
        `, [status, location, volunteerId]);

        res.json({ success: true });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// 4. Get Nearby Alerts
router.get('/nearby-alerts/:volunteerId', async (req, res) => {
    try {
        const { volunteerId } = req.params;

        // Get volunteer location
        const volRes = await db.query("SELECT location FROM volunteers WHERE id = $1", [volunteerId]);
        if (volRes.rows.length === 0) return res.status(404).json({ success: false });

        const volLoc = volRes.rows[0].location; // JSONB
        if (!volLoc) return res.json({ success: true, alerts: [] });

        // Get active alerts (CRITICAL or HIGH)
        const alertsRes = await db.query(`
            SELECT a.*, t.name as tourist_name, t.phone as tourist_phone
            FROM alerts a
            JOIN tourists t ON a.tourist_id = t.id
            WHERE a.status = 'ACTIVE' 
            AND a.severity IN ('CRITICAL', 'HIGH')
        `);

        // Filter by distance (e.g., 5km)
        const nearbyAlerts = alertsRes.rows.filter(alert => {
            if (!alert.location) return false;

            let alertLoc = alert.location;
            if (typeof alertLoc === 'string') {
                try {
                    alertLoc = JSON.parse(alertLoc);
                } catch (e) {
                    return false;
                }
            }

            if (!alertLoc || !alertLoc.latitude || !alertLoc.longitude) return false;

            // Ensure volLoc is object (it is JSONB in DB so pg returns object)
            let vLoc = volLoc;
            if (typeof vLoc === 'string') {
                try { vLoc = JSON.parse(vLoc); } catch (e) { return false; }
            }

            const dist = calculateDistance(vLoc.latitude, vLoc.longitude, alertLoc.latitude, alertLoc.longitude);
            return dist <= 5; // 5 km radius
        });

        res.json({ success: true, alerts: nearbyAlerts });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// 5. Accept Assignment
router.post('/accept', async (req, res) => {
    try {
        const { volunteerId, alertId } = req.body;

        // Check if already assigned
        const exist = await db.query(
            "SELECT * FROM volunteer_assignments WHERE alert_id = $1 AND volunteer_id = $2",
            [alertId, volunteerId]
        );

        if (exist.rows.length > 0) {
            return res.json({ success: true, message: 'Already accepted' });
        }

        await db.query(`
            INSERT INTO volunteer_assignments (alert_id, volunteer_id, status, response_time)
            VALUES ($1, $2, 'ACCEPTED', NOW())
        `, [alertId, volunteerId]);

        res.json({ success: true, message: 'Thank you! Proceed to location safely.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
