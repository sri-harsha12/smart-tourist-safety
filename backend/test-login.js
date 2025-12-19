const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testLogin() {
    try {
        console.log('🔍 Testing admin login...\n');
        console.log('Backend URL:', API_URL);
        console.log('Username: admin');
        console.log('Password: password123\n');

        const response = await axios.post(`${API_URL}/auth/login`, {
            username: 'admin',
            password: 'password123'
        });

        console.log('✅ Login successful!');
        console.log('\n📋 Response:');
        console.log('   User:', response.data.data.user.username);
        console.log('   Role:', response.data.data.user.role);
        console.log('   Token:', response.data.data.token.substring(0, 20) + '...');
        console.log('\n✨ Backend is working correctly!\n');

    } catch (error) {
        console.error('❌ Login failed!');

        if (error.code === 'ECONNREFUSED') {
            console.log('\n💡 Backend is NOT running!');
            console.log('   Please start the backend:');
            console.log('   cd d:\\projects\\SIH\\backend');
            console.log('   npm start\n');
        } else if (error.response) {
            console.log('\n   Status:', error.response.status);
            console.log('   Message:', error.response.data.message);
            console.log('\n💡 Check if the admin password is correct\n');
        } else {
            console.log('\n   Error:', error.message);
        }
    }
}

testLogin();
