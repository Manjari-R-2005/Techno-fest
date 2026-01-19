// Load environment variables first
require('dotenv').config();

const { sendIssueNotification } = require('./utils/emailService');

// Test data
const testIssue = {
  _id: 'test_123',
  title: 'Test Water Leakage Issue',
  description: 'This is a test issue to verify email functionality',
  category: 'Water Leakage',
  priority: 'High',
  contactName: 'Test User',
  contactEmail: 'test@example.com',
  contactPhone: '123-456-7890',
  address: '123 Test Street, Test City',
  landmark: 'Near Test Landmark',
  createdAt: new Date()
};

async function testEmail() {
  console.log('Testing email functionality...');
  console.log('Test issue category:', testIssue.category);
  
  try {
    const result = await sendIssueNotification(testIssue);
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', result.messageId);
    console.log('Department Head:', result.departmentHead);
  } catch (error) {
    console.error('❌ Email test failed:');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Run the test
testEmail(); 