const mongoose = require('mongoose');
const User = require('./models/User');

async function fixPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/local-issues');
    console.log('Connected to MongoDB');

    const email = 'manjari.raveendran@gmail.com';
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found, creating now...');
      const newUser = new User({
        firstName: 'Manjari',
        lastName: 'Raveendran',
        email,
        password: 'password123',
        role: 'departmentHead',
        departmentHead: {
          category: 'Water Leakage',
          department: 'Water Department'
        },
        dateOfBirth: new Date('1985-01-01')
      });
      await newUser.save();
      console.log('User created with hashed password.');
    } else {
      // Ensure required fields exist to satisfy validation
      if (!user.firstName) user.firstName = 'Manjari';
      if (!user.lastName) user.lastName = 'Raveendran';
      if (!user.dateOfBirth) user.dateOfBirth = new Date('1985-01-01');

      user.password = 'password123'; // pre-save hook will hash it
      if (!user.departmentHead || user.departmentHead.category !== 'Water Leakage') {
        user.role = 'departmentHead';
        user.departmentHead = {
          category: 'Water Leakage',
          department: 'Water Department'
        };
      } else {
        user.role = 'departmentHead';
      }
      await user.save();
      console.log('Password reset and user normalized successfully.');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error fixing password:', err);
    process.exit(1);
  }
}

fixPassword();
