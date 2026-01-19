const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const issueRoutes = require('./routes/issues');
const authRoutes = require('./routes/auth');
const notificationRoutes = require('./routes/notifications');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed!'));
    }
  }
});

// Static: uploads
app.use('/uploads', express.static('uploads'));

// MongoDB Connection with proper configuration
const connectDB = async () => {
  try {
    // Configure mongoose with proper connection options
    mongoose.set('bufferCommands', false); // Disable mongoose buffering

    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/local_issues',
      {
        // Connection timeout settings
        serverSelectionTimeoutMS: 30000, // 30 seconds
        connectTimeoutMS: 30000, // 30 seconds
        socketTimeoutMS: 0, // Disable socket timeout to prevent disconnections

        // Retry settings
        maxPoolSize: 10, // Maximum number of connections
        minPoolSize: 2, // Minimum number of connections
        maxIdleTimeMS: 0, // Disable idle timeout

        // Buffering settings
        bufferCommands: false, // Disable mongoose buffering

        // Other options
        retryWrites: true,
        w: 'majority'
      }
    );

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Set connection state for routes to check
    global.mongoConnected = true;

  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.log('Server will continue running without database connection.');
    console.log('To fix: Set up MongoDB Atlas at https://www.mongodb.com/atlas');
    console.log('Then update MONGO_URI in .env file with your connection string.');

    // Set connection state
    global.mongoConnected = false;
  }
};

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
  global.mongoConnected = true;
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
  global.mongoConnected = false;
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
  global.mongoConnected = false;
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT. Gracefully shutting down...');
  await mongoose.connection.close();
  console.log('MongoDB connection closed.');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nReceived SIGTERM. Gracefully shutting down...');
  await mongoose.connection.close();
  console.log('MongoDB connection closed.');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// API Routes
app.use('/api/issues', issueRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/notifications', notificationRoutes);

// Frontend static (production build)
const clientRoot = path.join(__dirname, '..', 'react-app');
const distDir = path.join(clientRoot, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

// SPA fallback: serve index.html for non-API routes
const candidatePaths = [
  path.join(distDir, 'index.html'), // vite build
  path.join(clientRoot, 'index.html') // vite dev
];

app.get(/^(?!\/api\/).*/, (req, res) => {
  for (const p of candidatePaths) {
    if (fs.existsSync(p)) {
      return res.sendFile(p);
    }
  }
  res.status(404).send('Frontend not built yet.');
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server after DB connection attempt finishes
(async () => {
  await connectDB(); // ensures initial connection completes before serving traffic
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})();