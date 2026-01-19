const axios = require('axios');

async function testSignup() {
  try {
    const testUser = {
      firstName: 'Test',
      lastName: 'User',
      email: 'testuser@example.com',
      password: 'password123',
      phone: '1234567890',
      dateOfBirth: '1990-01-01',
      address: {
        street: '123 Test St',
        city: 'New York',
        state: 'New York',
        zipCode: '10001'
      }
    };

    console.log('Testing signup endpoint...');
    const response = await axios.post('http://localhost:5000/api/auth/signup', testUser);
    
    console.log('✅ Signup successful!');
    console.log('Response:', response.data);
    
  } catch (error) {
    console.error('❌ Signup failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', error.response.data);
    } else {
      console.error('Network error:', error.message);
    }
  }
}

testSignup(); 