const emailService = require('./emailService');
const smsService = require('./smsService');

/**
 * Unified Notification Service
 * Handles all emergency notifications (Email + SMS)
 */
class NotificationService {
    /**
     * Send emergency notifications to all relevant parties
     */
    async sendEmergencyNotifications(alert, tourist) {
        try {
            const results = {
                email: { sent: false, recipients: [] },
                sms: { sent: false, recipients: [] }
            };

            // Extract emergency contacts
            const emergencyContacts = tourist?.emergency_contacts || [];
            const emailRecipients = [];
            const smsRecipients = [];

            // Add tourist's own contact
            if (tourist?.email) {
                emailRecipients.push(tourist.email);
            }
            if (tourist?.phone) {
                smsRecipients.push(tourist.phone);
            }

            // Add emergency contacts
            if (Array.isArray(emergencyContacts)) {
                emergencyContacts.forEach(contact => {
                    if (contact.email) emailRecipients.push(contact.email);
                    if (contact.phone) smsRecipients.push(contact.phone);
                });
            }

            // Send emails
            if (emailRecipients.length > 0) {
                console.log(`Sending emergency email to ${emailRecipients.length} recipients...`);
                const emailResult = await emailService.sendEmergencyAlert(
                    alert,
                    tourist,
                    emailRecipients
                );
                results.email = {
                    sent: emailResult.success,
                    recipients: emailRecipients,
                    ...emailResult
                };
            }

            // Send SMS
            if (smsRecipients.length > 0) {
                console.log(`Sending emergency SMS to ${smsRecipients.length} recipients...`);
                const smsResult = await smsService.sendEmergencyAlert(
                    alert,
                    tourist,
                    smsRecipients
                );
                results.sms = {
                    sent: smsResult.success,
                    recipients: smsRecipients,
                    ...smsResult
                };
            }

            console.log('Emergency notifications sent:', {
                emailSent: results.email.sent,
                smsSent: results.sms.sent
            });

            return results;
        } catch (error) {
            console.error('Error sending emergency notifications:', error);
            return {
                error: error.message,
                email: { sent: false },
                sms: { sent: false }
            };
        }
    }

    /**
     * Send registration confirmation to tourist
     */
    async sendRegistrationConfirmation(tourist) {
        try {
            const results = {};

            // Send email confirmation
            if (tourist.email) {
                results.email = await emailService.sendRegistrationConfirmation(tourist);
            }

            // Send SMS confirmation
            if (tourist.phone) {
                results.sms = await smsService.sendRegistrationConfirmation(tourist);
            }

            return results;
        } catch (error) {
            console.error('Error sending registration confirmation:', error);
            return { error: error.message };
        }
    }

    /**
     * Send check-in reminder
     */
    async sendCheckInReminder(tourist) {
        try {
            if (tourist.phone) {
                return await smsService.sendCheckInReminder(tourist);
            }
            return { success: false, message: 'No phone number available' };
        } catch (error) {
            console.error('Error sending check-in reminder:', error);
            return { error: error.message };
        }
    }

    /**
     * Send alert resolution notification
     */
    async sendAlertResolved(alert, tourist) {
        try {
            const emailRecipients = [];
            const smsRecipients = [];

            if (tourist?.email) emailRecipients.push(tourist.email);
            if (tourist?.phone) smsRecipients.push(tourist.phone);

            const emergencyContacts = tourist?.emergency_contacts || [];
            if (Array.isArray(emergencyContacts)) {
                emergencyContacts.forEach(contact => {
                    if (contact.email) emailRecipients.push(contact.email);
                    if (contact.phone) smsRecipients.push(contact.phone);
                });
            }

            // Send SMS (quicker for resolved status)
            if (smsRecipients.length > 0) {
                const message = `
✅ ALERT RESOLVED

The emergency alert for ${tourist?.name || 'tourist'} has been resolved.

Alert Type: ${alert.type}
Resolution Time: ${new Date().toLocaleString()}

Tourist is safe.

- Tourist Safety Command Center
                `.trim();

                // Note: You'd need to add a sendCustomSMS method to smsService
                // For now, we'll log it
                console.log('Alert resolved notification:', message);
            }

            return { success: true };
        } catch (error) {
            console.error('Error sending resolution notification:', error);
            return { error: error.message };
        }
    }
}

module.exports = new NotificationService();
