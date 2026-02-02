const db = require('../config/db');

/**
 * Get all active (unacknowledged) health warnings for the current user
 */
const getActiveWarnings = async (req, res) => {
    try {
        const userId = req.user.userId;

        const result = await db.query(
            `SELECT id, warning_type, severity, message, detected_at
             FROM health_warnings
             WHERE user_id = $1 AND acknowledged = false
             ORDER BY severity DESC, detected_at DESC`,
            [userId]
        );

        res.json({ warnings: result.rows });
    } catch (error) {
        console.error('Error fetching health warnings:', error);
        res.status(500).json({ error: 'Failed to fetch health warnings' });
    }
};

/**
 * Get warning history (acknowledged warnings)
 */
const getWarningHistory = async (req, res) => {
    try {
        const userId = req.user.userId;
        const limit = parseInt(req.query.limit) || 50;

        const result = await db.query(
            `SELECT id, warning_type, severity, message, detected_at, acknowledged_at
             FROM health_warnings
             WHERE user_id = $1 AND acknowledged = true
             ORDER BY acknowledged_at DESC
             LIMIT $2`,
            [userId, limit]
        );

        res.json({ warnings: result.rows });
    } catch (error) {
        console.error('Error fetching warning history:', error);
        res.status(500).json({ error: 'Failed to fetch warning history' });
    }
};

/**
 * Acknowledge (dismiss) a warning
 */
const acknowledgeWarning = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        const result = await db.query(
            `UPDATE health_warnings
             SET acknowledged = true, acknowledged_at = CURRENT_TIMESTAMP
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Warning not found' });
        }

        res.json({ message: 'Warning acknowledged successfully', id: result.rows[0].id });
    } catch (error) {
        console.error('Error acknowledging warning:', error);
        res.status(500).json({ error: 'Failed to acknowledge warning' });
    }
};

/**
 * Trigger manual health check (for testing/admin)
 */
const triggerHealthCheck = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { analyzeUserHealth } = require('../services/healthAnalyticsService');

        const warnings = await analyzeUserHealth(userId);

        res.json({
            message: 'Health check complete',
            warningsFound: warnings.length,
            warnings: warnings
        });
    } catch (error) {
        console.error('Error running manual health check:', error);
        res.status(500).json({ error: 'Failed to run health check' });
    }
};

module.exports = {
    getActiveWarnings,
    getWarningHistory,
    acknowledgeWarning,
    triggerHealthCheck
};
