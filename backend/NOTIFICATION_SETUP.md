# Notification System Setup Guide

## Overview
The notification system sends emergency alerts via **Email** and **SMS** when critical incidents occur.

---

## 📧 Email Configuration (Gmail)

### Step 1: Enable 2-Step Verification
1. Go to your Google Account: https://myaccount.google.com
2. Click **Security** → **2-Step Verification**
3. Follow the setup process

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select **Mail** and **Other (Custom name)**
3. Enter "Tourist Safety System"
4. Click **Generate**
5. Copy the 16-character password

### Step 3: Update `.env` File
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=xxxx xxxx xxxx xxxx  # The 16-char app password
```

---

## 📱 SMS Configuration (Twilio)

### Step 1: Create Twilio Account
1. Go to: https://www.twilio.com/try-twilio
2. Sign up for a free trial account
3. Verify your phone number

### Step 2: Get Credentials
1. Go to Twilio Console: https://console.twilio.com
2. Copy your **Account SID** and **Auth Token**
3. Get a Twilio phone number (free trial gives you one)

### Step 3: Update `.env` File
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890  # Your Twilio number
```

---

## 🧪 Testing the Notification System

### Test Email Notifications
```bash
node d:\projects\SIH\backend\simulate-panic.js
```

This will:
- Create an emergency alert
- Send email to emergency contacts
- Send SMS to emergency contacts

### Manual Test
```javascript
// In Node.js console or test file
const notificationService = require('./src/services/notificationService');

const testAlert = {
    type: 'SOS',
    severity: 'CRITICAL',
    description: 'Test emergency alert',
    location: JSON.stringify({
        latitude: 28.6139,
        longitude: 77.2090,
        address: 'India Gate, New Delhi'
    }),
    created_at: new Date()
};

const testTourist = {
    name: 'John Doe',
    nationality: 'USA',
    phone: '+919876543210',
    email: 'test@example.com',
    emergency_contacts: [
        { name: 'Jane Doe', phone: '+919876543211', email: 'jane@example.com' }
    ]
};

notificationService.sendEmergencyNotifications(testAlert, testTourist);
```

---

## 📋 Features Implemented

### Email Notifications
- ✅ Emergency alert emails with full details
- ✅ Location map links
- ✅ Registration confirmation emails
- ✅ Professional HTML templates
- ✅ Multiple recipients support

### SMS Notifications
- ✅ Emergency SMS alerts
- ✅ Registration confirmation SMS
- ✅ Check-in reminders
- ✅ Auto-formatting of phone numbers
- ✅ Multiple recipients support

### Unified Service
- ✅ Automatic notification to tourist + emergency contacts
- ✅ Async processing (doesn't block API)
- ✅ Error handling and logging
- ✅ Graceful degradation (works even if one service fails)

---

## 🔒 Security Notes

1. **Never commit `.env` file** - It contains sensitive credentials
2. **Use App Passwords** - Don't use your actual Gmail password
3. **Twilio Trial Limitations**:
   - Can only send to verified numbers
   - Limited credits (~$15 free)
   - Upgrade to production for unlimited sending

4. **Rate Limiting**:
   - Gmail: ~500 emails/day for free accounts
   - Twilio Trial: Limited messages
   - Consider upgrading for production use

---

## 🚀 Production Deployment

### For Gmail
- Use **G Suite/Google Workspace** for higher limits
- Or use **SendGrid**, **AWS SES**, or **Mailgun**

### For Twilio
- Upgrade to paid account
- Remove trial restrictions
- Get dedicated phone number

---

## 🐛 Troubleshooting

### Email Not Sending
1. Check SMTP credentials in `.env`
2. Verify App Password is correct
3. Check Gmail security settings
4. Look at backend logs for errors

### SMS Not Sending
1. Verify Twilio credentials
2. Check phone number format (+country code)
3. For trial accounts, verify recipient numbers in Twilio console
4. Check Twilio logs: https://console.twilio.com/monitor/logs

### Common Errors
```
Error: Invalid login
→ Check SMTP_USER and SMTP_PASSWORD

Error: Authentication failed
→ Enable 2-Step Verification and use App Password

Error: Phone number not verified
→ Add number to Twilio verified list (trial accounts only)
```

---

## 📊 Monitoring

Check backend logs for notification status:
```
Email sent successfully: <messageId>
SMS sent to +919876543210: <sid>
Emergency notifications sent: { emailSent: true, smsSent: true }
```

---

## 💡 Next Steps

1. Configure your email and SMS credentials
2. Test with `simulate-panic.js`
3. Verify notifications are received
4. Update emergency contact details in tourist records
5. Monitor logs during testing

**Status:** ✅ Notification System Ready for Testing!
