const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { v4: uuidv4 } = require('uuid'); // We might not need this if DB generates UUID, but for Code gen we need logic.

function generateGroupCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// 1. Create Group
router.post('/create', async (req, res) => {
    try {
        const { touristId, groupName } = req.body;
        const code = generateGroupCode();

        // Create Group
        const groupRes = await db.query(`
            INSERT INTO groups (name, code, created_by)
            VALUES ($1, $2, $3)
            RETURNING *
        `, [groupName, code, touristId]);

        const group = groupRes.rows[0];

        // Add creator as member
        await db.query(`
            INSERT INTO group_members (group_id, tourist_id)
            VALUES ($1, $2)
        `, [group.id, touristId]);

        res.json({ success: true, group });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// 2. Join Group
router.post('/join', async (req, res) => {
    try {
        const { touristId, code } = req.body;

        // Find Group
        const groupRes = await db.query("SELECT * FROM groups WHERE code = $1", [code.toUpperCase()]);
        if (groupRes.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Invalid group code' });
        }
        const group = groupRes.rows[0];

        // Check if already member
        const memberCheck = await db.query(
            "SELECT * FROM group_members WHERE group_id = $1 AND tourist_id = $2",
            [group.id, touristId]
        );

        if (memberCheck.rows.length > 0) {
            return res.json({ success: true, message: 'Already a member', group });
        }

        // Add member
        await db.query(`
            INSERT INTO group_members (group_id, tourist_id)
            VALUES ($1, $2)
        `, [group.id, touristId]);

        res.json({ success: true, group, message: 'Joined group successfully!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// 3. Get My Groups
router.get('/my-groups/:touristId', async (req, res) => {
    try {
        const { touristId } = req.params;

        const result = await db.query(`
            SELECT g.*, COUNT(gm.tourist_id) as member_count
            FROM groups g
            JOIN group_members gm ON g.id = gm.group_id
            WHERE g.id IN (SELECT group_id FROM group_members WHERE tourist_id = $1)
            GROUP BY g.id
        `, [touristId]);

        res.json({ success: true, groups: result.rows });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// 4. Get Group Members (with location)
router.get('/:groupId/members', async (req, res) => {
    try {
        const { groupId } = req.params;

        // Fetch members and their latest location logs
        // Note: In a real app we might join with a 'latest_location' column in tourists or query location_history
        // Here assuming we fetch tourist profile which might have location if we updated it, 
        // OR we fetch from location_history order by time.

        // Let's get basic profile first. Real-time location sync is complex without WebSocket or Redis.
        // We will fetch the last known location from location_history for each member.

        const result = await db.query(`
            SELECT 
                t.id, t.name, t.phone_number, t.emergency_contact_phone,
                lh.location as last_location, lh.timestamp as last_seen
            FROM tourists t
            JOIN group_members gm ON t.id = gm.tourist_id
            LEFT JOIN LATERAL (
                SELECT location, timestamp 
                FROM location_history 
                WHERE tourist_id = t.id 
                ORDER BY timestamp DESC 
                LIMIT 1
            ) lh ON true
            WHERE gm.group_id = $1
        `, [groupId]);

        // Parse location JSON
        const members = result.rows.map(m => {
            let loc = m.last_location;
            if (loc && typeof loc === 'string') {
                try {
                    loc = JSON.parse(loc);
                } catch (e) {
                    loc = null;
                }
            }
            return {
                ...m,
                location: loc
            };
        });

        res.json({ success: true, members });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
