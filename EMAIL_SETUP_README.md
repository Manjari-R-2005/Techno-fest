# Email Setup Instructions

This application now includes automatic email notifications to department heads when issues are reported. Here's how to set it up:

## Email Configuration

### For Development (Testing)

The application uses **Ethereal Email** for development/testing, which creates fake email accounts automatically. No setup required!

### For Production

You'll need to configure a real email service. Here are the options:

#### Option 1: Gmail (Recommended for testing)

1. Create a `.env` file in the `server` directory
2. Add your Gmail credentials:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
NODE_ENV=production
```

**Important:** Use an "App Password" from Gmail, not your regular password:
1. Go to your Google Account settings
2. Enable 2-factor authentication
3. Generate an "App Password" for this application
4. Use that password in the EMAIL_PASSWORD field

#### Option 2: SendGrid (Recommended for production)

1. Sign up for a free SendGrid account
2. Get your API key
3. Add to `.env`:

```env
SENDGRID_API_KEY=your-sendgrid-api-key
NODE_ENV=production
```

#### Option 3: AWS SES

1. Set up AWS SES
2. Add to `.env`:

```env
AWS_SES_ACCESS_KEY=your-aws-access-key
AWS_SES_SECRET_KEY=your-aws-secret-key
NODE_ENV=production
```

## Department Head Configuration

The department heads and their email addresses are configured in `server/config/departmentHeads.js`. You can modify this file to:

- Change email addresses
- Add new categories
- Update department names
- Change contact names

## Current Department Mappings

- **Pothole** → John Smith (potholes@city.gov) - Roads and Infrastructure
- **Garbage** → Sarah Johnson (sanitation@city.gov) - Sanitation Department
- **Streetlight** → Michael Chen (streetlights@city.gov) - Public Works
- **Water Leakage** → Emily Rodriguez (water@city.gov) - Water Department
- **Road Damage** → David Wilson (roads@city.gov) - Roads and Infrastructure
- **Drainage** → Lisa Thompson (drainage@city.gov) - Stormwater Management
- **Traffic Signal** → Robert Davis (traffic@city.gov) - Traffic Management
- **Public Safety** → Jennifer Brown (safety@city.gov) - Public Safety
- **Other** → General Inquiries (general@city.gov) - General Administration

## Testing the Email Functionality

1. Start the server: `cd server && npm start`
2. Start the React app: `cd react-app && npm start`
3. Log in and report an issue
4. Check the server console for email logs
5. In development mode, you'll see a "Preview URL" in the console that you can open to see the email

## Email Content

The emails include:
- Issue title and description
- Priority level with color coding
- Location information
- Contact details of the reporter
- Timestamp and issue ID
- Professional HTML formatting

## Troubleshooting

### Email not sending
- Check your email credentials in `.env`
- Ensure your email service allows SMTP connections
- Check the server console for error messages

### Gmail issues
- Make sure you're using an App Password, not your regular password
- Enable "Less secure app access" or use 2FA with App Passwords

### Development mode
- The app uses Ethereal Email automatically in development
- Check the console for the preview URL to see sent emails 