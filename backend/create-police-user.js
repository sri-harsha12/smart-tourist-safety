// Quick script to create a police user via API
// Run this with: node create-police-user.js

const axios = require('axios');
const bcrypt = require('bcryptjs');

async function createPoliceUser() {
    try {
        const API_URL = 'http://localhost:5000/api';

        // Hash the password
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create police officer
        const response = await axios.post(`${API_URL}/auth/register`, {
            username: 'officer1',
            email: 'officer@police.gov.in',
            password: password,
            name: 'Police Officer',
            phone: '+91-9999999999',
            role: 'POLICE_OFFICER'
        });

        console.log('✅ Police user created successfully!');
        console.log('Email:', 'officer@police.gov.in');
        console.log('Password:', 'password123');
        console.log('Role:', 'POLICE_OFFICER');

    } catch (error) {
        if (error.response?.status === 409) {
            console.log('ℹ️ User already exists. Try logging in with:');
            console.log('Email: officer@police.gov.in');
            console.log('Password: password123');
        } else {
            console.error('❌ Error:', error.response?.data || error.message);
        }
    }
}

createPoliceUser();
