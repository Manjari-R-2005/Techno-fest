const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

router.post('/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Compose the email body with all details
  const emailBody = `
    You have received a new contact form submission:\n\n    Name: ${name}\n    Email: ${email}\n    Subject: ${subject}\n    Message:\n    ${message}
  `;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'manjarir.23it@kongu.edu', // sender Gmail
      pass: 'manju_7805@Kongu' // sender Gmail app password (should be an app password, not your real password)
    }
  });

  const mailOptions = {
    from: 'manjarir.23it@kongu.edu', // sender's email
    to: 'poojas.23it@kongu.edu', // admin's email
    subject: `Contact Form: ${subject}`,
    text: emailBody
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Email sent successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send email', error: error.message });
  }
});

module.exports = router; 