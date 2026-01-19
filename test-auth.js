const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000/api';

async function testAuth() {
  console.log('Testing Authentication System...\n');

  // Test 1: Signup
  console.log('1. Testing Signup...');
  try {
    const signupResponse = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: 'password123',
        phone: '+1234567890',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        }
      })
    });

    const signupData = await signupResponse.json();
    
    if (signupResponse.ok) {
      console.log('✅ Signup successful:', signupData.message);
      console.log('User ID:', signupData.user.id);
      console.log('Token received:', signupData.token ? 'Yes' : 'No');
    } else {
      console.log('❌ Signup failed:', signupData.error);
    }
  } catch (error) {
    console.log('❌ Signup error:', error.message);
  }

  console.log('\n2. Testing Login...');
  try {
    const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'john.doe@example.com',
        password: 'password123'
      })
    });

    const loginData = await loginResponse.json();
    
    if (loginResponse.ok) {
      console.log('✅ Login successful:', loginData.message);
      console.log('User:', loginData.user.firstName, loginData.user.lastName);
      console.log('Token received:', loginData.token ? 'Yes' : 'No');
      
      // Test 3: Get Profile with token
      console.log('\n3. Testing Get Profile...');
      const profileResponse = await fetch(`${BASE_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });

      const profileData = await profileResponse.json();
      
      if (profileResponse.ok) {
        console.log('✅ Profile fetch successful');
        console.log('User data:', profileData.user.firstName, profileData.user.lastName);
      } else {
        console.log('❌ Profile fetch failed:', profileData.error);
      }
    } else {
      console.log('❌ Login failed:', loginData.error);
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
  }

  console.log('\n4. Testing Invalid Login...');
  try {
    const invalidLoginResponse = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'john.doe@example.com',
        password: 'wrongpassword'
      })
    });

    const invalidLoginData = await invalidLoginResponse.json();
    
    if (!invalidLoginResponse.ok) {
      console.log('✅ Invalid login correctly rejected:', invalidLoginData.error);
    } else {
      console.log('❌ Invalid login should have been rejected');
    }
  } catch (error) {
    console.log('❌ Invalid login test error:', error.message);
  }

  console.log('\n✅ Authentication system test completed!');
}

// Run the test
testAuth().catch(console.error); 