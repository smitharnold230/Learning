const db = require('../config/db');
const { analyzeUserHealth } = require('./healthAnalyticsService');

/**
 * Health Anomaly Check Service
 * Runs periodically to check all users for health anomalies
 */

const checkHealthAnomalies = async () => {
    try {
        console.log('🔍 Running health anomaly checks...');

        // Get all users
        const usersResult = await db.query('SELECT id, full_name FROM users');
        const users = usersResult.rows;

        let totalWarnings = 0;

        for (const user of users) {
            // Analyze health data for this user
            const warnings = await analyzeUserHealth(user.id);

            if (warnings.length > 0) {
                console.log(`⚠️  Found ${warnings.length} warning(s) for user: ${user.full_name}`);

                // Save warnings to database (only if not already detected recently)
                for (const warning of warnings) {
                    // Check if similar warning exists in last 7 days
                    const existingWarning = await db.query(
                        `SELECT id FROM health_warnings
                         WHERE user_id = $1 
                           AND warning_type = $2
                           AND detected_at >= CURRENT_DATE - INTERVAL '7 days'
                         LIMIT 1`,
                        [user.id, warning.type]
                    );

                    // Only insert if no recent duplicate
                    if (existingWarning.rows.length === 0) {
                        await db.query(
                            `INSERT INTO health_warnings (user_id, warning_type, severity, message)
                             VALUES ($1, $2, $3, $4)`,
                            [user.id, warning.type, warning.severity, warning.message]
                        );
                        totalWarnings++;
                        console.log(`   ✅ Created warning: ${warning.type} (${warning.severity})`);
                    } else {
                        console.log(`   ⏭️  Skipped duplicate warning: ${warning.type}`);
                    }
                }
            }
        }

        console.log(`✅ Health anomaly check complete. ${totalWarnings} new warnings created.`);
        return totalWarnings;

    } catch (error) {
        console.error('❌ Error during health anomaly check:', error);
        return 0;
    }
};

module.exports = {
    checkHealthAnomalies
};
