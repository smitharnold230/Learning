const db = require('../config/db');

// Log vitals (BP, heart rate, temperature)
const logVitals = async (req, res) => {
    try {
        const { bloodPressureSystolic, bloodPressureDiastolic, heartRate, temperature } = req.body;

        // Validate at least one vital is provided
        if (!bloodPressureSystolic && !bloodPressureDiastolic && !heartRate && !temperature) {
            return res.status(400).json({ error: 'Please provide at least one vital measurement' });
        }

        const result = await db.query(
            `INSERT INTO health_logs (user_id, log_type, blood_pressure_systolic, blood_pressure_diastolic, heart_rate, temperature)
       VALUES ($1, 'vitals', $2, $3, $4, $5)
       RETURNING *`,
            [req.user.userId, bloodPressureSystolic || null, bloodPressureDiastolic || null, heartRate || null, temperature || null]
        );

        res.status(201).json({
            message: 'Vitals logged successfully',
            log: result.rows[0]
        });
    } catch (error) {
        console.error('Log vitals error:', error);
        res.status(500).json({ error: 'Server error logging vitals' });
    }
};

// Log symptoms
const logSymptoms = async (req, res) => {
    try {
        const { symptomNotes, symptomIntensity } = req.body;

        // Validate input
        if (!symptomNotes) {
            return res.status(400).json({ error: 'Please provide symptom notes' });
        }

        if (symptomIntensity && (symptomIntensity < 1 || symptomIntensity > 10)) {
            return res.status(400).json({ error: 'Symptom intensity must be between 1 and 10' });
        }

        const result = await db.query(
            `INSERT INTO health_logs (user_id, log_type, symptom_notes, symptom_intensity)
       VALUES ($1, 'symptoms', $2, $3)
       RETURNING *`,
            [req.user.userId, symptomNotes, symptomIntensity || null]
        );

        res.status(201).json({
            message: 'Symptoms logged successfully',
            log: result.rows[0]
        });
    } catch (error) {
        console.error('Log symptoms error:', error);
        res.status(500).json({ error: 'Server error logging symptoms' });
    }
};

// Get log history with optional date filtering
const getLogHistory = async (req, res) => {
    try {
        const { type, startDate, endDate, limit = 50 } = req.query;

        let query = 'SELECT * FROM health_logs WHERE user_id = $1';
        const params = [req.user.userId];
        let paramIndex = 2;

        if (type && (type === 'vitals' || type === 'symptoms')) {
            query += ` AND log_type = $${paramIndex}`;
            params.push(type);
            paramIndex++;
        }

        if (startDate) {
            query += ` AND logged_at >= $${paramIndex}`;
            params.push(startDate);
            paramIndex++;
        }

        if (endDate) {
            query += ` AND logged_at <= $${paramIndex}`;
            params.push(endDate);
            paramIndex++;
        }

        query += ` ORDER BY logged_at DESC LIMIT $${paramIndex}`;
        params.push(parseInt(limit));

        const result = await db.query(query, params);

        res.json(result.rows);
    } catch (error) {
        console.error('Get log history error:', error);
        res.status(500).json({ error: 'Server error fetching log history' });
    }
};

// Get trends for data visualization
const getTrends = async (req, res) => {
    try {
        const { days = 30 } = req.query;

        // Get vitals trends
        const vitalsResult = await db.query(
            `SELECT 
        DATE(logged_at) as date,
        AVG(blood_pressure_systolic) as avg_systolic,
        AVG(blood_pressure_diastolic) as avg_diastolic,
        AVG(heart_rate) as avg_heart_rate,
        AVG(temperature) as avg_temperature
       FROM health_logs 
       WHERE user_id = $1 
         AND log_type = 'vitals'
         AND logged_at >= CURRENT_DATE - INTERVAL '${parseInt(days)} days'
       GROUP BY DATE(logged_at)
       ORDER BY date`,
            [req.user.userId]
        );

        // Get symptom trends
        const symptomsResult = await db.query(
            `SELECT 
        DATE(logged_at) as date,
        AVG(symptom_intensity) as avg_intensity,
        COUNT(*) as symptom_count
       FROM health_logs 
       WHERE user_id = $1 
         AND log_type = 'symptoms'
         AND logged_at >= CURRENT_DATE - INTERVAL '${parseInt(days)} days'
       GROUP BY DATE(logged_at)
       ORDER BY date`,
            [req.user.userId]
        );

        res.json({
            vitals: vitalsResult.rows,
            symptoms: symptomsResult.rows
        });
    } catch (error) {
        console.error('Get trends error:', error);
        res.status(500).json({ error: 'Server error fetching trends' });
    }
};

// Get recent logs summary for dashboard
const getRecentSummary = async (req, res) => {
    try {
        // Get latest vitals
        const latestVitals = await db.query(
            `SELECT blood_pressure_systolic, blood_pressure_diastolic, heart_rate, temperature, logged_at
       FROM health_logs 
       WHERE user_id = $1 AND log_type = 'vitals'
       ORDER BY logged_at DESC
       LIMIT 1`,
            [req.user.userId]
        );

        // Get today's symptom count
        const todaySymptoms = await db.query(
            `SELECT COUNT(*) as count, AVG(symptom_intensity) as avg_intensity
       FROM health_logs 
       WHERE user_id = $1 
         AND log_type = 'symptoms'
         AND DATE(logged_at) = CURRENT_DATE`,
            [req.user.userId]
        );

        res.json({
            latestVitals: latestVitals.rows[0] || null,
            todaySymptoms: {
                count: parseInt(todaySymptoms.rows[0]?.count || 0),
                avgIntensity: parseFloat(todaySymptoms.rows[0]?.avg_intensity || 0)
            }
        });
    } catch (error) {
        console.error('Get recent summary error:', error);
        res.status(500).json({ error: 'Server error fetching summary' });
    }
};

module.exports = {
    logVitals,
    logSymptoms,
    getLogHistory,
    getTrends,
    getRecentSummary
};
