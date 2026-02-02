const db = require('../config/db');

/**
 * Health Analytics Service
 * Detects anomalies and trends in user health data
 */

// Statistical helper functions
const calculateAverage = (values) => {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
};

const calculateStdDev = (values, mean) => {
    if (values.length === 0) return 0;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
};

/**
 * Analyze blood pressure trends
 * Detects rising BP over time or consistently abnormal values
 */
const analyzeBPTrends = async (userId) => {
    const warnings = [];

    // Fetch last 21 days of BP readings
    const result = await db.query(
        `SELECT blood_pressure_systolic, blood_pressure_diastolic, logged_at
         FROM health_logs
         WHERE user_id = $1 AND log_type = 'vitals'
           AND blood_pressure_systolic IS NOT NULL
           AND logged_at >= CURRENT_DATE - INTERVAL '21 days'
         ORDER BY logged_at ASC`,
        [userId]
    );

    if (result.rows.length < 5) return warnings; // Not enough data

    const readings = result.rows;
    const systolicValues = readings.map(r => r.blood_pressure_systolic);
    const diastolicValues = readings.map(r => r.blood_pressure_diastolic);

    // Check for rising systolic trend (last 7 days vs previous 14 days)
    const recentSystolic = systolicValues.slice(-7);
    const olderSystolic = systolicValues.slice(0, 14);

    const recentAvg = calculateAverage(recentSystolic);
    const olderAvg = calculateAverage(olderSystolic);

    if (recentAvg - olderAvg > 10) {
        warnings.push({
            type: 'bp_rising',
            severity: recentAvg > 140 ? 'high' : 'medium',
            message: `Your blood pressure has been trending upward. Average systolic pressure increased from ${olderAvg.toFixed(0)} to ${recentAvg.toFixed(0)} mmHg over the past 3 weeks. Consider consulting your doctor.`
        });
    }

    // Check for consistently high BP
    const highReadings = systolicValues.filter(s => s >= 130);
    if (highReadings.length >= systolicValues.length * 0.7) {
        warnings.push({
            type: 'bp_rising',
            severity: 'high',
            message: `Your systolic blood pressure has been consistently elevated (≥130 mmHg) in ${highReadings.length} out of ${systolicValues.length} recent readings. Please consult your healthcare provider.`
        });
    }

    // Check for low BP
    const avgDiastolic = calculateAverage(diastolicValues);
    if (avgDiastolic < 60) {
        warnings.push({
            type: 'bp_low',
            severity: 'medium',
            message: `Your average diastolic blood pressure is ${avgDiastolic.toFixed(0)} mmHg, which is lower than normal. If you're experiencing dizziness, consult your doctor.`
        });
    }

    return warnings;
};

/**
 * Analyze heart rate patterns
 * Detects elevated resting heart rate
 */
const analyzeHeartRate = async (userId) => {
    const warnings = [];

    // Fetch last 21 days of heart rate readings
    const result = await db.query(
        `SELECT heart_rate, logged_at
         FROM health_logs
         WHERE user_id = $1 AND log_type = 'vitals'
           AND heart_rate IS NOT NULL
           AND logged_at >= CURRENT_DATE - INTERVAL '21 days'
         ORDER BY logged_at ASC`,
        [userId]
    );

    if (result.rows.length < 5) return warnings;

    const hrValues = result.rows.map(r => r.heart_rate);

    // Calculate baseline (older 14 days)
    const baseline = calculateAverage(hrValues.slice(0, 14));
    const recentAvg = calculateAverage(hrValues.slice(-7));

    // Alert if recent average is significantly higher than baseline
    if (recentAvg - baseline > 10) {
        warnings.push({
            type: 'hr_elevated',
            severity: recentAvg > 100 ? 'high' : 'medium',
            message: `Your resting heart rate has increased from an average of ${baseline.toFixed(0)} bpm to ${recentAvg.toFixed(0)} bpm. This could indicate stress, overtraining, or illness. Monitor closely.`
        });
    }

    // Check for consistently high HR
    if (recentAvg > 100) {
        warnings.push({
            type: 'hr_elevated',
            severity: 'high',
            message: `Your resting heart rate has been averaging ${recentAvg.toFixed(0)} bpm, which is elevated. If persistent, consult your healthcare provider.`
        });
    }

    return warnings;
};

/**
 * Analyze temperature for persistent fever
 */
const analyzeTemperature = async (userId) => {
    const warnings = [];

    // Fetch last 7 days of temperature readings
    const result = await db.query(
        `SELECT temperature, logged_at
         FROM health_logs
         WHERE user_id = $1 AND log_type = 'vitals'
           AND temperature IS NOT NULL
           AND logged_at >= CURRENT_DATE - INTERVAL '7 days'
         ORDER BY logged_at ASC`,
        [userId]
    );

    if (result.rows.length < 3) return warnings;

    const feverReadings = result.rows.filter(r => r.temperature >= 100.4);

    if (feverReadings.length >= 3) {
        warnings.push({
            type: 'temp_fever',
            severity: 'high',
            message: `You've had ${feverReadings.length} fever readings (≥100.4°F) in the past week. Persistent fever may indicate infection. Please consult a doctor.`
        });
    }

    return warnings;
};

/**
 * Main function: Run all anomaly checks for a user
 */
const analyzeUserHealth = async (userId) => {
    try {
        const allWarnings = [];

        // Run all analysis functions
        const bpWarnings = await analyzeBPTrends(userId);
        const hrWarnings = await analyzeHeartRate(userId);
        const tempWarnings = await analyzeTemperature(userId);

        allWarnings.push(...bpWarnings, ...hrWarnings, ...tempWarnings);

        return allWarnings;
    } catch (error) {
        console.error(`Error analyzing health for user ${userId}:`, error);
        return [];
    }
};

module.exports = {
    analyzeUserHealth,
    analyzeBPTrends,
    analyzeHeartRate,
    analyzeTemperature
};
