const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function createUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/local-issues');
    console.log('Connected to MongoDB');

    // Check if user already exists
    const existingUser = await User.findOne({ email: 'manjari.raveendran@gmail.com' });
    
    if (existingUser) {
      console.log('User already exists, updating role...');
      existingUser.role = 'departmentHead';
      existingUser.departmentHead = {
        category: 'Water Leakage',
        department: 'Water Department'
      };
      await existingUser.save();
      console.log('User role updated successfully');
    } else {
      // Create new user
      const hashedPassword = await bcrypt.hash('password123', 12);
      
      const newUser = new User({
        firstName: 'Manjari',
        lastName: 'Raveendran',
        email: 'manjari.raveendran@gmail.com',
        password: hashedPassword,
        phone: '+1234567890',
        dateOfBirth: new Date('1985-01-01'),
        zipCode: '12345',
        address: {
          street: '123 Water St',
          city: 'Watertown',
          state: 'CA'
        },
        role: 'departmentHead',
        departmentHead: {
          category: 'Water Leakage',
          department: 'Water Department'
        }
      });

      await newUser.save();
      console.log('User created successfully');
    }

    console.log('Setup completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createUser();
