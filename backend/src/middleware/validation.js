const Joi = require('joi');

/**
 * Validation middleware for tourist registration
 */
const validateTourist = (req, res, next) => {
    const schema = Joi.object({
        blockchainHash: Joi.string().required(),
        name: Joi.string().min(2).max(255).required(),
        nationality: Joi.string().min(2).max(100).required(),
        passportNumber: Joi.string().max(100),
        aadhaarNumber: Joi.string().length(12).pattern(/^[0-9]+$/),
        age: Joi.number().integer().min(1).max(150),
        gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER'),
        email: Joi.string().email(),
        phone: Joi.string().pattern(/^[+]?[0-9]{10,15}$/),
        arrivalDate: Joi.date().required(),
        departureDate: Joi.date().greater(Joi.ref('arrivalDate')).required(),
        accommodation: Joi.string().max(500),
        emergencyContacts: Joi.array().items(
            Joi.object({
                name: Joi.string().required(),
                relationship: Joi.string().required(),
                phone: Joi.string().pattern(/^[+]?[0-9]{10,15}$/).required(),
                email: Joi.string().email()
            })
        ).min(1).required()
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: error.details.map(detail => detail.message)
        });
    }

    next();
};

/**
 * Validation middleware for location updates
 */
const validateLocation = (req, res, next) => {
    const schema = Joi.object({
        touristId: Joi.string().uuid().required(),
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
        accuracy: Joi.number().min(0),
        altitude: Joi.number(),
        speed: Joi.number().min(0),
        heading: Joi.number().min(0).max(360),
        address: Joi.string().max(500)
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: error.details.map(detail => detail.message)
        });
    }

    next();
};

/**
 * Validation middleware for alert creation
 */
const validateAlert = (req, res, next) => {
    const schema = Joi.object({
        touristId: Joi.string().uuid().required(),
        type: Joi.string().valid(
            'PANIC_BUTTON',
            'LOCATION_ANOMALY',
            'INACTIVITY',
            'ROUTE_DEVIATION',
            'GEOFENCE_VIOLATION',
            'BEHAVIOR_ANOMALY',
            'MANUAL'
        ).required(),
        severity: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
        description: Joi.string().max(1000),
        location: Joi.object({
            latitude: Joi.number().required(),
            longitude: Joi.number().required(),
            address: Joi.string()
        }).required(),
        riskFactors: Joi.array().items(Joi.string())
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: error.details.map(detail => detail.message)
        });
    }

    next();
};

module.exports = {
    validateTourist,
    validateLocation,
    validateAlert
};
