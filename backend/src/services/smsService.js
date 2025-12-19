const twilio = require('twilio');

/**
 * SMS Service for sending emergency notifications via Twilio
 */
class SMSService {
    constructor() {
        this.client = null;
        this.initialize();
    }

    initialize() {
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;

        if (accountSid && authToken) {
            this.client = twilio(accountSid, authToken);
            console.log('Twilio SMS service initialized');
        } else {
            console.warn('Twilio credentials not configured. SMS service disabled.');
        }
    }

    /**
     * Send emergency SMS alert
     */
    async sendEmergencyAlert(alert, tourist, phoneNumbers) {
        try {
            if (!this.client) {
                console.warn('Twilio not configured. SMS not sent.');
                return { success: false, message: 'Twilio not configured' };
            }

            if (!process.env.TWILIO_PHONE_NUMBER) {
                console.warn('Twilio phone number not configured.');
                return { success: false, message: 'Twilio phone number missing' };
            }

            const location = alert.location ? JSON.parse(alert.location) : null;
            const message = `
🚨 EMERGENCY ALERT

Tourist: ${tourist?.name || 'Unknown'}
Type: ${alert.type}
Severity: ${alert.severity}

${alert.description}

${location ? `Location: ${location.address || 'Unknown'}
GPS: ${location.latitude}, ${location.longitude}
Map: https://maps.google.com/?q=${location.latitude},${location.longitude}` : ''}

Time: ${new Date(alert.created_at).toLocaleString()}

Contact Tourist Safety Command Center immediately.
Hotline: +91-1234567890
            `.trim();

            const results = [];

            for (const phoneNumber of phoneNumbers) {
                try {
                    // Format phone number (add country code if missing)
                    let formattedNumber = phoneNumber.trim();
                    if (!formattedNumber.startsWith('+')) {
                        formattedNumber = '+91' + formattedNumber; // Default to India
                    }

                    const result = await this.client.messages.create({
                        body: message,
                        from: process.env.TWILIO_PHONE_NUMBER,
                        to: formattedNumber
                    });

                    console.log(`SMS sent to ${formattedNumber}:`, result.sid);
                    results.push({ phoneNumber: formattedNumber, success: true, sid: result.sid });
                } catch (error) {
                    console.error(`Error sending SMS to ${phoneNumber}:`, error.message);
                    results.push({ phoneNumber, success: false, error: error.message });
                }
            }

            const successCount = results.filter(r => r.success).length;
            return {
                success: successCount > 0,
                results,
                message: `${successCount}/${phoneNumbers.length} SMS sent successfully`
            };
        } catch (error) {
            console.error('Error in SMS service:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Send registration confirmation SMS
     */
    async sendRegistrationConfirmation(tourist) {
        try {
            if (!this.client || !tourist.phone) {
                return { success: false, message: 'SMS not configured or phone missing' };
            }

            const message = `
Welcome to India, ${tourist.name}!

Your Tourist Safety registration is confirmed.
Digital ID: ${tourist.id}

Emergency Features:
✅ 24/7 Support
✅ SOS Button
✅ Location Tracking

Emergency Hotline: +91-1234567890

Have a safe trip!
- Tourist Safety Command Center
            `.trim();

            let phoneNumber = tourist.phone.trim();
            if (!phoneNumber.startsWith('+')) {
                phoneNumber = '+91' + phoneNumber;
            }

            const result = await this.client.messages.create({
                body: message,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: phoneNumber
            });

            console.log('Registration SMS sent:', result.sid);
            return { success: true, sid: result.sid };
        } catch (error) {
            console.error('Error sending registration SMS:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Send check-in reminder SMS
     */
    async sendCheckInReminder(tourist) {
        try {
            if (!this.client || !tourist.phone) {
                return { success: false };
            }

            const message = `
Hi ${tourist.name},

This is a safety check-in reminder from Tourist Safety Command Center.

Please confirm you are safe by:
1. Opening the app
2. Tapping "I'm Safe" button

If you need help, press the SOS button.

Stay safe!
            `.trim();

            let phoneNumber = tourist.phone.trim();
            if (!phoneNumber.startsWith('+')) {
                phoneNumber = '+91' + phoneNumber;
            }

            const result = await this.client.messages.create({
                body: message,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: phoneNumber
            });

            return { success: true, sid: result.sid };
        } catch (error) {
            console.error('Error sending check-in SMS:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new SMSService();
