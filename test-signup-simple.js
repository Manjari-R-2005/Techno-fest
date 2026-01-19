const axios = require('axios');

async function testSignup() {
  try {
    console.log('Testing signup endpoint...');
    
    const testUser = {
      firstName: 'Test',
      lastName: 'User',
      email: 'testuser@example.com',
      password: 'password123',
      zipCode: '10001'
    };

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