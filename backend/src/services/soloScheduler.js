const db = require('../config/database');

class SoloScheduler {
    constructor() {
        this.interval = null;
    }

    start() {
        console.log('⏰ Solo Traveller Monitor started...');
        // Check every minute
        this.interval = setInterval(this.checkMissedCheckins, 60000);
    }

    async checkMissedCheckins() {
        try {
            // Find active sessions where next_check_in_due is in the past AND no alert sent yet
            const result = await db.query(`
                SELECT s.*, t.name, t.phone, t.emergency_contacts
                FROM solo_sessions s
                JOIN tourists t ON s.tourist_id = t.id
                WHERE s.status = 'ACTIVE' 
                AND s.next_check_in_due < NOW()
                AND s.emergency_contact_notified = FALSE
            `);

            if (result.rows.length > 0) {
                console.log(`⚠️  Found ${result.rows.length} missed solo check-ins!`);

                for (const session of result.rows) {
                    await SoloScheduler.triggerEscalation(session);
                }
            }
        } catch (error) {
            console.error('Error in solo monitoring job:', error);
        }
    }

    static async triggerEscalation(session) {
        console.log(`🚨 ESCALATING: Tourist ${session.name} missed check-in!`);

        // 1. Create a system Alert
        try {
            await db.query(`
                INSERT INTO alerts (tourist_id, type, severity, description, location, status)
                VALUES ($1, 'MISSED_CHECKIN', 'HIGH', $2, $3, 'ACTIVE')
            `, [
                session.tourist_id,
                `Missed Solo Check-in. Due: ${session.next_check_in_due}. Contacting emergency contacts.`,
                JSON.stringify({ note: "Last known location from previous check-in" }) // Ideally fetch last check-in loc
            ]);

            // 2. Mark as alerted so we don't spam
            await db.query(`
                UPDATE solo_sessions 
                SET emergency_contact_notified = TRUE 
                WHERE id = $1
            `, [session.id]);

            console.log(`✅ Alert generated for ${session.name}`);

            // TODO: Integrate actual SMS/Call service here
            // smsService.send(session.phone, "WARNING: You missed your safety check-in. Please respond immediately.");

        } catch (err) {
            console.error('Failed to escalate session:', session.id, err);
        }
    }
}

module.exports = new SoloScheduler();
