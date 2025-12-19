const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function createAdminUser() {
    try {
        console.log('👤 Creating admin user...\n');

        const adminUser = {
            username: 'admin',
            email: 'admin@touristsafety.gov.in',
            password: 'password123',
            role: 'SYSTEM_ADMIN',
            fullName: 'System Administrator',
            designation: 'Admin',
            department: 'Command Center',
            phone: '+919999999999'
        };

        const response = await axios.post(`${API_URL}/auth/register`, adminUser);

        console.log('✅ Admin user created successfully!');
        console.log('\n📋 Login Credentials:');
        console.log('   Username: admin');
        console.log('   Password: password123');
        console.log('\n🌐 You can now login to the dashboard at http://localhost:5173\n');

    } catch (error) {
        if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
            console.log('✅ Admin user already exists!');
            console.log('\n📋 Login Credentials:');
            console.log('   Username: admin');
            console.log('   Password: password123');
            console.log('\n🌐 Dashboard: http://localhost:5173\n');
        } else {
            console.error('❌ Error:', error.response?.data?.message || error.message);
            console.log('\n💡 Make sure the backend is running on http://localhost:5000\n');
        }
    }
}

createAdminUser();
