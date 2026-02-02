-- MediTrack+ Complete Database Schema
-- PostgreSQL Migration Script
-- Run this file to create all tables, indexes, and constraints

-- Enable UUID extension (optional, using SERIAL instead)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    notification_email BOOLEAN DEFAULT true,
    notification_browser BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- MEDICINES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS medicines (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100) NOT NULL,
    frequency VARCHAR(50) NOT NULL,
    time_slots TIME[] NOT NULL,
    notes TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- HEALTH LOGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS health_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    log_type VARCHAR(50) NOT NULL CHECK (log_type IN ('vitals', 'symptoms')),
    blood_pressure_systolic INTEGER,
    blood_pressure_diastolic INTEGER,
    heart_rate INTEGER,
    temperature DECIMAL(4,1),
    symptom_notes TEXT,
    symptom_intensity INTEGER CHECK (symptom_intensity IS NULL OR (symptom_intensity BETWEEN 1 AND 10)),
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- DOCTORS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS doctors (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    specialty VARCHAR(100) NOT NULL,
    hospital VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- APPOINTMENTS TABLE
-- =====================================================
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

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Medicines indexes
CREATE INDEX IF NOT EXISTS idx_medicines_user_id ON medicines(user_id);
CREATE INDEX IF NOT EXISTS idx_medicines_active ON medicines(active);

-- Health logs indexes
CREATE INDEX IF NOT EXISTS idx_health_logs_user_id ON health_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_health_logs_logged_at ON health_logs(logged_at);

-- Doctors indexes
CREATE INDEX IF NOT EXISTS idx_doctors_user_id ON doctors(user_id);
CREATE INDEX IF NOT EXISTS idx_doctors_specialty ON doctors(specialty);

-- Appointments indexes
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_datetime ON appointments(appointment_date, appointment_time);

-- =====================================================
-- HEALTH WARNINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS health_warnings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    warning_type VARCHAR(50) NOT NULL CHECK (warning_type IN ('bp_rising', 'bp_low', 'hr_elevated', 'temp_fever', 'vitals_missing')),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
    message TEXT NOT NULL,
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    acknowledged BOOLEAN DEFAULT false,
    acknowledged_at TIMESTAMP
);

-- Health warnings indexes
CREATE INDEX IF NOT EXISTS idx_health_warnings_user_id ON health_warnings(user_id);
CREATE INDEX IF NOT EXISTS idx_health_warnings_acknowledged ON health_warnings(acknowledged);
CREATE INDEX IF NOT EXISTS idx_health_warnings_detected_at ON health_warnings(detected_at);

-- =====================================================
-- CONSTRAINTS
-- =====================================================

-- Prevent scheduling appointments in the past
ALTER TABLE appointments ADD CONSTRAINT IF NOT EXISTS check_future_appointment 
    CHECK (appointment_date >= CURRENT_DATE);

-- =====================================================
-- DOCUMENTATION COMMENTS
-- =====================================================

COMMENT ON TABLE appointments IS 'Stores scheduled appointments between users and their doctors';
COMMENT ON COLUMN appointments.status IS 'Appointment status: scheduled, completed, or cancelled';
COMMENT ON COLUMN appointments.reminder_sent_24h IS 'Flag to track if 24-hour reminder was sent';
COMMENT ON COLUMN appointments.reminder_sent_1h IS 'Flag to track if 1-hour reminder was sent';

COMMENT ON TABLE health_warnings IS 'Stores detected health anomalies and trends requiring user attention';
COMMENT ON COLUMN health_warnings.warning_type IS 'Type of anomaly: bp_rising, bp_low, hr_elevated, temp_fever, vitals_missing';
COMMENT ON COLUMN health_warnings.severity IS 'Alert severity level: low, medium, high';
