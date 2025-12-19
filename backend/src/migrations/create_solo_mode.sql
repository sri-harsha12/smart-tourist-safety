-- Solo Traveller Mode Schema

-- Table to track active solo travel sessions
CREATE TABLE IF NOT EXISTS solo_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    check_in_frequency_minutes INTEGER DEFAULT 60, -- Default check every hour
    last_check_in TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    next_check_in_due TIMESTAMP NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE', -- ACTIVE, COMPLETED, ALERT_TRIGGERED
    emergency_contact_notified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table to log individual check-ins
CREATE TABLE IF NOT EXISTS check_ins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES solo_sessions(id) ON DELETE CASCADE,
    location JSONB NOT NULL, -- Snapshot of location at check-in
    check_in_method VARCHAR(50) DEFAULT 'MANUAL', -- MANUAL, AUTO_LOCATION
    notes TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for finding sessions that need alerting
CREATE INDEX IF NOT EXISTS idx_session_due ON solo_sessions(status, next_check_in_due);
