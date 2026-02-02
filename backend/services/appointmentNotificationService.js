const { getAppointmentsNeedingReminders, markReminderSent } = require('../controllers/appointmentController');
const { sendEmailNotification } = require('./emailService');

// Process appointment reminders
const processAppointmentReminders = async () => {
    try {
        const { reminders24h, reminders1h } = await getAppointmentsNeedingReminders();
        let sentCount = 0;

        // Process 24-hour reminders
        for (const appointment of reminders24h) {
            await sendAppointmentReminder(appointment, '24h');
            await markReminderSent(appointment.id, '24h');
            sentCount++;
        }

        // Process 1-hour reminders
        for (const appointment of reminders1h) {
            await sendAppointmentReminder(appointment, '1h');
            await markReminderSent(appointment.id, '1h');
            sentCount++;
        }

        return sentCount;
    } catch (error) {
        console.error('Error processing appointment reminders:', error);
        return 0;
    }
};

// Send a single appointment reminder
const sendAppointmentReminder = async (appointment, reminderType) => {
    const appointmentDate = new Date(appointment.appointment_date);
    const formattedDate = appointmentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const formattedTime = appointment.appointment_time.substring(0, 5); // HH:MM format

    const timeUntil = reminderType === '24h' ? '24 hours' : '1 hour';

    // Construct notification message
    const title = `Appointment Reminder - ${timeUntil}`;
    const body = `Your appointment with ${appointment.doctor_name} (${appointment.doctor_specialty}) is scheduled for ${formattedDate} at ${formattedTime}.`;

    // Send browser notification via email service (piggybacks on existing infrastructure)
    // In a real app, you'd send this via WebSocket or push notification service
    console.log(`📅 Appointment Reminder (${timeUntil}):`, {
        user: appointment.user_name,
        doctor: appointment.doctor_name,
        date: formattedDate,
        time: formattedTime
    });

    // Send email notification if user has emails enabled
    if (appointment.notification_email) {
        const emailSubject = title;
        const emailHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
                    .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
                    .appointment-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
                    .detail-row { margin: 10px 0; }
                    .label { font-weight: bold; color: #059669; }
                    .footer { text-align: center; color: #64748b; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 style="margin: 0;">📅 Appointment Reminder</h1>
                        <p style="margin: 10px 0 0 0;">Your appointment is coming up in ${timeUntil}!</p>
                    </div>
                    <div class="content">
                        <p>Hello ${appointment.user_name},</p>
                        <p>This is a friendly reminder about your upcoming medical appointment.</p>
                        
                        <div class="appointment-details">
                            <div class="detail-row">
                                <span class="label">Doctor:</span> ${appointment.doctor_name}
                            </div>
                            <div class="detail-row">
                                <span class="label">Specialty:</span> ${appointment.doctor_specialty}
                            </div>
                            <div class="detail-row">
                                <span class="label">Date:</span> ${formattedDate}
                            </div>
                            <div class="detail-row">
                                <span class="label">Time:</span> ${formattedTime}
                            </div>
                            ${appointment.doctor_hospital ? `
                            <div class="detail-row">
                                <span class="label">Location:</span> ${appointment.doctor_hospital}
                            </div>
                            ` : ''}
                            ${appointment.reason ? `
                            <div class="detail-row">
                                <span class="label">Reason:</span> ${appointment.reason}
                            </div>
                            ` : ''}
                        </div>

                        <p><strong>Please remember to:</strong></p>
                        <ul>
                            <li>Arrive 10-15 minutes early</li>
                            <li>Bring your insurance card and ID</li>
                            <li>Bring a list of current medications</li>
                        </ul>

                        <p>If you need to reschedule or cancel, please log in to MediTrack+ or contact your doctor's office as soon as possible.</p>
                        
                        <div class="footer">
                            <p>This is an automated reminder from MediTrack+</p>
                            <p>Manage your appointments at <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/appointments">MediTrack+ Dashboard</a></p>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;

        await sendEmailNotification(
            appointment.user_email,
            emailSubject,
            emailHtml
        );
    }
};

module.exports = {
    processAppointmentReminders,
    sendAppointmentReminder
};
