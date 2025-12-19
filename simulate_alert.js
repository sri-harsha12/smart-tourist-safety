const axios = require('axios');
const io = require('socket.io-client');

const BACKEND_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

// 1. Setup Socket to listen for the alert (Simulator acting as Police Dashboard)
const socket = io(SOCKET_URL);

socket.on('connect', () => {
    console.log('✅ Connected to WebSocket Server');
    socket.emit('join_dashboard'); // Join room to receive alerts
});

socket.on('alert_new', (data) => {
    console.log('\n🚨🚨🚨 ALERT RECEIVED ON DASHBOARD! 🚨🚨🚨');
    console.log('------------------------------------------------');
    console.log(`TYPE:    ${data.type}`);
    console.log(`MESSAGE: ${data.description}`);
    console.log(`SEVERITY:${data.severity}`);
    console.log(`TOURIST: ${data.touristId}`);
    console.log('------------------------------------------------\n');
    console.log('🎉 DEMO SUCCESSFUL! Check your displayed Dashboard now.');
    process.exit(0);
});

async function runDemo() {
    console.log('🚀 Starting AI Alert Simulation...');

    try {
        // 2. Register a temporary tourist
        const passportNum = `DEMO-${Math.floor(Math.random() * 10000)}`;
        console.log(`\n📋 Registering Demo Tourist (Passport: ${passportNum})...`);

        const registerRes = await axios.post(`${BACKEND_URL}/tourists/register`, {
            name: "AI Test Subject",
            passportNumber: passportNum,
            nationality: "DemoLand",
            email: "demo@test.com",
            phone: "1234567890",
            emergencyContacts: [{ name: "Mom", phone: "911" }]
        });

        const token = registerRes.data.token;
        const touristId = registerRes.data.data.id;
        console.log(`✅ Registered! ID: ${touristId}`);

        // 3. Send "Normal" Location (Start point)
        console.log('\n📍 Sending START Location (Delhi)...');
        await axios.post(`${BACKEND_URL}/location/update`, {
            latitude: 28.6139,
            longitude: 77.2090,
            accuracy: 10
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Location 1 sent.');

        // Wait a bit
        await new Promise(r => setTimeout(r, 1000));

        // 4. Send "Anomaly" Location (Sudden jump to Mumbai in 1 second!)
        // This triggers "Sudden Movement/Speed" anomaly in AI Engine
        console.log('\n🚀 Sending JUMP Location (Mumbai - 1000km away)...');
        console.log('⏳ Waiting for AI to process and trigger alert...');

        await axios.post(`${BACKEND_URL}/location/update`, {
            latitude: 19.0760,
            longitude: 72.8777,
            accuracy: 10,
            timestamp: new Date().toISOString()
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

    } catch (error) {
        console.error('❌ Error running demo:', error.response ? error.response.data : error.message);
        process.exit(1);
    }
}

// Give socket time to connect
setTimeout(runDemo, 1000);
