const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

console.log('Testing server setup...');

// Test MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/local-issues')
  .then(() => {
    console.log('✅ MongoDB connection successful');
    
    // Test basic Express server
    const app = express();
    app.use(express.json());
    
    app.get('/test', (req, res) => {
      res.json({ message: 'Server is working!', timestamp: new Date() });
    });
    
    const PORT = 5000;
    app.listen(PORT, () => {
      console.log(`✅ Express server started on port ${PORT}`);
      console.log(`✅ Test endpoint: http://localhost:${PORT}/test`);
      console.log('✅ Server setup test completed successfully');
      process.exit(0);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.log('\nTroubleshooting tips:');
    console.log('1. Make sure MongoDB is running: mongod');
    console.log('2. Check if MongoDB is installed');
    console.log('3. Verify the connection string');
    process.exit(1);
  });
