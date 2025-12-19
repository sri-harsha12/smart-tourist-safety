const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// Demo tourists data
const demoTourists = [
    {
        name: 'John Smith',
        nationality: 'United States',
        passportNumber: 'US789456123',
        phone: '+919876543210',
        email: 'john.smith@email.com',
        emergencyContacts: [
            { name: 'Mary Smith', relationship: 'Wife', phone: '+1234567890', email: 'mary@email.com' }
        ],
        arrivalDate: '2024-12-01',
        departureDate: '2024-12-20',
        blockchainHash: '0xabc1237890123456789012345678901234567890'
    },
    {
        name: 'Emma Johnson',
        nationality: 'United Kingdom',
        passportNumber: 'UK456789012',
        phone: '+919876543211',
        email: 'emma.j@email.com',
        emergencyContacts: [
            { name: 'David Johnson', relationship: 'Husband', phone: '+44123456789', email: 'david@email.com' }
        ],
        arrivalDate: '2024-12-02',
        departureDate: '2024-12-15',
        blockchainHash: '0xdef4561234567890123456789012345678901234'
    },
    {
        name: 'Hans Mueller',
        nationality: 'Germany',
        passportNumber: 'DE123456789',
        phone: '+919876543212',
        email: 'hans.m@email.com',
        emergencyContacts: [
            { name: 'Anna Mueller', relationship: 'Sister', phone: '+49123456789', email: 'anna@email.com' }
        ],
        arrivalDate: '2024-12-03',
        departureDate: '2024-12-25',
        blockchainHash: '0xghi7890123456789012345678901234567890123'
    },
    {
        name: 'Yuki Tanaka',
        nationality: 'Japan',
        passportNumber: 'JP987654321',
        phone: '+919876543213',
        email: 'yuki.t@email.com',
        emergencyContacts: [
            { name: 'Hiroshi Tanaka', relationship: 'Father', phone: '+81123456789', email: 'hiroshi@email.com' }
        ],
        arrivalDate: '2024-11-28',
        departureDate: '2024-12-12',
        blockchainHash: '0xjkl0123456789012345678901234567890123456'
    },
    {
        name: 'Sophie Martin',
        nationality: 'France',
        passportNumber: 'FR654321987',
        phone: '+919876543214',
        email: 'sophie.m@email.com',
        emergencyContacts: [
            { name: 'Pierre Martin', relationship: 'Brother', phone: '+33123456789', email: 'pierre@email.com' }
        ],
        arrivalDate: '2024-12-04',
        departureDate: '2024-12-18',
        blockchainHash: '0xmno345678901234567890123456789012345678'
    }
];

async function seedDemoData() {
    try {
        console.log('🌱 Starting demo data seeding...\n');

        // 1. Login as admin
        console.log('🔑 Logging in as admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username: 'admin',
            password: 'password123'  // Updated to match actual password
        });
        const token = loginRes.data.data.token;
        console.log('✅ Logged in successfully\n');

        // 2. Create demo tourists
        console.log('👥 Creating demo tourists...');
        const createdTourists = [];

        for (const tourist of demoTourists) {
            try {
                const response = await axios.post(`${API_URL}/tourists/register`, tourist, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                createdTourists.push(response.data.data);
                console.log(`✅ Created: ${tourist.name} (${tourist.nationality})`);
            } catch (error) {
                if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
                    console.log(`⚠️  Skipped: ${tourist.name} (already exists)`);
                } else {
                    console.error(`❌ Error creating ${tourist.name}:`, error.response?.data?.message || error.message);
                }
            }
        }

        console.log(`\n✅ Created ${createdTourists.length} tourists\n`);

        // 3. Create sample alerts for some tourists
        console.log('🚨 Creating sample alerts...');

        const sampleAlerts = [
            {
                touristId: createdTourists[0]?.id,
                type: 'MEDICAL_EMERGENCY',
                severity: 'HIGH',
                description: 'Tourist reported feeling unwell, possible food poisoning',
                location: {
                    latitude: 28.6139,
                    longitude: 77.2090,
                    address: 'India Gate, New Delhi'
                }
            },
            {
                touristId: createdTourists[1]?.id,
                type: 'LOST',
                severity: 'MEDIUM',
                description: 'Tourist lost in crowded market area',
                location: {
                    latitude: 19.0760,
                    longitude: 72.8777,
                    address: 'Colaba Causeway, Mumbai'
                }
            },
            {
                touristId: createdTourists[2]?.id,
                type: 'THEFT',
                severity: 'HIGH',
                description: 'Wallet and passport stolen from hotel room',
                location: {
                    latitude: 12.9716,
                    longitude: 77.5946,
                    address: 'MG Road, Bangalore'
                }
            }
        ];

        for (const alert of sampleAlerts) {
            if (alert.touristId) {
                try {
                    await axios.post(`${API_URL}/alerts`, alert, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    console.log(`✅ Created alert: ${alert.type} for tourist`);
                } catch (error) {
                    console.error(`❌ Error creating alert:`, error.response?.data?.message || error.message);
                }
            }
        }

        console.log('\n🎉 Demo data seeding completed successfully!');
        console.log('\n📊 Summary:');
        console.log(`   - Tourists: ${demoTourists.length}`);
        console.log(`   - Alerts: ${sampleAlerts.length}`);
        console.log('\n✨ Your dashboard is now populated with demo data!');
        console.log('🌐 Open http://localhost:5173 to view the dashboard\n');

    } catch (error) {
        console.error('\n❌ Seeding failed:', error.response?.data?.message || error.message);
        if (error.response?.status === 401) {
            console.log('\n💡 Tip: Make sure the admin user exists with username "admin" and password "admin123"');
        }
    }
}

seedDemoData();
