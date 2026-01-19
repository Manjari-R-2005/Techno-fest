# Email Configuration Guide

## Quick Fix for Email Issues

The main issue was a typo in the code: `createTransporter` should be `createTransport`. This has been fixed.

## Setting Up Email for Testing

### Option 1: Gmail (Recommended)

1. Create a `.env` file in the `server` directory with:

```env
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASSWORD=your-app-password
NODE_ENV=development
```

2. **Important:** Use an App Password, not your regular Gmail password:
   - Go to Google Account settings
   - Enable 2-factor authentication
   - Generate an "App Password" for this application
   - Use that password in EMAIL_PASSWORD

### Option 2: Ethereal Email (Automatic)

The system will automatically use Ethereal Email for testing if no Gmail credentials are provided.

## Testing the Fix

1. **Start the server:**
   ```bash
   cd server
   npm start
   ```

2. **Test email functionality:**
   ```bash
   node test-email.js
   ```

3. **Test through the web app:**
   - Start React app: `cd react-app && npm start`
   - Log in and report a "Water Leakage" issue
   - Check server console for email logs

## Expected Behavior

### Success:
- Console shows: "Email notification sent successfully to: manjari.raveendran@gmail.com"
- Frontend shows: "Issue reported successfully and forwarded to Emily Rodriguez (Water Department)!"

### Failure:
- Console shows detailed error information
- Frontend shows: "Issue reported successfully! (Email notification failed: [error details])"

## Troubleshooting

### Network Issues:
- If Ethereal Email times out, the system will fallback to Gmail
- Ensure your network allows SMTP connections (port 587)

### Gmail Issues:
- Make sure you're using an App Password
- Check that 2FA is enabled on your Google account

### Development Mode:
- Check server console for "Preview URL" to see sent emails
- All email attempts are logged with detailed error information 