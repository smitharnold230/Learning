const cron = require('node-cron');
const { processNotifications } = require('./notificationService');
const { processAppointmentReminders } = require('./appointmentNotificationService');

// Start all cron jobs
const startCronJobs = () => {
    console.log('⏰ Starting cron jobs...');

    // Check for medication reminders every minute
    cron.schedule('* * * * *', async () => {
        console.log('🔄 Checking for upcoming medication doses...');
        const notificationCount = await processNotifications();
        if (notificationCount > 0) {
            console.log(`📬 Processed ${notificationCount} medication notification(s)`);
        }
    });

    // Check for appointment reminders every hour
    cron.schedule('0 * * * *', async () => {
        console.log('📅 Checking for appointment reminders...');
        const reminderCount = await processAppointmentReminders();
        if (reminderCount > 0) {
            console.log(`📬 Sent ${reminderCount} appointment reminder(s)`);
        }
    });

    // Check for health anomalies daily at 8 AM
    cron.schedule('0 8 * * *', async () => {
        console.log('🏥 Running daily health anomaly checks...');
        const { checkHealthAnomalies } = require('./healthAnomalyCheckService');
        const warningCount = await checkHealthAnomalies();
        if (warningCount > 0) {
            console.log(`⚠️  Created ${warningCount} new health warning(s)`);
        }
    });

    console.log('✅ Cron jobs started:');
    console.log('   - Medication reminders: Every minute');
    console.log('   - Appointment reminders: Every hour');
    console.log('   - Health anomaly checks: Daily at 8 AM');
};

module.exports = { startCronJobs };
