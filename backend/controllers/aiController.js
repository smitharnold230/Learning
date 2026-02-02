const db = require('../config/db');
const { generateHealthResponse } = require('../services/aiService');

const chat = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // 1. Fetch User Profile
        const userResult = await db.query(
            'SELECT full_name FROM users WHERE id = $1',
            [userId]
        );
        const user = userResult.rows[0];

        if (!user) {
            return res.status(404).json({ error: 'User profile not found. Please log in again.' });
        }

        // 2. Fetch Active Medications
        const medsResult = await db.query(
            'SELECT name, dosage, frequency FROM medicines WHERE user_id = $1 AND active = true',
            [userId]
        );

        // 3. Fetch Recent Health Logs (Last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const logsResult = await db.query(
            `SELECT log_type, blood_pressure_systolic, blood_pressure_diastolic, heart_rate, temperature, logged_at 
             FROM health_logs 
             WHERE user_id = $1 AND logged_at >= $2 
             ORDER BY logged_at DESC LIMIT 10`,
            [userId, sevenDaysAgo]
        );

        // 4. Fetch Upcoming Appointments
        const appointmentsResult = await db.query(
            `SELECT a.appointment_date, d.name as doctor_name, d.specialty 
             FROM appointments a
             JOIN doctors d ON a.doctor_id = d.id
             WHERE a.user_id = $1 AND a.status = 'scheduled' AND a.appointment_date >= CURRENT_DATE
             ORDER BY a.appointment_date ASC LIMIT 3`,
            [userId]
        );

        // Construct Context Object
        const context = {
            userName: user.full_name,
            medications: medsResult.rows,
            healthLogs: logsResult.rows,
            appointments: appointmentsResult.rows
        };

        // Generate AI Response
        const aiResponse = await generateHealthResponse(context, message);

        res.json({ response: aiResponse });

    } catch (error) {
        console.error('AI Chat Error:', error);
        res.status(500).json({ error: 'Failed to process chat request' });
    }
};

module.exports = {
    chat
};
