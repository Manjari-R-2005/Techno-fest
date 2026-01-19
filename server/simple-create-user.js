const mongoose = require('mongoose');

console.log('Starting user creation...');

// Simple user schema for testing
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  role: String,
  departmentHead: {
    category: String,
    department: String
  }
});

const User = mongoose.model('User', userSchema);

async function createUser() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/local-issues');
    console.log('✅ Connected to MongoDB');

    // Check if user exists
    const existingUser = await User.findOne({ email: 'manjari.raveendran@gmail.com' });
    
    if (existingUser) {
      console.log('User already exists, updating role...');
      existingUser.role = 'departmentHead';
      existingUser.departmentHead = {
        category: 'Water Leakage',
        department: 'Water Department'
      };
      await existingUser.save();
      console.log('✅ User role updated successfully');
    } else {
      console.log('Creating new user...');
      const newUser = new User({
        firstName: 'Manjari',
        lastName: 'Raveendran',
        email: 'manjari.raveendran@gmail.com',
        password: 'password123', // Simple password for testing
        role: 'departmentHead',
        departmentHead: {
          category: 'Water Leakage',
          department: 'Water Department'
        }
      });

      await newUser.save();
      console.log('✅ User created successfully');
    }

    console.log('✅ Setup completed successfully');
    
    // Verify user exists
    const user = await User.findOne({ email: 'manjari.raveendran@gmail.com' });
    console.log('User details:', {
      email: user.email,
      role: user.role,
      category: user.departmentHead?.category
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

createUser();
