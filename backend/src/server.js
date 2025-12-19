const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const rateLimit = require('express-rate-limit');

// Load environment variables
dotenv.config();

// Import routes
const touristRoutes = require('./routes/tourist.routes');
const alertRoutes = require('./routes/alert.routes');
const locationRoutes = require('./routes/location.routes');
const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const navigationRoutes = require('./routes/navigation.routes');
const emergencyRoutes = require('./routes/emergency.routes');
const safetyRoutes = require('./routes/safety.routes');
const geofenceRoutes = require('./routes/geofence.routes');
const soloRoutes = require('./routes/solo.routes');
const volunteerRoutes = require('./routes/volunteer.routes');
const groupRoutes = require('./routes/group.routes');

// Start Solo Scheduler
const soloScheduler = require('./services/soloScheduler');
soloScheduler.start();

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ['GET', 'POST']
    }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS),
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Request logging
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('user-agent')
    });
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tourists', touristRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/navigation', navigationRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/safety', safetyRoutes);
app.use('/api/geofence', geofenceRoutes);
app.use('/api/solo', soloRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/groups', groupRoutes);

// WebSocket connection handling
io.on('connection', (socket) => {
    logger.info(`New WebSocket connection: ${socket.id}`);

    socket.on('subscribe_tourist', (touristId) => {
        socket.join(`tourist_${touristId}`);
        logger.info(`Socket ${socket.id} subscribed to tourist ${touristId}`);
    });

    socket.on('subscribe_dashboard', () => {
        socket.join('dashboard');
        logger.info(`Socket ${socket.id} subscribed to dashboard`);
    });

    socket.on('disconnect', () => {
        logger.info(`Socket disconnected: ${socket.id}`);
    });
});

// Make io accessible to routes
app.set('io', io);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    logger.error('Unhandled Promise Rejection:', err);
    server.close(() => process.exit(1));
});

module.exports = { app, io };
