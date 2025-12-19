const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:5000/api';
const AUTH_URL = `${API_URL}/auth`;
const ALERTS_URL = `${API_URL}/alerts`;

// Temporary Admin Credentials
const SIM_USER = {
    username: `sim_admin_${Date.now()}`,
    email: `sim_${Date.now()}@test.com`,
    password: 'password123',
    role: 'POLICE_ADMIN',
    fullName: 'Simulation Admin',
    designation: 'Tester',
    department: 'IT',
    phone: '1234567890'
};

async function simulatePanic() {
    try {
        console.log('🚨 Starting Panic Simulation...');
        console.log('Backend URL:', API_URL);

        // 1. Register a new user
        console.log('\n📝 Registering temporary admin...');
        try {
            await axios.post(`${AUTH_URL}/register`, SIM_USER);
            console.log('✅ Registered:', SIM_USER.username);
        } catch (e) {
            if (e.response?.status === 400) {
                console.log('⚠️  User already exists, proceeding to login...');
            } else {
                console.error('Registration error:', e.response?.data || e.message);
            }
        }

        // 2. Login
        console.log('\n🔑 Authenticating as:', SIM_USER.username);
        const loginRes = await axios.post(`${AUTH_URL}/login`, {
            username: SIM_USER.username,
            password: SIM_USER.password
        });

        const token = loginRes.data.data.token;
        console.log('✅ Authenticated successfully!');

        // 3. Send Alert
        console.log('\n📡 Sending SOS Signal...');

        const PANIC_ALERT = {
            touristId: null, // Anonymous alert for simulation
            type: 'SOS',
            severity: 'CRITICAL',
            description: `PANIC BUTTON PRESSED! Tourist in danger at ${new Date().toLocaleTimeString()}`,
            location: {
                latitude: 28.6129 + (Math.random() - 0.5) * 0.01,
                longitude: 77.2295 + (Math.random() - 0.5) * 0.01,
                address: 'India Gate Area, New Delhi'
            }
        };

        const alertRes = await axios.post(ALERTS_URL, PANIC_ALERT, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('\n✅ SOS SENT SUCCESSFULLY!');
        console.log('═══════════════════════════════════');
        console.log('Alert ID:', alertRes.data.data.id);
        console.log('Type:', alertRes.data.data.type);
        console.log('Severity:', alertRes.data.data.severity);
        console.log('Message:', PANIC_ALERT.description);
        console.log('═══════════════════════════════════');
        console.log('\n👀 CHECK YOUR DASHBOARD NOW!');
        console.log('   - Look for a red popup notification');
        console.log('   - Check the notification bell icon');
        console.log('   - View the Alerts page');

    } catch (error) {
        console.error('\n❌ Simulation Failed!');
        console.error('Error:', error.message);

        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Response:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('No response received from server.');
            console.error('Is the backend running on http://localhost:5000?');
        } else {
            console.error('Error details:', error);
        }
    }
}

simulatePanic();
