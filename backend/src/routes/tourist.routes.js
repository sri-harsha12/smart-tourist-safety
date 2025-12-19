const express = require('express');
const router = express.Router();
const db = require('../config/database');
const jwt = require('jsonwebtoken');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateTourist } = require('../middleware/validation');
const tourismBlockchain = require('../services/blockchain.service');
const aiService = require('../services/ai.service');

/**
 * @route   POST /api/tourists/register
 * @desc    Register a new tourist
 * @access  Public
 */
router.post('/register', validateTourist, async (req, res) => {
    try {
        const {
            // blockchainHash, // Ignored from frontend
            name,
            nationality,
            passportNumber,
            aadhaarNumber,
            age,
            gender,
            email,
            phone,
            arrivalDate,
            departureDate,
            accommodation,
            emergencyContacts
        } = req.body;

        // Check if tourist already exists
        const existingTourist = await db.query(
            'SELECT id FROM tourists WHERE passport_number = $1',
            [passportNumber]
        );

        if (existingTourist.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Tourist already registered'
            });
        }

        // Add to Blockchain
        const touristDataForChain = {
            name,
            passportNumber,
            nationality,
            arrivalDate,
            departureDate,
            timestamp: new Date().toISOString()
        };
        const newBlock = tourismBlockchain.addBlock(touristDataForChain);
        const realBlockchainHash = newBlock.hash;

        // Insert new tourist
        const result = await db.query(
            `INSERT INTO tourists (
                blockchain_hash, name, nationality, passport_number, aadhaar_number,
                age, gender, email, phone, arrival_date, departure_date,
                accommodation, emergency_contacts, kyc_verified, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING id, blockchain_hash, name, nationality, created_at`,
            [
                realBlockchainHash, name, nationality, passportNumber, aadhaarNumber,
                age, gender, email, phone, arrivalDate, departureDate,
                accommodation, JSON.stringify(emergencyContacts), false, 'ACTIVE'
            ]
        );

        const tourist = result.rows[0];

        // Generate JWT token for the tourist
        const token = jwt.sign(
            {
                id: tourist.id,
                role: 'TOURIST',
                name: tourist.name
            },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        // Emit WebSocket event
        const io = req.app.get('io');
        // Check if io exists before emitting
        if (io) {
            io.to('dashboard').emit('tourist_registered', tourist);
        }

        res.status(201).json({
            success: true,
            message: 'Tourist registered successfully',
            data: tourist,
            token: token
        });
    } catch (error) {
        console.error('Error registering tourist:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering tourist',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/tourists
 * @desc    Get all tourists with filters
 * @access  Private (Police/Tourism Officials)
 */
router.get('/', authenticateToken, authorizeRoles(['POLICE_OFFICER', 'POLICE_ADMIN', 'TOURISM_OFFICIAL']), async (req, res) => {
    try {
        const { nationality, status, riskLevel, page = 1, limit = 25 } = req.query;
        const offset = (page - 1) * limit;

        let query = `
            SELECT 
                t.*,
                (SELECT score FROM safety_scores WHERE tourist_id = t.id ORDER BY calculated_at DESC LIMIT 1) as safety_score,
                (SELECT level FROM safety_scores WHERE tourist_id = t.id ORDER BY calculated_at DESC LIMIT 1) as safety_level,
                (SELECT COUNT(*) FROM alerts WHERE tourist_id = t.id AND status = 'ACTIVE') as active_alerts
            FROM tourists t
            WHERE 1=1
        `;
        const params = [];
        let paramCount = 1;

        if (nationality) {
            query += ` AND nationality = $${paramCount}`;
            params.push(nationality);
            paramCount++;
        }

        if (status) {
            query += ` AND status = $${paramCount}`;
            params.push(status);
            paramCount++;
        }

        if (riskLevel) {
            query += ` AND (SELECT level FROM safety_scores WHERE tourist_id = t.id ORDER BY calculated_at DESC LIMIT 1) = $${paramCount}`;
            params.push(riskLevel);
            paramCount++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        params.push(limit, offset);

        const result = await db.query(query, params);

        // Get total count
        const countResult = await db.query('SELECT COUNT(*) FROM tourists WHERE status = $1', [status || 'ACTIVE']);
        const total = parseInt(countResult.rows[0].count);

        res.json({
            success: true,
            data: {
                tourists: result.rows,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        console.error('Error fetching tourists:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching tourists',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/tourists/:id
 * @desc    Get tourist details by ID
 * @access  Private
 */
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            `SELECT 
                t.*,
                (SELECT json_agg(json_build_object(
                    'score', score,
                    'level', level,
                    'factors', factors,
                    'calculated_at', calculated_at
                )) FROM (
                    SELECT * FROM safety_scores 
                    WHERE tourist_id = t.id 
                    ORDER BY calculated_at DESC 
                    LIMIT 10
                ) ss) as safety_history,
                (SELECT json_agg(json_build_object(
                    'id', id,
                    'type', type,
                    'severity', severity,
                    'created_at', created_at,
                    'status', status
                )) FROM alerts WHERE tourist_id = t.id ORDER BY created_at DESC LIMIT 20) as alert_history
            FROM tourists t
            WHERE t.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tourist not found'
            });
        }

        // Get recent locations
        const locations = await db.query(
            'SELECT * FROM locations WHERE tourist_id = $1 ORDER BY timestamp DESC LIMIT 50',
            [id]
        );

        // Get itinerary
        const itinerary = await db.query(
            'SELECT * FROM itineraries WHERE tourist_id = $1 ORDER BY planned_date',
            [id]
        );

        const tourist = {
            ...result.rows[0],
            locationHistory: locations.rows,
            itinerary: itinerary.rows
        };

        res.json({
            success: true,
            data: tourist
        });
    } catch (error) {
        console.error('Error fetching tourist:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching tourist details',
            error: error.message
        });
    }
});

/**
 * @route   PUT /api/tourists/:id
 * @desc    Update tourist information
 * @access  Private
 */
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { accommodation, emergencyContacts, status } = req.body;

        const result = await db.query(
            `UPDATE tourists 
            SET accommodation = COALESCE($1, accommodation),
                emergency_contacts = COALESCE($2, emergency_contacts),
                status = COALESCE($3, status),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *`,
            [accommodation, JSON.stringify(emergencyContacts), status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tourist not found'
            });
        }

        res.json({
            success: true,
            message: 'Tourist updated successfully',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error updating tourist:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating tourist',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/tourists/:id/itinerary
 * @desc    Add itinerary item for tourist
 * @access  Private
 */
router.post('/:id/itinerary', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { dayNumber, destination, activities, plannedDate, coordinates } = req.body;

        const result = await db.query(
            `INSERT INTO itineraries (tourist_id, day_number, destination, activities, planned_date, coordinates)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [id, dayNumber, destination, JSON.stringify(activities), plannedDate, JSON.stringify(coordinates)]
        );

        res.status(201).json({
            success: true,
            message: 'Itinerary added successfully',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error adding itinerary:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding itinerary',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/tourists/:id/check-in
 * @desc    Process safety check-in from tourist
 * @access  Public (for easier SOS access) or Private
 */
router.post('/:id/check-in', async (req, res) => {
    try {
        const { id } = req.params;
        const { location, message, audioData } = req.body;

        // Log check-in to AI Engine
        const aiResult = await aiService.processCheckIn(id, location, message, audioData);

        // If AI detects distress, create an alert immediately
        if (!aiResult.is_safe) {
            // TODO: Call alert service to create system alert
            console.log(`[DISTRESS] Distress detected for tourist ${id}: ${aiResult.distress_reason}`);

            // Create Alert logic (inline for now, move to service later)
            await db.query(
                `INSERT INTO alerts (tourist_id, type, severity, description, location, status, risk_factors)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [id, 'DISTRESS_SIGNAL', 'CRITICAL', `Distress detected during check-in: ${aiResult.distress_reason}`,
                    JSON.stringify(location), 'ACTIVE', JSON.stringify(['AUDIO_DISTRESS'])]
            );
        }

        res.json({
            success: true,
            data: {
                checkInStatus: aiResult.is_safe ? 'SAFE' : 'DISTRESS',
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Error processing check-in:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing check-in',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/tourists/:id/safety-score
 * @desc    Get current safety score for tourist
 * @access  Public (for tourist's own score)
 */
router.get('/:id/safety-score', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            `SELECT score, level, factors, calculated_at
            FROM safety_scores
            WHERE tourist_id = $1
            ORDER BY calculated_at DESC
            LIMIT 1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.json({
                success: true,
                data: {
                    score: 100,
                    level: 'SAFE',
                    factors: [],
                    last_updated: new Date().toISOString(),
                    message: 'No score calculated yet - You are safe!'
                }
            });
        }

        const scoreData = result.rows[0];

        // Parse factors if it's a JSON string
        let factors = [];
        if (scoreData.factors) {
            try {
                const parsedFactors = typeof scoreData.factors === 'string'
                    ? JSON.parse(scoreData.factors)
                    : scoreData.factors;

                // Convert object to array format
                if (typeof parsedFactors === 'object' && !Array.isArray(parsedFactors)) {
                    factors = Object.entries(parsedFactors).map(([name, value]) => ({
                        name: name.replace(/_/g, ' ').toUpperCase(),
                        value: value,
                        impact: value > 0.7 ? 'High' : value > 0.4 ? 'Medium' : 'Low'
                    })).filter(f => f.value > 0);
                } else if (Array.isArray(parsedFactors)) {
                    factors = parsedFactors;
                }
            } catch (e) {
                console.error('Error parsing factors:', e);
                factors = [];
            }
        }

        res.json({
            success: true,
            data: {
                score: scoreData.score,
                level: scoreData.level,
                factors: factors,
                last_updated: scoreData.calculated_at
            }
        });
    } catch (error) {
        console.error('Error fetching safety score:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching safety score',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/tourists/verify/:hash
 * @desc    Verify a tourist registration on the blockchain
 * @access  Private
 */
router.get('/verify/:hash', authenticateToken, async (req, res) => {
    try {
        const { hash } = req.params;
        const result = tourismBlockchain.verifyTransaction(hash);

        if (result.valid) {
            res.json({ success: true, verified: true, data: result });
        } else {
            res.json({ success: true, verified: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Verification error', error: error.message });
    }
});

/**
 * @route   GET /api/tourists/blockchain/status
 * @desc    Get blockchain health status
 * @access  Private
 */
router.get('/blockchain/status', authenticateToken, async (req, res) => {
    try {
        const status = tourismBlockchain.getChainStatus();
        res.json({ success: true, data: status });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Blockchain status error', error: error.message });
    }
});

module.exports = router;
