const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const { sendIssueNotification } = require('../utils/emailService');

// In-memory storage for development (fallback)
let inMemoryIssues = [];
let issueIdCounter = 1;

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

// Create Issue with file uploads
router.post('/', upload.array('media', 5), async (req, res) => {
  try {
    const issueData = {
      title: req.body.title,
      description: req.body.description,
      location: req.body.location,
      category: req.body.category,
      priority: req.body.priority,
      contactName: req.body.contactName,
      contactEmail: req.body.contactEmail,
      contactPhone: req.body.contactPhone,
      address: req.body.address,
      landmark: req.body.landmark,
      status: 'Pending',
      // Add department head email for notification tracking
      departmentHeadEmail: getDepartmentHeadEmail(req.body.category)
    };

    // Handle uploaded files
    if (req.files && req.files.length > 0) {
      const images = [];
      const videos = [];
      
      req.files.forEach(file => {
        const fileUrl = `/uploads/${file.filename}`;
        if (file.mimetype.startsWith('image/')) {
          images.push(fileUrl);
        } else if (file.mimetype.startsWith('video/')) {
          videos.push(fileUrl);
        }
      });
      
      issueData.images = images;
      issueData.videos = videos;
    }

    // Try to save to MongoDB first, fallback to in-memory
    let savedIssue;
    try {
      const issue = new Issue(issueData);
      savedIssue = await issue.save();
    } catch (dbError) {
      console.log('MongoDB save failed, using in-memory storage:', dbError.message);
      
      // Use in-memory storage
      savedIssue = {
        _id: `mem_${issueIdCounter++}`,
        ...issueData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryIssues.push(savedIssue);
    }

    // Send email notification to department head
    try {
      console.log('Starting email notification process...');
      const emailResult = await sendIssueNotification(savedIssue);
      console.log('Email notification sent successfully to:', emailResult.departmentHead.email);
      
      // Add email info to response
      res.status(201).json({
        ...savedIssue.toObject ? savedIssue.toObject() : savedIssue,
        emailSent: true,
        departmentHead: emailResult.departmentHead
      });
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      console.error('Error details:', {
        message: emailError.message,
        stack: emailError.stack,
        category: savedIssue.category
      });
      
      // Still return the issue even if email fails
      res.status(201).json({
        ...savedIssue.toObject ? savedIssue.toObject() : savedIssue,
        emailSent: false,
        emailError: emailError.message,
        emailErrorDetails: process.env.NODE_ENV === 'development' ? emailError.stack : undefined
      });
    }
  } catch (err) {
    console.error('Error creating issue:', err);
    res.status(400).json({ error: err.message });
  }
});

// Create Issue (JSON endpoint for testing)
router.post('/json', async (req, res) => {
  try {
    const issueData = {
      ...req.body,
      status: 'Pending'
    };

    // Try to save to MongoDB first, fallback to in-memory
    let savedIssue;
    try {
      const issue = new Issue(issueData);
      savedIssue = await issue.save();
    } catch (dbError) {
      console.log('MongoDB save failed, using in-memory storage:', dbError.message);
      
      // Use in-memory storage
      savedIssue = {
        _id: `mem_${issueIdCounter++}`,
        ...issueData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryIssues.push(savedIssue);
    }

    // Send email notification to department head
    try {
      const emailResult = await sendIssueNotification(savedIssue);
      console.log('Email notification sent successfully to:', emailResult.departmentHead.email);
      
      // Add email info to response
      res.status(201).json({
        ...savedIssue.toObject ? savedIssue.toObject() : savedIssue,
        emailSent: true,
        departmentHead: emailResult.departmentHead
      });
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      
      // Still return the issue even if email fails
      res.status(201).json({
        ...savedIssue.toObject ? savedIssue.toObject() : savedIssue,
        emailSent: false,
        emailError: emailError.message
      });
    }
  } catch (err) {
    console.error('Error creating issue:', err);
    res.status(400).json({ error: err.message });
  }
});

// Get All Issues (Unsolved - Pending, Open, In Progress)
router.get('/', async (req, res) => {
  try {
    // Check MongoDB connection before querying
    if (global.mongoConnected && mongoose.connection.readyState === 1) {
      try {
        const issues = await Issue.find({ 
          status: { $in: ['Pending', 'Open', 'In Progress'] } 
        }).sort({ createdAt: -1 });
        res.json(issues);
        return;
      } catch (dbError) {
        console.log('MongoDB query failed, using in-memory storage:', dbError.message);
      }
    } else {
      console.log('MongoDB not connected, using in-memory storage');
    }
    
    // Use in-memory storage
    const unsolvedIssues = inMemoryIssues
      .filter(issue => ['Pending', 'Open', 'In Progress'].includes(issue.status))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(unsolvedIssues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get All Issues (all statuses)
router.get('/all', async (req, res) => {
  try {
    // Check MongoDB connection before querying
    if (global.mongoConnected && mongoose.connection.readyState === 1) {
      try {
        const issues = await Issue.find().sort({ createdAt: -1 });
        res.json(issues);
        return;
      } catch (dbError) {
        console.log('MongoDB query failed, using in-memory storage:', dbError.message);
      }
    } else {
      console.log('MongoDB not connected, using in-memory storage');
    }
    
    // Use in-memory storage
    const allIssues = inMemoryIssues
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(allIssues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Flexible search: by category, status, reporterEmail
router.get('/search', async (req, res) => {
  try {
    const { category, status, reporterEmail } = req.query;
    console.log(`Search endpoint called with category: ${category}, status: ${status}, reporterEmail: ${reporterEmail}`);

    // Build query
    const query = {};
    if (category) query.category = category;
    if (status) query.status = status;
    if (reporterEmail) query.contactEmail = reporterEmail;

    // Check MongoDB connection before querying
    if (global.mongoConnected && mongoose.connection.readyState === 1) {
      try {
        console.log('Using MongoDB for search with query:', query);
        const issues = await Issue.find(query).sort({ createdAt: -1 });
        console.log(`MongoDB returned ${issues.length} issues`);
        return res.json(issues);
      } catch (dbError) {
        console.log('MongoDB search failed, using in-memory storage:', dbError.message);
      }
    } else {
      console.log('MongoDB not connected, using in-memory storage');
    }
    
    // Use in-memory storage
    console.log(`In-memory storage has ${inMemoryIssues.length} total issues`);
    let results = inMemoryIssues;
    if (category) {
      results = results.filter(i => i.category === category);
      console.log(`After filtering by category '${category}': ${results.length} issues`);
    }
    if (status) {
      results = results.filter(i => i.status === status);
      console.log(`After filtering by status '${status}': ${results.length} issues`);
    }
    if (reporterEmail) {
      results = results.filter(i => i.contactEmail === reporterEmail);
      console.log(`After filtering by reporterEmail '${reporterEmail}': ${results.length} issues`);
    }
    results = results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    console.log(`Returning ${results.length} issues from search`);
    return res.json(results);
  } catch (err) {
    console.error('Search endpoint error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Fetch issues by reporter (shorthand)
router.get('/by-reporter', async (req, res) => {
  const { email, category, status } = req.query;
  if (!email) return res.status(400).json({ error: 'email is required' });
  const query = { contactEmail: email };
  if (category) query.category = category;
  if (status) query.status = status;
  try {
    // Check MongoDB connection before querying
    if (global.mongoConnected && mongoose.connection.readyState === 1) {
      try {
        const issues = await Issue.find(query).sort({ createdAt: -1 });
        res.json(issues);
        return;
      } catch (dbError) {
        console.log('MongoDB query failed, using in-memory storage:', dbError.message);
      }
    } else {
      console.log('MongoDB not connected, using in-memory storage');
    }
    
    // Use in-memory storage
    let results = inMemoryIssues.filter(i => i.contactEmail === email);
    if (category) results = results.filter(i => i.category === category);
    if (status) results = results.filter(i => i.status === status);
    results = results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get One Issue
router.get('/:id', async (req, res) => {
  try {
    // Try MongoDB first
    try {
      const issue = await Issue.findById(req.params.id);
      if (!issue) {
        // Check in-memory storage
        const memIssue = inMemoryIssues.find(i => i._id === req.params.id);
        if (!memIssue) return res.status(404).json({ error: "Issue not found" });
        return res.json(memIssue);
      }
      res.json(issue);
    } catch (dbError) {
      console.log('MongoDB query failed, using in-memory storage:', dbError.message);
      
      // Use in-memory storage
      const issue = inMemoryIssues.find(i => i._id === req.params.id);
      if (!issue) return res.status(404).json({ error: "Issue not found" });
      res.json(issue);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Issue Status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    // Try MongoDB first
    try {
      const issue = await Issue.findByIdAndUpdate(
        req.params.id, 
        { status }, 
        { new: true }
      );
      if (!issue) {
        // Check in-memory storage
        const memIssueIndex = inMemoryIssues.findIndex(i => i._id === req.params.id);
        if (memIssueIndex === -1) return res.status(404).json({ error: "Issue not found" });
        
        inMemoryIssues[memIssueIndex].status = status;
        inMemoryIssues[memIssueIndex].updatedAt = new Date();
        return res.json(inMemoryIssues[memIssueIndex]);
      }
      res.json(issue);
    } catch (dbError) {
      console.log('MongoDB update failed, using in-memory storage:', dbError.message);
      
      // Use in-memory storage
      const issueIndex = inMemoryIssues.findIndex(i => i._id === req.params.id);
      if (issueIndex === -1) return res.status(404).json({ error: "Issue not found" });
      
      inMemoryIssues[issueIndex].status = status;
      inMemoryIssues[issueIndex].updatedAt = new Date();
      res.json(inMemoryIssues[issueIndex]);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper function to get department head email
function getDepartmentHeadEmail(category) {
  const departmentHeads = require('../config/departmentHeads');
  return departmentHeads[category]?.email || 'general@city.gov';
}

module.exports = router;
