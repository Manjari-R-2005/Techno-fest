const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function setupDepartmentHead() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/local-issues');
    console.log('Connected to MongoDB');

    // Check if department head already exists
    const existingUser = await User.findOne({ email: 'manjari.raveendran@gmail.com' });
    
    if (existingUser) {
      console.log('Department head user already exists, updating role...');
      existingUser.role = 'departmentHead';
      existingUser.departmentHead = {
        category: 'Water Leakage',
        department: 'Water Department'
      };
      await existingUser.save();
      console.log('Department head role updated successfully');
    } else {
      // Create new department head user
      const hashedPassword = await bcrypt.hash('password123', 12);
      
      const departmentHead = new User({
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

      await departmentHead.save();
      console.log('Department head user created successfully');
    }

    console.log('Setup completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error setting up department head:', error);
    process.exit(1);
  }
}

setupDepartmentHead();
