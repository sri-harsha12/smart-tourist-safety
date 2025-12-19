const db = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function resetAdminPassword() {
    try {
        console.log('🔐 Resetting admin password...\n');

        // New password
        const newPassword = 'password123';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        // Update admin user
        const result = await db.query(
            'UPDATE users SET password_hash = $1 WHERE username = $2 RETURNING username, email, role',
            [passwordHash, 'admin']
        );

        if (result.rows.length > 0) {
            console.log('✅ Admin password reset successfully!');
            console.log('\n📋 New Login Credentials:');
            console.log('   Username: admin');
            console.log('   Password: password123');
            console.log('\n🌐 Dashboard: http://localhost:5173');
            console.log('\n✨ You can now run: node seed-demo-data.js\n');
        } else {
            console.log('❌ Admin user not found!');
            console.log('💡 Run: node create-admin.js first\n');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

resetAdminPassword();
