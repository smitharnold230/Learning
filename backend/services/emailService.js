const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
    // In development, use console logging
    if (process.env.NODE_ENV === 'development' || !process.env.EMAIL_USER) {
        return {
            sendMail: async (mailOptions) => {
                console.log('📧 Email notification (Development Mode):');
                console.log('  To:', mailOptions.to);
                console.log('  Subject:', mailOptions.subject);
                console.log('  HTML body length:', mailOptions.html?.length || 0);
                return { messageId: 'dev-' + Date.now() };
            }
        };
    }

    // Production email configuration
    return nodemailer.createTransporter({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });
};

// Send email notification
const sendEmailNotification = async (to, subject, htmlContent) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"MediTrack+" <${process.env.EMAIL_USER || 'noreply@meditrack.com'}>`,
            to,
            subject,
            html: htmlContent
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Email sent successfully to ${to}`);
        return true;
    } catch (error) {
        console.error('❌ Error sending email:', error.message);
        return false;
    }
};

module.exports = {
    sendEmailNotification
};
