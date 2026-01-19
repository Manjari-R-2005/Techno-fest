const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testAPI() {
  try {
    // Test creating an issue
    const testIssue = {
      title: 'Test Pothole',
      description: 'Large pothole on Main Street',
      location: 'Main Street',
      category: 'Pothole',
      priority: 'High',
      contactName: 'John Doe',
      contactEmail: 'john@example.com',
      contactPhone: '123-456-7890',
      address: '123 Main Street',
      landmark: 'Near City Hall'
    };

    console.log('Testing issue creation...');
    const createResponse = await fetch('http://localhost:5000/api/issues/json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testIssue)
    });

    if (createResponse.ok) {
      const createdIssue = await createResponse.json();
      console.log('✅ Issue created successfully:', createdIssue._id);
      
      // Test fetching issues
      console.log('Testing issue retrieval...');
      const getResponse = await fetch('http://localhost:5000/api/issues');
      if (getResponse.ok) {
        const issues = await getResponse.json();
        console.log('✅ Issues retrieved successfully. Count:', issues.length);
        console.log('Latest issue:', issues[0]);
      } else {
        console.log('❌ Failed to retrieve issues');
      }
    } else {
      const error = await createResponse.text();
      console.log('❌ Failed to create issue:', error);
    }
  } catch (error) {
    console.log('❌ API test failed:', error.message);
  }
}

testAPI(); 