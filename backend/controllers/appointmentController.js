const db = require('../config/db');

// Create a new appointment
const createAppointment = async (req, res) => {
    const { doctor_id, appointment_date, appointment_time, reason } = req.body;
    const userId = req.user.id;

    try {
        // Validate that the appointment is in the future
        const appointmentDateTime = new Date(`${appointment_date}T${appointment_time}`);
        const now = new Date();

        if (appointmentDateTime <= now) {
            return res.status(400).json({ error: 'Appointment must be scheduled for a future date and time' });
        }

        // Verify that the doctor exists and belongs to the user
        const doctorCheck = await db.query(
            'SELECT id FROM doctors WHERE id = $1 AND user_id = $2',
            [doctor_id, userId]
        );

        if (doctorCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        // Create the appointment
        const result = await db.query(
            `INSERT INTO appointments 
            (user_id, doctor_id, appointment_date, appointment_time, reason, status)
            VALUES ($1, $2, $3, $4, $5, 'scheduled')
            RETURNING *`,
            [userId, doctor_id, appointment_date, appointment_time, reason || null]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating appointment:', error);
        res.status(500).json({ error: 'Failed to create appointment' });
    }
};

// Get all appointments for the current user
const getAllAppointments = async (req, res) => {
    const userId = req.user.id;
    const { status } = req.query;

    try {
        let query = `
            SELECT 
                a.*,
                d.name as doctor_name,
                d.specialty as doctor_specialty,
                d.hospital as doctor_hospital,
                d.phone as doctor_phone,
                d.email as doctor_email,
                d.address as doctor_address
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.user_id = $1
        `;
        const params = [userId];

        if (status) {
            query += ` AND a.status = $2`;
            params.push(status);
        }

        query += ` ORDER BY a.appointment_date ASC, a.appointment_time ASC`;

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
};

// Get upcoming appointments (scheduled, future dates only)
const getUpcomingAppointments = async (req, res) => {
    const userId = req.user.id;

    try {
        const result = await db.query(
            `SELECT 
                a.*,
                d.name as doctor_name,
                d.specialty as doctor_specialty,
                d.hospital as doctor_hospital,
                d.phone as doctor_phone
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.user_id = $1 
                AND a.status = 'scheduled'
                AND (a.appointment_date > CURRENT_DATE 
                     OR (a.appointment_date = CURRENT_DATE AND a.appointment_time > CURRENT_TIME))
            ORDER BY a.appointment_date ASC, a.appointment_time ASC`,
            [userId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching upcoming appointments:', error);
        res.status(500).json({ error: 'Failed to fetch upcoming appointments' });
    }
};

// Get appointments for a specific doctor
const getAppointmentsByDoctor = async (req, res) => {
    const { doctorId } = req.params;
    const userId = req.user.id;

    try {
        const result = await db.query(
            `SELECT 
                a.*,
                d.name as doctor_name,
                d.specialty as doctor_specialty
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.doctor_id = $1 AND a.user_id = $2
            ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
            [doctorId, userId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching doctor appointments:', error);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
};

// Update an appointment (reschedule)
const updateAppointment = async (req, res) => {
    const { id } = req.params;
    const { appointment_date, appointment_time, reason, status } = req.body;
    const userId = req.user.id;

    try {
        // Verify appointment belongs to user
        const appointmentCheck = await db.query(
            'SELECT id FROM appointments WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        if (appointmentCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        // If updating date/time, validate it's in the future
        if (appointment_date && appointment_time) {
            const appointmentDateTime = new Date(`${appointment_date}T${appointment_time}`);
            const now = new Date();

            if (appointmentDateTime <= now) {
                return res.status(400).json({ error: 'Appointment must be scheduled for a future date and time' });
            }
        }

        // Build update query dynamically
        const updates = [];
        const params = [];
        let paramCount = 1;

        if (appointment_date) {
            updates.push(`appointment_date = $${paramCount++}`);
            params.push(appointment_date);
        }
        if (appointment_time) {
            updates.push(`appointment_time = $${paramCount++}`);
            params.push(appointment_time);
        }
        if (reason !== undefined) {
            updates.push(`reason = $${paramCount++}`);
            params.push(reason);
        }
        if (status) {
            updates.push(`status = $${paramCount++}`);
            params.push(status);
        }

        // Reset reminder flags if rescheduling
        if (appointment_date || appointment_time) {
            updates.push(`reminder_sent_24h = false`);
            updates.push(`reminder_sent_1h = false`);
        }

        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        params.push(id, userId);

        const query = `
            UPDATE appointments 
            SET ${updates.join(', ')}
            WHERE id = $${paramCount++} AND user_id = $${paramCount++}
            RETURNING *
        `;

        const result = await db.query(query, params);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({ error: 'Failed to update appointment' });
    }
};

// Cancel an appointment (soft delete via status)
const cancelAppointment = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const result = await db.query(
            `UPDATE appointments 
            SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 AND user_id = $2
            RETURNING *`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        res.json({ message: 'Appointment cancelled successfully', appointment: result.rows[0] });
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        res.status(500).json({ error: 'Failed to cancel appointment' });
    }
};

// Get appointments needing reminders (used by notification service)
const getAppointmentsNeedingReminders = async () => {
    try {
        const now = new Date();
        const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);

        // Get appointments needing 24h reminder
        const reminders24h = await db.query(
            `SELECT 
                a.*,
                d.name as doctor_name,
                d.specialty as doctor_specialty,
                u.email as user_email,
                u.full_name as user_name,
                u.notification_email,
                u.notification_browser
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users u ON a.user_id = u.id
            WHERE a.status = 'scheduled'
                AND a.reminder_sent_24h = false
                AND (a.appointment_date::timestamp + a.appointment_time::interval) <= $1
                AND (a.appointment_date::timestamp + a.appointment_time::interval) > NOW()`,
            [in24Hours]
        );

        // Get appointments needing 1h reminder
        const reminders1h = await db.query(
            `SELECT 
                a.*,
                d.name as doctor_name,
                d.specialty as doctor_specialty,
                u.email as user_email,
                u.full_name as user_name,
                u.notification_email,
                u.notification_browser
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users u ON a.user_id = u.id
            WHERE a.status = 'scheduled'
                AND a.reminder_sent_1h = false
                AND (a.appointment_date::timestamp + a.appointment_time::interval) <= $1
                AND (a.appointment_date::timestamp + a.appointment_time::interval) > NOW()`,
            [in1Hour]
        );

        return {
            reminders24h: reminders24h.rows,
            reminders1h: reminders1h.rows
        };
    } catch (error) {
        console.error('Error fetching appointments for reminders:', error);
        return { reminders24h: [], reminders1h: [] };
    }
};

// Mark reminder as sent
const markReminderSent = async (appointmentId, reminderType) => {
    const field = reminderType === '24h' ? 'reminder_sent_24h' : 'reminder_sent_1h';

    try {
        await db.query(
            `UPDATE appointments SET ${field} = true WHERE id = $1`,
            [appointmentId]
        );
    } catch (error) {
        console.error(`Error marking ${reminderType} reminder as sent:`, error);
    }
};

module.exports = {
    createAppointment,
    getAllAppointments,
    getUpcomingAppointments,
    getAppointmentsByDoctor,
    updateAppointment,
    cancelAppointment,
    getAppointmentsNeedingReminders,
    markReminderSent
};
