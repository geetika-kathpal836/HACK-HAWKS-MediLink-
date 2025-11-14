# 📧 Email Configuration Guide for MediLink

## Setup Gmail for Email Notifications

Follow these steps to enable email functionality in MediLink:

### Step 1: Enable 2-Factor Authentication on Gmail
1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Click "Security" in the left menu
3. Scroll to "2-Step Verification" and enable it
4. Follow Google's verification process

### Step 2: Create App Password
1. After 2FA is enabled, go back to Security
2. Find "App passwords" (appears only after 2FA is enabled)
3. Select:
   - App: Mail
   - Device: Windows Computer (or your device)
4. Google will generate a 16-character password
5. **Copy this password** (you'll use it in .env)

### Step 3: Configure Environment Variables

Create or update `.env` file in `/Backend` directory:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
```

⚠️ **Important**: Use the 16-character **App Password**, NOT your regular Gmail password.

### Step 4: Test Email Sending

Run this test script in Node:

```javascript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com',
    pass: 'xxxx xxxx xxxx xxxx'
  }
});

transporter.sendMail({
  from: 'your-email@gmail.com',
  to: 'test@example.com',
  subject: 'Test Email',
  html: '<h1>Hello! This is a test email.</h1>'
}, (error, info) => {
  if (error) {
    console.log('Error:', error);
  } else {
    console.log('Email sent:', info.response);
  }
});
```

---

## Email Events in MediLink

### 1. **Doctor Addition Email**
- **When**: Hospital adds a new doctor
- **To**: Doctor's email
- **Contains**: Login credentials, specialization, hospital name

### 2. **Appointment Confirmation Email**
- **When**: Patient books an appointment
- **To**: Patient's email
- **Contains**: Doctor details, date, time, token number

### 3. **Doctor Removal Email**
- **When**: Hospital removes a doctor
- **To**: Doctor's email
- **Contains**: Removal notification

### 4. **Queue Status Update Email** (Future)
- **When**: Doctor updates appointment queue status
- **To**: Patient's email
- **Contains**: Status change notification

---

## Troubleshooting

### Issue: "Invalid login credentials"
**Solution**: 
- Make sure you're using the **App Password** (16 characters), not your regular password
- Check 2FA is enabled
- Verify EMAIL_USER matches the Gmail account

### Issue: "Less secure app access"
**Solution**: 
- Gmail no longer supports "Less Secure Apps"
- Must use App Passwords (see Step 2 above)

### Issue: "Emails not sending but no error"
**Solution**:
- Check EMAIL_USER and EMAIL_PASSWORD in .env are correct
- Verify the recipient email address is valid
- Check server console for any error messages
- Gmail might rate-limit if sending too many emails

### Issue: "Cannot find module nodemailer"
**Solution**:
```bash
cd Backend
npm install nodemailer
```

---

## Alternative Email Services

If you want to use a different email provider instead of Gmail:

### Outlook/Hotmail
```env
EMAIL_SERVICE=outlook
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
```

### SendGrid
```env
EMAIL_SERVICE=sendgrid
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
```

### Custom SMTP
```env
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your-email@example.com
EMAIL_PASSWORD=your-password
EMAIL_SERVICE=custom
```

---

## Email Template Customization

To customize email templates, edit the corresponding files:

1. **Doctor Welcome Email**: `/Backend/routes/doctorRoutes.js` - `sendEmail()` call
2. **Appointment Confirmation**: `/Backend/routes/appointmentRoutes.js` - `sendEmail()` call
3. **Doctor Removal Email**: `/Backend/routes/doctorRoutes.js` - `sendEmail()` call

Each email is sent using the `sendEmail()` helper function with HTML content.

---

**Version**: 1.0
**Last Updated**: November 14, 2025
