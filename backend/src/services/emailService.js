const nodemailer = require('nodemailer');

/**
 * Email Service for sending notifications
 */
class EmailService {
    constructor() {
        this.transporter = null;
        this.initialize();
    }

    initialize() {
        // Create transporter
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD
            }
        });
    }

    /**
     * Send emergency alert email
     */
    async sendEmergencyAlert(alert, tourist, recipients) {
        try {
            if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
                console.warn('SMTP credentials not configured. Email not sent.');
                return { success: false, message: 'SMTP not configured' };
            }

            const subject = `🚨 EMERGENCY ALERT: ${alert.type} - ${tourist?.name || 'Unknown Tourist'}`;

            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #d32f2f; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
                        .content { background: #f5f5f5; padding: 20px; border-radius: 0 0 5px 5px; }
                        .alert-box { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #d32f2f; }
                        .info-row { margin: 10px 0; }
                        .label { font-weight: bold; color: #555; }
                        .value { color: #333; }
                        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #777; }
                        .button { background: #d32f2f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🚨 EMERGENCY ALERT</h1>
                            <p>Tourist Safety Command Center</p>
                        </div>
                        <div class="content">
                            <div class="alert-box">
                                <h2 style="color: #d32f2f; margin-top: 0;">${alert.type}</h2>
                                <p style="font-size: 16px; margin: 10px 0;">${alert.description}</p>
                                
                                <div class="info-row">
                                    <span class="label">Severity:</span>
                                    <span class="value" style="color: #d32f2f; font-weight: bold;">${alert.severity}</span>
                                </div>
                                
                                <div class="info-row">
                                    <span class="label">Tourist:</span>
                                    <span class="value">${tourist?.name || 'Unknown'}</span>
                                </div>
                                
                                <div class="info-row">
                                    <span class="label">Nationality:</span>
                                    <span class="value">${tourist?.nationality || 'Unknown'}</span>
                                </div>
                                
                                <div class="info-row">
                                    <span class="label">Phone:</span>
                                    <span class="value">${tourist?.phone || 'Not available'}</span>
                                </div>
                                
                                <div class="info-row">
                                    <span class="label">Time:</span>
                                    <span class="value">${new Date(alert.created_at).toLocaleString()}</span>
                                </div>
                                
                                ${alert.location ? `
                                <div class="info-row">
                                    <span class="label">Location:</span>
                                    <span class="value">${JSON.parse(alert.location).address || 'Unknown location'}</span>
                                </div>
                                <div class="info-row">
                                    <span class="label">Coordinates:</span>
                                    <span class="value">
                                        ${JSON.parse(alert.location).latitude}, ${JSON.parse(alert.location).longitude}
                                    </span>
                                </div>
                                <a href="https://www.google.com/maps?q=${JSON.parse(alert.location).latitude},${JSON.parse(alert.location).longitude}" 
                                   class="button" target="_blank">
                                    📍 View on Map
                                </a>
                                ` : ''}
                            </div>
                            
                            <p style="margin-top: 20px; font-size: 14px;">
                                <strong>Action Required:</strong> Please contact the tourist immediately or dispatch emergency services to the location.
                            </p>
                        </div>
                        <div class="footer">
                            <p>This is an automated alert from the Tourist Safety Command Center.</p>
                            <p>For support, contact: support@touristsafety.gov.in</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const mailOptions = {
                from: `"Tourist Safety Alert" <${process.env.SMTP_USER}>`,
                to: recipients.join(', '),
                subject: subject,
                html: html
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Email sent successfully:', info.messageId);

            return { success: true, messageId: info.messageId };
        } catch (error) {
            console.error('Error sending email:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Send tourist registration confirmation
     */
    async sendRegistrationConfirmation(tourist) {
        try {
            if (!process.env.SMTP_USER || !tourist.email) {
                return { success: false, message: 'Email not configured or tourist email missing' };
            }

            const subject = `Welcome to India - Tourist Safety Registration Confirmed`;

            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #2196F3; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
                        .content { background: #f5f5f5; padding: 20px; border-radius: 0 0 5px 5px; }
                        .info-box { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #2196F3; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🇮🇳 Welcome to India!</h1>
                            <p>Tourist Safety Registration Confirmed</p>
                        </div>
                        <div class="content">
                            <p>Dear ${tourist.name},</p>
                            <p>Your registration with the Tourist Safety Command Center has been successfully completed.</p>
                            
                            <div class="info-box">
                                <h3>Your Digital Tourist ID</h3>
                                <p><strong>ID:</strong> ${tourist.id}</p>
                                <p><strong>Valid From:</strong> ${new Date(tourist.arrival_date).toLocaleDateString()}</p>
                                <p><strong>Valid Until:</strong> ${new Date(tourist.departure_date).toLocaleDateString()}</p>
                            </div>
                            
                            <h3>Safety Features:</h3>
                            <ul>
                                <li>✅ 24/7 Emergency Support</li>
                                <li>✅ Real-time Location Tracking</li>
                                <li>✅ One-tap SOS Button</li>
                                <li>✅ Automatic Anomaly Detection</li>
                            </ul>
                            
                            <p><strong>Emergency Hotline:</strong> +91-1234567890</p>
                            <p>Have a safe and wonderful trip!</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const mailOptions = {
                from: `"Tourist Safety India" <${process.env.SMTP_USER}>`,
                to: tourist.email,
                subject: subject,
                html: html
            };

            const info = await this.transporter.sendMail(mailOptions);
            return { success: true, messageId: info.messageId };
        } catch (error) {
            console.error('Error sending registration email:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new EmailService();
