const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware: Authenticate JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, async (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    
    try {
      const user = await User.findById(decoded.userId);
      if (!user) return res.status(403).json({ error: 'User not found' });
      
      req.user = user;
      next();
    } catch (error) {
      return res.status(500).json({ error: 'Error fetching user' });
    }
  });
};

// Get unread issues count for department head
router.get('/count', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    if (user.role !== 'departmentHead' || !user.departmentHead?.category) {
      return res.status(403).json({ error: 'Access denied. Department head access required.' });
    }

    const category = user.departmentHead.category;
    const unreadCount = await Issue.countDocuments({
      category: category,
      'readBy.email': { $ne: user.email },
      status: 'Pending'
    });

    res.json({ unreadCount });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

// Get unread issues for department head
router.get('/unread', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    if (user.role !== 'departmentHead' || !user.departmentHead?.category) {
      return res.status(403).json({ error: 'Access denied. Department head access required.' });
    }

    const category = user.departmentHead.category;
    const unreadIssues = await Issue.find({
      category: category,
      'readBy.email': { $ne: user.email },
      status: 'Pending'
    }).sort({ createdAt: -1 }).limit(20);

    res.json(unreadIssues);
  } catch (error) {
    console.error('Error fetching unread issues:', error);
    res.status(500).json({ error: 'Failed to fetch unread issues' });
  }
});

// Get recent issues for department head (including read ones)
router.get('/recent', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    if (user.role !== 'departmentHead' || !user.departmentHead?.category) {
      return res.status(403).json({ error: 'Access denied. Department head access required.' });
    }

    const category = user.departmentHead.category;
    const recentIssues = await Issue.find({
      category: category,
      status: 'Pending'
    }).sort({ createdAt: -1 }).limit(20);

    res.json(recentIssues);
  } catch (error) {
    console.error('Error fetching recent issues:', error);
    res.status(500).json({ error: 'Failed to fetch recent issues' });
  }
});

// Mark issue as read by department head
router.patch('/:issueId/read', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    if (user.role !== 'departmentHead' || !user.departmentHead?.category) {
      return res.status(403).json({ error: 'Access denied. Department head access required.' });
    }

    const issue = await Issue.findById(req.params.issueId);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Verify the issue belongs to this department head's category
    if (issue.category !== user.departmentHead.category) {
      return res.status(403).json({ error: 'Access denied. Issue not in your department.' });
    }

    await issue.markAsRead(user.email);
    
    res.json({ message: 'Issue marked as read', issue });
  } catch (error) {
    console.error('Error marking issue as read:', error);
    res.status(500).json({ error: 'Failed to mark issue as read' });
  }
});

// Mark multiple issues as read
router.patch('/mark-multiple-read', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const { issueIds } = req.body;
    
    if (user.role !== 'departmentHead' || !user.departmentHead?.category) {
      return res.status(403).json({ error: 'Access denied. Department head access required.' });
    }

    if (!Array.isArray(issueIds)) {
      return res.status(400).json({ error: 'Issue IDs must be an array' });
    }

    const category = user.departmentHead.category;
    
    // Update all issues in the category
    const result = await Issue.updateMany(
      {
        _id: { $in: issueIds },
        category: category,
        'readBy.email': { $ne: user.email }
      },
      {
        $push: { readBy: { email: user.email, readAt: new Date() } },
        $set: { isRead: true }
      }
    );

    res.json({ 
      message: `${result.modifiedCount} issues marked as read`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Error marking multiple issues as read:', error);
    res.status(500).json({ error: 'Failed to mark issues as read' });
  }
});

module.exports = router;
