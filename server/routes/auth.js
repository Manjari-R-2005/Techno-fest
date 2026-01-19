const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Helper to short-circuit when DB is unavailable
const ensureDb = (req, res) => {
  if (!global.mongoConnected) {
    return res.status(503).json({ error: 'Database unavailable. Please try again later.' });
  }
  return null;
};

// Middleware: Authenticate JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

// ✅ Signup
router.post('/signup', async (req, res) => {
  try {
    if (ensureDb(req, res)) return;
    const { firstName, lastName, email, password, phone, dateOfBirth, zipCode, address } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const newUser = new User({
      firstName, lastName, email, password, phone, dateOfBirth, zipCode, address
    });

    await newUser.save();

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Signup successful',
      token,
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({ error: error.message || 'Server error during signup' });
  }
});

// ✅ Login
router.post('/login', async (req, res) => {
  try {
    if (ensureDb(req, res)) return;
    const { email, password } = req.body;

    if (!email || !password) return res.status(400).json({ error: 'All fields required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    if (!user.isActive) return res.status(403).json({ error: 'Account is inactive' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid email or password' });

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: error.message || 'Server error during login' });
  }
});

// ✅ Get Profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    if (ensureDb(req, res)) return;
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ user });
  } catch (error) {
    console.error('Profile Error:', error);
    res.status(500).json({ error: 'Server error fetching profile' });
  }
});

// ✅ Update Profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    if (ensureDb(req, res)) return;
    const updates = req.body;
    const user = await User.findByIdAndUpdate(req.user.userId, updates, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    console.error('Update Error:', error);
    res.status(500).json({ error: error.message || 'Error updating profile' });
  }
});

// ✅ Change Password
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    if (ensureDb(req, res)) return;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Both current and new passwords are required' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) return res.status(400).json({ error: 'Current password is incorrect' });

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password Change Error:', error);
    res.status(500).json({ error: error.message || 'Error changing password' });
  }
});

// ✅ Logout (Handled client-side)
router.post('/logout', authenticateToken, (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
