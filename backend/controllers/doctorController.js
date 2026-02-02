const db = require('../config/db');

// Get all doctors for the user (with optional search)
const getDoctors = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { query, specialty } = req.query;

        let sqlQuery = 'SELECT * FROM doctors WHERE user_id = $1';
        const params = [userId];
        let paramIndex = 2;

        if (query) {
            sqlQuery += ` AND (LOWER(name) LIKE $${paramIndex} OR LOWER(specialty) LIKE $${paramIndex} OR LOWER(hospital) LIKE $${paramIndex})`;
            params.push(`%${query.toLowerCase()}%`);
            paramIndex++;
        }

        if (specialty) {
            sqlQuery += ` AND LOWER(specialty) = $${paramIndex}`;
            params.push(specialty.toLowerCase());
            paramIndex++;
        }

        sqlQuery += ' ORDER BY name';

        const result = await db.query(sqlQuery, params);

        res.json(result.rows);
    } catch (error) {
        console.error('Get doctors error:', error);
        res.status(500).json({ error: 'Server error fetching doctors' });
    }
};

// Add a new doctor
const createDoctor = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { name, specialty, hospital, phone, email, address, notes } = req.body;

        if (!name || !specialty) {
            return res.status(400).json({ error: 'Name and specialty are required' });
        }

        const result = await db.query(
            `INSERT INTO doctors 
            (user_id, name, specialty, hospital, phone, email, address, notes) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
            RETURNING *`,
            [userId, name, specialty, hospital, phone, email, address, notes]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Create doctor error:', error);
        res.status(500).json({ error: 'Server error adding doctor' });
    }
};

// Update a doctor
const updateDoctor = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;
        const { name, specialty, hospital, phone, email, address, notes } = req.body;

        // Check ownership
        const check = await db.query('SELECT * FROM doctors WHERE id = $1 AND user_id = $2', [id, userId]);
        if (check.rows.length === 0) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        const result = await db.query(
            `UPDATE doctors 
            SET name = $1, specialty = $2, hospital = $3, phone = $4, email = $5, address = $6, notes = $7, updated_at = CURRENT_TIMESTAMP 
            WHERE id = $8 AND user_id = $9 
            RETURNING *`,
            [name, specialty, hospital, phone, email, address, notes, id, userId]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update doctor error:', error);
        res.status(500).json({ error: 'Server error updating doctor' });
    }
};

// Delete a doctor
const deleteDoctor = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        const result = await db.query(
            'DELETE FROM doctors WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        res.json({ message: 'Doctor deleted successfully' });
    } catch (error) {
        console.error('Delete doctor error:', error);
        res.status(500).json({ error: 'Server error deleting doctor' });
    }
};

// Get all unique specialties for the user's doctors
const getSpecialties = async (req, res) => {
    try {
        const userId = req.user.userId;
        const result = await db.query(
            'SELECT DISTINCT specialty FROM doctors WHERE user_id = $1 ORDER BY specialty',
            [userId]
        );

        res.json(result.rows.map(row => row.specialty));
    } catch (error) {
        console.error('Get specialties error:', error);
        res.status(500).json({ error: 'Server error fetching specialties' });
    }
};

// Get doctor by ID (scoped to user)
const getDoctorById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        const result = await db.query(
            'SELECT * FROM doctors WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get doctor error:', error);
        res.status(500).json({ error: 'Server error fetching doctor' });
    }
};

module.exports = {
    getDoctors,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    getSpecialties,
    getDoctorById
};
