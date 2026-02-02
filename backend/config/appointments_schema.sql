-- Appointments Table Migration
-- Add this to extend the MedHel database with appointment scheduling functionality

CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    reminder_sent_24h BOOLEAN DEFAULT false,
    reminder_sent_1h BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_datetime ON appointments(appointment_date, appointment_time);

-- Add constraint to prevent scheduling appointments in the past
-- Note: This is enforced in application logic as well
ALTER TABLE appointments ADD CONSTRAINT check_future_appointment 
    CHECK (appointment_date >= CURRENT_DATE);

-- Comments for documentation
COMMENT ON TABLE appointments IS 'Stores scheduled appointments between users and their doctors';
COMMENT ON COLUMN appointments.status IS 'Appointment status: scheduled, completed, or cancelled';
COMMENT ON COLUMN appointments.reminder_sent_24h IS 'Flag to track if 24-hour reminder was sent';
COMMENT ON COLUMN appointments.reminder_sent_1h IS 'Flag to track if 1-hour reminder was sent';
