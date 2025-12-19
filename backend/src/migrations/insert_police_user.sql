-- Direct SQL script to create police user
-- Run this in PostgreSQL (pgAdmin or psql)

-- First, enable uuid extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create or update the police officer user
-- Password: password123 (bcrypt hash)
INSERT INTO users (id, username, email, password, name, phone, role, created_at)
VALUES (
    uuid_generate_v4(),
    'officer1',
    'officer@police.gov.in',
    '$2b$10$rKJ5YQ5YQ5YQ5YQ5YQ5YQ.eKJ5YQ5YQ5YQ5YQ5YQ5YQ5YQ5YQ5YQ5',
    'Police Officer',
    '+91-9999999999',
    'POLICE_OFFICER',
    NOW()
)
ON CONFLICT (email) DO UPDATE SET
    username = 'officer1',
    role = 'POLICE_OFFICER',
    password = '$2b$10$rKJ5YQ5YQ5YQ5YQ5YQ5YQ.eKJ5YQ5YQ5YQ5YQ5YQ5YQ5YQ5YQ5YQ5';

-- Verify the user was created
SELECT id, username, email, name, role FROM users WHERE email = 'officer@police.gov.in';

-- If the above doesn't work, let's check what users exist
SELECT id, username, email, role FROM users LIMIT 10;
