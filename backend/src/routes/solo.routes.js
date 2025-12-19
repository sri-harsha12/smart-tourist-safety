const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Start a Solo Session
router.post('/start', async (req, res) => {
    try {
        const { touristId, frequencyMinutes } = req.body;

        // Check if an active session already exists
        const existing = await db.query(
            "SELECT * FROM solo_sessions WHERE tourist_id = $1 AND status = 'ACTIVE'",
            [touristId]
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Active solo session already exists',
                sessionId: existing.rows[0].id
            });
        }

        const nextCheckIn = new Date(Date.now() + frequencyMinutes * 60000);

        const result = await db.query(`
            INSERT INTO solo_sessions 
            (tourist_id, check_in_frequency_minutes, next_check_in_due, status)
            VALUES ($1, $2, $3, 'ACTIVE')
            RETURNING *
        `, [touristId, frequencyMinutes, nextCheckIn]);

        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Solo session started. Stay safe!'
        });

    } catch (error) {
        console.error('Error starting solo session:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Perform a Check-in
router.post('/check-in', async (req, res) => {
    try {
        const { sessionId, location, notes } = req.body;

        // Get session
        const sessionRes = await db.query(
            "SELECT * FROM solo_sessions WHERE id = $1 AND status = 'ACTIVE'",
            [sessionId]
        );

        if (sessionRes.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Active session not found' });
        }

        const session = sessionRes.rows[0];
        const nextCheckIn = new Date(Date.now() + session.check_in_frequency_minutes * 60000);

        // 1. Log the check-in
        await db.query(`
            INSERT INTO check_ins (session_id, location, notes)
            VALUES ($1, $2, $3)
        `, [sessionId, location, notes]);

        // 2. Update session
        const updateRes = await db.query(`
            UPDATE solo_sessions 
            SET last_check_in = NOW(), next_check_in_due = $1
            WHERE id = $2
            RETURNING *
        `, [nextCheckIn, sessionId]);

        res.json({
            success: true,
            data: updateRes.rows[0],
            message: 'Check-in successful! Next check-in updated.'
        });

    } catch (error) {
        console.error('Error checking in:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// End Session
router.post('/end', async (req, res) => {
    try {
        const { sessionId } = req.body;

        await db.query(`
            UPDATE solo_sessions 
            SET status = 'COMPLETED', end_time = NOW()
            WHERE id = $1
        `, [sessionId]);

        res.json({ success: true, message: 'Solo session completed safely.' });

    } catch (error) {
        console.error('Error ending session:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get Current Status
router.get('/status/:touristId', async (req, res) => {
    try {
        const { touristId } = req.params;
        const result = await db.query(
            "SELECT * FROM solo_sessions WHERE tourist_id = $1 AND status = 'ACTIVE'",
            [touristId]
        );

        if (result.rows.length > 0) {
            res.json({ success: true, active: true, session: result.rows[0] });
        } else {
            res.json({ success: true, active: false });
        }

    } catch (error) {
        console.error('Error getting status:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
