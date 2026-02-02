const nodemailer = require('nodemailer');
const db = require('../config/db');

// Create email transporter
const createTransporter = () => {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
        console.log('📧 Email notifications disabled - SMTP not configured');
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_PORT === '465',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
};

const transporter = createTransporter();

// Send email notification
const sendEmailNotification = async (userEmail, medicineName, dosage, time) => {
    if (!transporter) {
        console.log('📧 Skipping email - transporter not configured');
        return false;
    }

    try {
        const mailOptions = {
            from: process.env.SMTP_USER,
            to: userEmail,
            subject: '💊 MediTrack+ - Time for your medication!',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 20px; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; text-align: center;">🏥 MediTrack+</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">⏰ Medication Reminder</h2>
            <p style="color: #666; font-size: 16px;">It's time to take your medication:</p>
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin: 0 0 10px 0;">${medicineName}</h3>
              <p style="color: #666; margin: 5px 0;"><strong>Dosage:</strong> ${dosage}</p>
              <p style="color: #666; margin: 5px 0;"><strong>Scheduled Time:</strong> ${time}</p>
            </div>
            <p style="color: #999; font-size: 14px; margin-top: 20px; text-align: center;">
              Take care of your health! 💪
            </p>
          </div>
        </div>
      `
        };

        await transporter.sendMail(mailOptions);
        console.log(`📧 Email sent to ${userEmail} for ${medicineName}`);
        return true;
    } catch (error) {
        console.error('Email send error:', error);
        return false;
    }
};

// Check for upcoming doses (within next 5 minutes)
const checkUpcomingDoses = async () => {
    try {
        const now = new Date();
        const currentTime = now.toTimeString().slice(0, 8);

        // Calculate time 5 minutes from now
        const fiveMinutesLater = new Date(now.getTime() + 5 * 60 * 1000);
        const futureTime = fiveMinutesLater.toTimeString().slice(0, 8);

        // Find medicines with time slots in the next 5 minutes
        const result = await db.query(`
      SELECT m.id, m.name, m.dosage, m.time_slots, u.email, u.notification_email, u.notification_browser
      FROM medicines m
      JOIN users u ON m.user_id = u.id
      WHERE m.active = true
    `);

        const notifications = [];

        for (const medicine of result.rows) {
            for (const timeSlot of medicine.time_slots) {
                // Check if time slot is within the notification window
                if (timeSlot >= currentTime && timeSlot <= futureTime) {
                    notifications.push({
                        medicineId: medicine.id,
                        medicineName: medicine.name,
                        dosage: medicine.dosage,
                        time: timeSlot,
                        userEmail: medicine.email,
                        emailEnabled: medicine.notification_email,
                        browserEnabled: medicine.notification_browser
                    });
                }
            }
        }

        return notifications;
    } catch (error) {
        console.error('Check upcoming doses error:', error);
        return [];
    }
};

// Process notifications
const processNotifications = async () => {
    const upcomingDoses = await checkUpcomingDoses();

    for (const dose of upcomingDoses) {
        console.log(`🔔 Notification: ${dose.medicineName} at ${dose.time}`);

        if (dose.emailEnabled) {
            await sendEmailNotification(
                dose.userEmail,
                dose.medicineName,
                dose.dosage,
                dose.time
            );
        }

        // Browser notifications are handled client-side
        // We could implement WebSocket/SSE for real-time push here
    }

    return upcomingDoses.length;
};

module.exports = {
    sendEmailNotification,
    checkUpcomingDoses,
    processNotifications
};
