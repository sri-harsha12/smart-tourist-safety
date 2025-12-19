-- Create Police User for Dashboard Access
-- Run this in your PostgreSQL database

-- First, ensure the users table exists
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create a police officer account
-- Password: password123 (hashed with bcrypt)
INSERT INTO users (email, password, name, role)
VALUES (
    'officer@police.gov.in',
    '$2b$10$YourHashedPasswordHere',  -- You'll need to hash this
    'Police Officer',
    'POLICE_OFFICER'
)
ON CONFLICT (email) DO UPDATE SET
    role = 'POLICE_OFFICER';

-- Create a police admin account
INSERT INTO users (email, password, name, role)
VALUES (
    'admin@police.gov.in',
    '$2b$10$YourHashedPasswordHere',  -- You'll need to hash this
    'Police Admin',
    'POLICE_ADMIN'
)
ON CONFLICT (email) DO UPDATE SET
    role = 'POLICE_ADMIN';

-- Verify users were created
SELECT id, email, name, role FROM users WHERE role LIKE 'POLICE%';
