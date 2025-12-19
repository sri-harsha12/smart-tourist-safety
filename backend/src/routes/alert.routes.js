const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const notificationService = require('../services/notificationService');
const blockchainService = require('../services/blockchainService');

/**
 * @route   POST /api/alerts
 * @desc    Create a new alert (panic button, manual alert)
 * @access  Public (for testing - allows anonymous SOS alerts)
 */
router.post('/', async (req, res) => {
    try {
        const {
            touristId,
            type,
            severity,
            description,
            location,
            riskFactors,
            audioData
        } = req.body;

        // Insert alert
        const result = await db.query(
            `INSERT INTO alerts (
                tourist_id, type, severity, description, location, 
                risk_factors, status, audio_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [
                touristId,
                type,
                severity || 'HIGH',
                description,
                JSON.stringify(location),
                JSON.stringify(riskFactors || []),
                'ACTIVE',
                audioData || null
            ]
        );

        const alert = result.rows[0];

        // Log to Blockchain (Async)
        blockchainService.logIncident(alert).catch(err =>
            console.error('Blockchain Logging Error:', err)
        );

        // Emit WebSocket event IMMEDIATELY (before tourist query)
        const io = req.app.get('io');
        console.log('Broadcasting alert to dashboard:', alert.id);
        io.to('dashboard').emit('new_alert', {
            ...alert,
            touristName: 'Unknown Tourist'
        });

        // Get tourist details (if touristId exists)
        let tourist = null;
        if (touristId) {
            try {
                const touristResult = await db.query(
                    'SELECT name, phone, emergency_contacts FROM tourists WHERE id = $1',
                    [touristId]
                );
                tourist = touristResult.rows[0];
            } catch (err) {
                console.error('Error fetching tourist:', err);
            }
        }

        // Send notifications (async)
        if (type === 'SOS' || type === 'PANIC_BUTTON' || severity === 'CRITICAL') {
            notificationService.sendEmergencyNotifications(alert, tourist).catch(err =>
                console.error('Notification error:', err)
            );
        }

        res.status(201).json({
            success: true,
            message: 'Alert created successfully',
            data: alert
        });
    } catch (error) {
        console.error('Error creating alert:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating alert',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/alerts
 * @desc    Get all alerts with filters
 * @access  Private (Police/Tourism Officials)
 */
router.get('/', authenticateToken, authorizeRoles(['POLICE_OFFICER', 'POLICE_ADMIN', 'TOURISM_OFFICIAL']), async (req, res) => {
    try {
        const { status = 'ACTIVE', severity, type, page = 1, limit = 50 } = req.query;
        const offset = (page - 1) * limit;

        let query = `
            SELECT 
                a.*,
                t.name as tourist_name,
                t.nationality,
                t.phone as tourist_phone
            FROM alerts a
            JOIN tourists t ON a.tourist_id = t.id
            WHERE 1=1
        `;
        const params = [];
        let paramCount = 1;

        if (status) {
            query += ` AND a.status = $${paramCount}`;
            params.push(status);
            paramCount++;
        }

        if (severity) {
            query += ` AND a.severity = $${paramCount}`;
            params.push(severity);
            paramCount++;
        }

        if (type) {
            query += ` AND a.type = $${paramCount}`;
            params.push(type);
            paramCount++;
        }

        query += ` ORDER BY a.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        params.push(limit, offset);

        const result = await db.query(query, params);

        // Get total count
        const countQuery = `SELECT COUNT(*) FROM alerts WHERE status = $1`;
        const countResult = await db.query(countQuery, [status]);
        const total = parseInt(countResult.rows[0].count);

        res.json({
            success: true,
            data: {
                alerts: result.rows,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        console.error('Error fetching alerts:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching alerts',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/alerts/:id
 * @desc    Get alert details
 * @access  Private
 */
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            `SELECT 
                a.*,
                t.name as tourist_name,
                t.nationality,
                t.phone as tourist_phone,
                t.email as tourist_email,
                t.emergency_contacts,
                (SELECT json_agg(json_build_object(
                    'latitude', latitude,
                    'longitude', longitude,
                    'timestamp', timestamp
                )) FROM (
                    SELECT * FROM locations 
                    WHERE tourist_id = a.tourist_id 
                    ORDER BY timestamp DESC 
                    LIMIT 20
                ) l) as location_history
            FROM alerts a
            JOIN tourists t ON a.tourist_id = t.id
            WHERE a.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error fetching alert:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching alert details',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/alerts/:id/audio
 * @desc    Upload audio evidence for an alert
 * @access  Public (App)
 */
router.post('/:id/audio', async (req, res) => {
    try {
        const { id } = req.params;
        const { audioData } = req.body;

        const result = await db.query(
            `UPDATE alerts SET audio_data = $1 WHERE id = $2 RETURNING *`,
            [audioData, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Alert not found' });
        }

        const io = req.app.get('io');
        io.to('dashboard').emit('alert_updated', result.rows[0]);

        res.json({ success: true, message: 'Audio uploaded' });
    } catch (error) {
        console.error('Error uploading audio:', error);
        res.status(500).json({ success: false, message: 'Error uploading audio' });
    }
});

/**
 * @route   PUT /api/alerts/:id
 * @desc    Update alert status
 * @access  Private (Police)
 */
router.put('/:id', authenticateToken, authorizeRoles(['POLICE_OFFICER', 'POLICE_ADMIN']), async (req, res) => {
    try {
        const { id } = req.params;
        const { status, assignedOfficerId, response, firNumber, audioData } = req.body;

        const result = await db.query(
            `UPDATE alerts 
            SET status = COALESCE($1, status),
                assigned_officer_id = COALESCE($2, assigned_officer_id),
                fir_number = COALESCE($3, fir_number),
                resolved_at = CASE WHEN $1 = 'RESOLVED' THEN CURRENT_TIMESTAMP ELSE resolved_at END,
                audio_data = COALESCE($5, audio_data)
            WHERE id = $4
            RETURNING *`,
            [status, assignedOfficerId, firNumber, id, audioData]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        // Emit update via WebSocket
        const io = req.app.get('io');
        io.to('dashboard').emit('alert_updated', result.rows[0]);

        res.json({
            success: true,
            message: 'Alert updated successfully',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error updating alert:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating alert',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/alerts/:id/generate-efir
 * @desc    Generate E-FIR for an alert
 * @access  Private (Police Admin)
 */
router.post('/:id/generate-efir', authenticateToken, authorizeRoles(['POLICE_ADMIN']), async (req, res) => {
    try {
        const { id } = req.params;

        // Get alert details
        const alert = await db.query(
            `SELECT a.*, t.* FROM alerts a
            JOIN tourists t ON a.tourist_id = t.id
            WHERE a.id = $1`,
            [id]
        );

        if (alert.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        const alertData = alert.rows[0];

        // Generate FIR number
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        const firNumber = `FIR/${year}/TSD/${random}`;

        // Get nearest police station
        const policeStation = await getNearestPoliceStation(JSON.parse(alertData.location));

        // Create E-FIR document
        const efir = {
            firNumber,
            dateTime: new Date(),
            policeStation,
            complainant: {
                name: 'Tourism Department',
                designation: 'State Tourism Officer',
                contact: process.env.TOURISM_DEPT_CONTACT
            },
            missingPerson: {
                name: alertData.name,
                age: alertData.age,
                nationality: alertData.nationality,
                passportNumber: alertData.passport_number,
                lastSeenLocation: JSON.parse(alertData.location),
                lastSeenTime: alertData.created_at
            },
            incident: {
                type: alertData.type,
                description: alertData.description,
                severity: alertData.severity,
                riskFactors: JSON.parse(alertData.risk_factors || '[]')
            },
            emergencyContacts: JSON.parse(alertData.emergency_contacts || '[]'),
            status: 'ACTIVE',
            priority: alertData.severity
        };

        // Update alert with FIR number
        await db.query(
            'UPDATE alerts SET fir_number = $1, status = $2 WHERE id = $3',
            [firNumber, 'FIR_FILED', id]
        );

        // Send notifications to authorities
        await notifyAuthorities(efir);

        res.json({
            success: true,
            message: 'E-FIR generated successfully',
            data: efir
        });
    } catch (error) {
        console.error('Error generating E-FIR:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating E-FIR',
            error: error.message
        });
    }
});

/**
 * Helper function to send emergency notifications
 */
async function sendEmergencyNotifications(alert, tourist) {
    try {
        const emergencyContacts = JSON.parse(tourist.emergency_contacts || '[]');
        const location = JSON.parse(alert.location);

        // Send SMS to emergency contacts
        const twilio = require('twilio');
        const client = twilio(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_AUTH_TOKEN
        );

        const message = `
🚨 EMERGENCY ALERT
${tourist.name} has triggered a panic button.
Location: ${location.address || `${location.latitude}, ${location.longitude}`}
Time: ${new Date().toLocaleString()}
Track: ${process.env.APP_URL}/track/${alert.tourist_id}
        `;

        for (const contact of emergencyContacts) {
            if (contact.phone) {
                await client.messages.create({
                    body: message,
                    from: process.env.TWILIO_PHONE_NUMBER,
                    to: contact.phone
                });
            }
        }

        // Send email notifications
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransporter({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD
            }
        });

        for (const contact of emergencyContacts) {
            if (contact.email) {
                await transporter.sendMail({
                    from: process.env.SMTP_USER,
                    to: contact.email,
                    subject: '🚨 Emergency Alert - Tourist Safety System',
                    html: `
                        <h2>Emergency Alert</h2>
                        <p>${tourist.name} has triggered a panic button.</p>
                        <p><strong>Location:</strong> ${location.address || `${location.latitude}, ${location.longitude}`}</p>
                        <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
                        <p><a href="${process.env.APP_URL}/track/${alert.tourist_id}">Track Live Location</a></p>
                    `
                });
            }
        }
    } catch (error) {
        console.error('Error sending emergency notifications:', error);
    }
}

/**
 * Helper function to get nearest police station
 */
async function getNearestPoliceStation(location) {
    // This would query a database of police stations
    // For now, return a mock station
    return {
        id: 'PS001',
        name: 'Central Police Station',
        address: 'Main Road, City Center',
        phone: '+91-1234567890',
        latitude: location.latitude,
        longitude: location.longitude
    };
}

/**
 * Helper function to notify authorities
 */
async function notifyAuthorities(efir) {
    // Send notifications to police, tourism department, etc.
    console.log('E-FIR generated:', efir.firNumber);
    // Implementation would send emails/SMS to relevant authorities
}

module.exports = router;
