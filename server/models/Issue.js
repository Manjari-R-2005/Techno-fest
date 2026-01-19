const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, required: true },
  contactName: { type: String, required: true },
  contactEmail: { type: String, required: true },
  contactPhone: { type: String, required: true },
  address: { type: String, required: true },
  landmark: { type: String },
  images: [{ type: String }],
  videos: [{ type: String }],
  status: { type: String, default: 'Pending' },
  reportedBy: { type: String, default: 'Anonymous' },
  assignedTo: { type: String, default: 'Unassigned' },
  estimatedResolutionTime: { type: String, default: 'TBD' },
  notes: { type: String, default: '' },
  // New fields for notification tracking
  readBy: [{ 
    email: { type: String, required: true },
    readAt: { type: Date, default: Date.now }
  }],
  isRead: { type: Boolean, default: false },
  departmentHeadEmail: { type: String, required: true }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for checking if issue is read by a specific department head
issueSchema.virtual('isReadByDepartmentHead').get(function() {
  return this.readBy.length > 0;
});

// Method to mark issue as read by department head
issueSchema.methods.markAsRead = function(departmentHeadEmail) {
  const existingRead = this.readBy.find(read => read.email === departmentHeadEmail);
  if (!existingRead) {
    this.readBy.push({ email: departmentHeadEmail, readAt: new Date() });
    this.isRead = true;
  }
  return this.save();
};

// Method to check if issue is read by specific department head
issueSchema.methods.isReadBy = function(departmentHeadEmail) {
  return this.readBy.some(read => read.email === departmentHeadEmail);
};

module.exports = mongoose.model('Issue', issueSchema);
