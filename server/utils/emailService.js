const nodemailer = require('nodemailer');
const departmentHeads = require('../config/departmentHeads');

// Mock email service for development when external services fail
const createMockTransporter = () => {
  return {
    sendMail: async (mailOptions) => {
      console.log('📧 MOCK EMAIL SENT (Development Mode)');
      console.log('To:', mailOptions.to);
      console.log('Subject:', mailOptions.subject);
      console.log('Body Preview:', mailOptions.text.substring(0, 100) + '...');
      console.log('📧 Email would be sent in production environment');
      
      return {
        messageId: 'mock-' + Date.now(),
        response: 'Mock email sent successfully'
      };
    }
  };
};

// Real SMTP transporter (Gmail/any SMTP provider)
// For Gmail, set:
// - host: smtp.gmail.com
// - port: 465
// - secure: true
// - EMAIL_USER/EMAIL_PASSWORD should use an app password
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: (process.env.SMTP_SECURE || 'true') === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// For testing purposes, you can use Ethereal Email
const createTestTransporter = async () => {
  try {
    console.log('Creating Ethereal test account...');
    const testAccount = await nodemailer.createTestAccount();
    console.log('Ethereal account created:', testAccount.user);
    
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      },
      // Add timeout settings
      connectionTimeout: 10000, // 10 seconds
      greetingTimeout: 10000,
      socketTimeout: 10000
    });
  } catch (error) {
    console.error('Failed to create Ethereal account:', error);
    throw new Error(`Ethereal account creation failed: ${error.message}`);
  }
};

const sendIssueNotification = async (issueData) => {
  try {
    const { category, title, description, contactName, contactEmail, contactPhone, address, landmark, priority } = issueData;
    
    // Get department head info
    const departmentHead = departmentHeads[category];
    if (!departmentHead) {
      throw new Error(`No department head found for category: ${category}`);
    }

    // Send to appropriate department head based on category
    const recipientEmail = departmentHead.email;
    console.log(`Sending ${category} issue to: ${recipientEmail}`);
    console.log(`Department head details:`, departmentHead);

    // Always use real SMTP transporter (with graceful dev fallback)
    let transporter;
    try {
      transporter = createTransporter();
    } catch (transporterError) {
      console.warn('Failed to create SMTP transporter:', transporterError.message);
      // Development fallback to mock to avoid blocking flows
      transporter = createMockTransporter();
    }

    // Email content per requirements
    const reporterName = contactName || 'Anonymous Reporter';
    const subject = `New ${category} Issue Reported by ${reporterName}`;
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">
          🚨 New Issue Report - ${category}
        </h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #e74c3c; margin-top: 0;">Issue Details</h3>
          <p><strong>Title:</strong> ${title}</p>
          <p><strong>Description:</strong> ${description}</p>
          <p><strong>Priority:</strong> <span style="color: ${getPriorityColor(priority)};">${priority}</span></p>
          <p><strong>Category:</strong> ${category}</p>
          <p><strong>Department:</strong> ${departmentHead.department}</p>
        </div>

        <div style="background-color: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #27ae60; margin-top: 0;">📍 Location Information</h3>
          <p><strong>Address:</strong> ${address}</p>
          ${landmark ? `<p><strong>Landmark:</strong> ${landmark}</p>` : ''}
        </div>

        <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #856404; margin-top: 0;">📞 Contact Information</h3>
          ${reporterName ? `<p><strong>Reporter Name:</strong> ${reporterName}</p>` : ''}
          ${contactEmail ? `<p><strong>Email:</strong> ${contactEmail}</p>` : ''}
          ${contactPhone ? `<p><strong>Phone:</strong> ${contactPhone}</p>` : ''}
        </div>

        <div style="background-color: #d1ecf1; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0c5460; margin-top: 0;">📅 Report Information</h3>
          <p><strong>Reported On:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Issue ID:</strong> ${issueData._id || 'Pending'}</p>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px; background-color: #f8f9fa; border-radius: 8px;">
          <p style="color: #6c757d; margin: 0;">
            This is an automated notification from the Local Issue Reporting System.<br>
            Please take appropriate action to address this issue.
          </p>
        </div>
      </div>
    `;

    const textContent = `
New ${category} Issue Reported by ${reporterName}

Issue Details:
- Title: ${title}
- Description: ${description}
- Priority: ${priority}
- Category: ${category}

Location Information:
- Address: ${address}
${landmark ? `- Landmark: ${landmark}` : ''}

Contact Information:
${reporterName ? `- Reporter Name: ${reporterName}` : ''}
${contactEmail ? `- Email: ${contactEmail}` : ''}
${contactPhone ? `- Phone: ${contactPhone}` : ''}

Report Information:
- Reported On: ${new Date().toLocaleString()}
- Issue ID: ${issueData._id || 'Pending'}

This is an automated notification from the Local Issue Reporting System.
Please take appropriate action to address this issue.
    `;

    // Send email
    const mailOptions = {
      // Send as the user's email for display; 'sender' ensures SMTP authenticated identity
      from: contactEmail ? `${reporterName} <${contactEmail}>` : process.env.EMAIL_USER || 'noreply@city.gov',
      sender: process.env.EMAIL_USER || undefined,
      replyTo: contactEmail || undefined,
      to: recipientEmail,
      subject: subject,
      text: textContent,
      html: htmlContent
    };

    let info;
    try {
      info = await transporter.sendMail(mailOptions);
      console.log(`Email sent successfully to ${recipientEmail} for ${category} category:`, info.messageId);
      
      // For development, log the preview URL
      if (process.env.NODE_ENV !== 'production' && info.messageId && !info.messageId.startsWith('mock-')) {
        console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
      }
    } catch (sendError) {
      console.error('Failed to send email with current transporter:', sendError.message);
      
      // If external email failed, use mock service
      if (process.env.NODE_ENV !== 'production') {
        console.log('Falling back to mock email service...');
        const mockTransporter = createMockTransporter();
        info = await mockTransporter.sendMail(mailOptions);
      } else {
        throw sendError;
      }
    }
    
    return {
      success: true,
      messageId: info.messageId,
      departmentHead: departmentHead
    };

  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Low': return '#28a745';
    case 'Medium': return '#ffc107';
    case 'High': return '#fd7e14';
    case 'Critical': return '#dc3545';
    default: return '#6c757d';
  }
};

module.exports = {
  sendIssueNotification,
  createTransporter,
  createTestTransporter
}; 