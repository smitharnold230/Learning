const db = require('../config/db');

// Get all medicines for user
const getAllMedicines = async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM medicines WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.userId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Get medicines error:', error);
        res.status(500).json({ error: 'Server error fetching medicines' });
    }
};

// Get single medicine
const getMedicineById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            'SELECT * FROM medicines WHERE id = $1 AND user_id = $2',
            [id, req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Medicine not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get medicine error:', error);
        res.status(500).json({ error: 'Server error fetching medicine' });
    }
};

// Create new medicine
const createMedicine = async (req, res) => {
    try {
        const { name, dosage, frequency, timeSlots, notes } = req.body;

        // Validate input
        if (!name || !dosage || !frequency || !timeSlots || timeSlots.length === 0) {
            return res.status(400).json({ error: 'Please provide name, dosage, frequency, and at least one time slot' });
        }

        // Format time slots as PostgreSQL TIME array
        const formattedTimeSlots = timeSlots.map(time => {
            // Ensure time is in HH:MM:SS format
            if (time.length === 5) return time + ':00';
            return time;
        });

        const result = await db.query(
            'INSERT INTO medicines (user_id, name, dosage, frequency, time_slots, notes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [req.user.userId, name, dosage, frequency, formattedTimeSlots, notes || null]
        );

        res.status(201).json({
            message: 'Medicine added successfully',
            medicine: result.rows[0]
        });
    } catch (error) {
        console.error('Create medicine error:', error);
        res.status(500).json({ error: 'Server error creating medicine' });
    }
};

// Update medicine
const updateMedicine = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, dosage, frequency, timeSlots, notes, active } = req.body;

        // Check if medicine exists and belongs to user
        const existingMedicine = await db.query(
            'SELECT id FROM medicines WHERE id = $1 AND user_id = $2',
            [id, req.user.userId]
        );

        if (existingMedicine.rows.length === 0) {
            return res.status(404).json({ error: 'Medicine not found' });
        }

        // Format time slots if provided
        let formattedTimeSlots = null;
        if (timeSlots && timeSlots.length > 0) {
            formattedTimeSlots = timeSlots.map(time => {
                if (time.length === 5) return time + ':00';
                return time;
            });
        }

        const result = await db.query(
            `UPDATE medicines 
       SET name = COALESCE($1, name),
           dosage = COALESCE($2, dosage),
           frequency = COALESCE($3, frequency),
           time_slots = COALESCE($4, time_slots),
           notes = COALESCE($5, notes),
           active = COALESCE($6, active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
            [name, dosage, frequency, formattedTimeSlots, notes, active, id, req.user.userId]
        );

        res.json({
            message: 'Medicine updated successfully',
            medicine: result.rows[0]
        });
    } catch (error) {
        console.error('Update medicine error:', error);
        res.status(500).json({ error: 'Server error updating medicine' });
    }
};

// Delete medicine
const deleteMedicine = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            'DELETE FROM medicines WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Medicine not found' });
        }

        res.json({ message: 'Medicine deleted successfully' });
    } catch (error) {
        console.error('Delete medicine error:', error);
        res.status(500).json({ error: 'Server error deleting medicine' });
    }
};

// Get today's schedule
const getTodaySchedule = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT id, name, dosage, frequency, time_slots, notes
       FROM medicines 
       WHERE user_id = $1 AND active = true
       ORDER BY time_slots[1]`,
            [req.user.userId]
        );

        // Flatten the schedule with individual time slots
        const schedule = [];
        const now = new Date();
        const currentTime = now.toTimeString().slice(0, 8);

        result.rows.forEach(medicine => {
            medicine.time_slots.forEach(timeSlot => {
                schedule.push({
                    medicineId: medicine.id,
                    name: medicine.name,
                    dosage: medicine.dosage,
                    time: timeSlot,
                    notes: medicine.notes,
                    isPast: timeSlot < currentTime,
                    isCurrent: Math.abs(new Date(`1970-01-01T${timeSlot}`) - new Date(`1970-01-01T${currentTime}`)) < 30 * 60 * 1000 // Within 30 mins
                });
            });
        });

        // Sort by time
        schedule.sort((a, b) => a.time.localeCompare(b.time));

        res.json(schedule);
    } catch (error) {
        console.error('Get schedule error:', error);
        res.status(500).json({ error: 'Server error fetching schedule' });
    }
};

module.exports = {
    getAllMedicines,
    getMedicineById,
    createMedicine,
    updateMedicine,
    deleteMedicine,
    getTodaySchedule
};
