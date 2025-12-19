-- Quick Demo Data Setup
-- Run this in your PostgreSQL database

-- First, let's check if admin user exists and what their password hash is
SELECT username, email, role, password_hash FROM users WHERE username = 'admin';

-- If admin doesn't exist or you want to create a new test user, run this:
-- Password: password123 (already hashed)
INSERT INTO users (username, email, password_hash, role, full_name, designation, department, phone, active)
VALUES (
    'testadmin',
    'testadmin@test.com',
    '$2a$10$YourHashedPasswordHere',  -- You'll need to generate this
    'SYSTEM_ADMIN',
    'Test Administrator',
    'Admin',
    'Command Center',
    '+919999999999',
    true
) ON CONFLICT (username) DO NOTHING;

-- Add some demo tourists
INSERT INTO tourists (name, nationality, passport_number, phone, email, arrival_date, departure_date, status, risk_score)
VALUES 
    ('John Smith', 'United States', 'US789456123', '+919876543210', 'john@email.com', '2024-12-01', '2024-12-20', 'ACTIVE', 25),
    ('Emma Johnson', 'United Kingdom', 'UK456789012', '+919876543211', 'emma@email.com', '2024-12-02', '2024-12-15', 'ACTIVE', 15),
    ('Hans Mueller', 'Germany', 'DE123456789', '+919876543212', 'hans@email.com', '2024-12-03', '2024-12-25', 'ACTIVE', 30),
    ('Yuki Tanaka', 'Japan', 'JP987654321', '+919876543213', 'yuki@email.com', '2024-11-28', '2024-12-12', 'ACTIVE', 10),
    ('Sophie Martin', 'France', 'FR654321987', '+919876543214', 'sophie@email.com', '2024-12-04', '2024-12-18', 'ACTIVE', 20)
ON CONFLICT (passport_number) DO NOTHING;

-- Check the results
SELECT COUNT(*) as tourist_count FROM tourists;
SELECT name, nationality, status FROM tourists LIMIT 5;
