-- Add unsafe_zone_reports table for crowdsourced safety data

CREATE TABLE IF NOT EXISTS unsafe_zone_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tourist_id UUID REFERENCES tourists(id) ON DELETE SET NULL,
    location JSONB NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('suspicious_activity', 'harassment', 'theft', 'poor_lighting', 'unsafe_area', 'other')),
    description TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected', 'resolved')),
    verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_unsafe_reports_location ON unsafe_zone_reports USING GIN (location);
CREATE INDEX idx_unsafe_reports_type ON unsafe_zone_reports(type);
CREATE INDEX idx_unsafe_reports_severity ON unsafe_zone_reports(severity);
CREATE INDEX idx_unsafe_reports_status ON unsafe_zone_reports(status);
CREATE INDEX idx_unsafe_reports_created ON unsafe_zone_reports(created_at);

-- Create trigger for updated_at
CREATE TRIGGER update_unsafe_reports_updated_at BEFORE UPDATE ON unsafe_zone_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Success message
SELECT 'Unsafe zone reports table created successfully!' AS status;
