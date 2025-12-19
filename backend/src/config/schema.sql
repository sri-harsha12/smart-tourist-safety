-- Tourist Safety System Database Schema
-- PostgreSQL 14+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS risk_assessments CASCADE;
DROP TABLE IF EXISTS geofences CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS tourists CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table (Police, Tourism Officials, System Admins)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('SYSTEM_ADMIN', 'POLICE_OFFICER', 'TOURISM_OFFICIAL', 'FIELD_AGENT')),
    full_name VARCHAR(255),
    designation VARCHAR(100),
    department VARCHAR(100),
    phone VARCHAR(20),
    active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tourists table
CREATE TABLE tourists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blockchain_hash VARCHAR(255) UNIQUE,
    name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100) NOT NULL,
    passport_number VARCHAR(100) UNIQUE,
    aadhaar_number VARCHAR(12),
    age INTEGER,
    gender VARCHAR(20),
    email VARCHAR(255),
    phone VARCHAR(20),
    arrival_date DATE NOT NULL,
    departure_date DATE NOT NULL,
    accommodation TEXT,
    emergency_contacts JSONB,
    itinerary JSONB,
    kyc_verified BOOLEAN DEFAULT false,
    risk_score INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DEPARTED', 'FLAGGED', 'EMERGENCY')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alerts table
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tourist_id UUID REFERENCES tourists(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('SOS', 'PANIC_BUTTON', 'MEDICAL_EMERGENCY', 'THEFT', 'LOST', 'LOCATION_ANOMALY', 'INACTIVITY', 'ROUTE_DEVIATION', 'GEOFENCE_VIOLATION', 'BEHAVIOR_ANOMALY', 'MANUAL')),
    severity VARCHAR(20) DEFAULT 'MEDIUM' CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    description TEXT,
    location JSONB,
    status VARCHAR(50) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INVESTIGATING', 'RESOLVED', 'FALSE_ALARM')),
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    resolved_at TIMESTAMP,
    resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    resolution_notes TEXT,
    risk_factors JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Locations table (GPS tracking history)
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    accuracy DECIMAL(10, 2),
    altitude DECIMAL(10, 2),
    speed DECIMAL(10, 2),
    heading DECIMAL(5, 2),
    address TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Geofences table (High-risk zones, restricted areas)
CREATE TABLE geofences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) CHECK (type IN ('HIGH_RISK', 'RESTRICTED', 'SAFE_ZONE', 'TOURIST_SPOT')),
    coordinates JSONB NOT NULL,
    radius DECIMAL(10, 2),
    description TEXT,
    risk_level INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Risk Assessments table (AI-generated risk scores)
CREATE TABLE risk_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
    risk_score INTEGER NOT NULL,
    risk_factors JSONB,
    assessment_type VARCHAR(50) CHECK (assessment_type IN ('LOCATION', 'BEHAVIOR', 'ITINERARY', 'COMPREHENSIVE')),
    confidence_score DECIMAL(5, 2),
    recommendations TEXT,
    assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
    alert_id UUID REFERENCES alerts(id) ON DELETE CASCADE,
    type VARCHAR(50) CHECK (type IN ('EMAIL', 'SMS', 'PUSH', 'WEBSOCKET')),
    recipient VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'FAILED', 'DELIVERED')),
    sent_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit Logs table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    changes JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_tourists_passport ON tourists(passport_number);
CREATE INDEX idx_tourists_status ON tourists(status);
CREATE INDEX idx_tourists_arrival ON tourists(arrival_date);
CREATE INDEX idx_tourists_departure ON tourists(departure_date);

CREATE INDEX idx_alerts_tourist ON alerts(tourist_id);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_type ON alerts(type);
CREATE INDEX idx_alerts_severity ON alerts(severity);
CREATE INDEX idx_alerts_created ON alerts(created_at);

CREATE INDEX idx_locations_tourist ON locations(tourist_id);
CREATE INDEX idx_locations_timestamp ON locations(timestamp);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_status ON notifications(status);

CREATE INDEX idx_risk_assessments_tourist ON risk_assessments(tourist_id);
CREATE INDEX idx_risk_assessments_score ON risk_assessments(risk_score);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tourists_updated_at BEFORE UPDATE ON tourists
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_alerts_updated_at BEFORE UPDATE ON alerts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_geofences_updated_at BEFORE UPDATE ON geofences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin user (password: password123)
-- Password hash for 'password123' using bcrypt
INSERT INTO users (username, email, password_hash, role, full_name, designation, department, phone, active)
VALUES (
    'admin',
    'admin@touristsafety.gov.in',
    '$2a$10$YourHashWillBeHere',
    'SYSTEM_ADMIN',
    'System Administrator',
    'Admin',
    'Command Center',
    '+919999999999',
    true
) ON CONFLICT (username) DO NOTHING;

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO tourist_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO tourist_admin;

-- Success message
SELECT 'Database schema created successfully!' AS status;
