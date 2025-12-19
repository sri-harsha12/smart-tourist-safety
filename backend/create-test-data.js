// Create sample test data for the dashboard
const db = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function createTestData() {
    try {
        console.log('Creating test data...\n');

        // 1. Create sample tourists
        console.log('📝 Creating sample tourists...');

        const tourists = [
            {
                name: 'John Smith',
                nationality: 'USA',
                passport: 'US123456789',
                email: 'john.smith@email.com',
                phone: '+1-555-0101',
                blockchain_hash: 'hash_' + Date.now() + '_1'
            },
            {
                name: 'Maria Garcia',
                nationality: 'Spain',
                passport: 'ES987654321',
                email: 'maria.garcia@email.com',
                phone: '+34-600-123456',
                blockchain_hash: 'hash_' + Date.now() + '_2'
            },
            {
                name: 'Yuki Tanaka',
                nationality: 'Japan',
                passport: 'JP456789123',
                email: 'yuki.tanaka@email.com',
                phone: '+81-90-1234-5678',
                blockchain_hash: 'hash_' + Date.now() + '_3'
            }
        ];

        const touristIds = [];
        for (const tourist of tourists) {
            const result = await db.query(`
                INSERT INTO tourists (
                    blockchain_hash, name, nationality, passport_number, 
                    email, phone, arrival_date, departure_date, status
                )
                VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW() + INTERVAL '7 days', 'ACTIVE')
                RETURNING id
            `, [
                tourist.blockchain_hash,
                tourist.name,
                tourist.nationality,
                tourist.passport,
                tourist.email,
                tourist.phone
            ]);
            touristIds.push(result.rows[0].id);
            console.log(`  ✅ Created tourist: ${tourist.name}`);
        }

        // 2. Create sample alerts
        console.log('\n🚨 Creating sample alerts...');

        const alerts = [
            {
                tourist_id: touristIds[0],
                type: 'SOS',
                severity: 'CRITICAL',
                description: 'Emergency SOS button pressed',
                location: JSON.stringify({ latitude: 28.6139, longitude: 77.2090 })
            },
            {
                tourist_id: touristIds[1],
                type: 'LOCATION_ANOMALY',
                severity: 'HIGH',
                description: 'Unusual location pattern detected',
                location: JSON.stringify({ latitude: 19.0760, longitude: 72.8777 })
            },
            {
                tourist_id: touristIds[2],
                type: 'INACTIVITY',
                severity: 'MEDIUM',
                description: 'No activity detected for 6 hours',
                location: JSON.stringify({ latitude: 12.9716, longitude: 77.5946 })
            }
        ];

        for (const alert of alerts) {
            await db.query(`
                INSERT INTO alerts (tourist_id, type, severity, description, location, status)
                VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
            `, [
                alert.tourist_id,
                alert.type,
                alert.severity,
                alert.description,
                alert.location
            ]);
            console.log(`  ✅ Created alert: ${alert.type}`);
        }

        // 3. Create sample locations
        console.log('\n📍 Creating sample location history...');

        for (const touristId of touristIds) {
            // Create 5 location points for each tourist
            for (let i = 0; i < 5; i++) {
                await db.query(`
                    INSERT INTO locations (tourist_id, latitude, longitude, timestamp)
                    VALUES ($1, $2, $3, NOW() - INTERVAL '${i} hours')
                `, [
                    touristId,
                    28.6 + (Math.random() * 0.1),
                    77.2 + (Math.random() * 0.1)
                ]);
            }
            console.log(`  ✅ Created location history for tourist`);
        }

        // 4. Create sample safety scores
        console.log('\n🛡️ Creating sample safety scores...');

        const scores = [
            { tourist_id: touristIds[0], score: 45, level: 'HIGH' },
            { tourist_id: touristIds[1], score: 72, level: 'MEDIUM' },
            { tourist_id: touristIds[2], score: 88, level: 'SAFE' }
        ];

        for (const scoreData of scores) {
            await db.query(`
                INSERT INTO safety_scores (tourist_id, score, level, factors)
                VALUES ($1, $2, $3, $4)
            `, [
                scoreData.tourist_id,
                scoreData.score,
                scoreData.level,
                JSON.stringify({ location_risk: 0.3, time_risk: 0.2 })
            ]);
            console.log(`  ✅ Created safety score: ${scoreData.level}`);
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ Test data created successfully!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n📊 Summary:');
        console.log(`  • ${tourists.length} tourists created`);
        console.log(`  • ${alerts.length} alerts created`);
        console.log(`  • ${touristIds.length * 5} location points created`);
        console.log(`  • ${scores.length} safety scores created`);
        console.log('\n🌐 Refresh your dashboard to see the data!');
        console.log('   Dashboard: http://localhost:5173');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Error creating test data:', error.message);
        console.error('\nMake sure:');
        console.error('1. Docker databases are running');
        console.error('2. Backend server has initialized the database');
        console.error('3. All tables exist');
        process.exit(1);
    }
}

createTestData();
