# Notification System Setup Guide

This guide explains how to set up and use the enhanced notification system for the Issue Reporting System.

## Features Added

1. **Bell Icon**: Appears next to the profile icon for Water Leakage department heads
2. **Real-time Notifications**: Shows count of unread issues
3. **Dropdown Interface**: Displays unread and recent issues with details
4. **Photo Support**: Shows attached photos as thumbnails
5. **Auto-update**: Real-time updates every 10 seconds

## Backend Changes

### New Models and Fields

- **Issue Model**: Added `readBy`, `isRead`, and `departmentHeadEmail` fields
- **User Model**: Added `departmentHead` role and category assignment
- **New Routes**: `/api/notifications` endpoints for notification management

### New API Endpoints

- `GET /api/notifications/count` - Get unread count
- `GET /api/notifications/unread` - Get unread issues
- `GET /api/notifications/recent` - Get recent issues
- `PATCH /api/notifications/:id/read` - Mark issue as read
- `PATCH /api/notifications/mark-multiple-read` - Mark multiple issues as read

## Frontend Changes

### New Components

- **NotificationContext**: Manages notification state and real-time updates
- **NotificationBell**: Bell icon with dropdown interface
- **Enhanced Navbar**: Includes notification bell for department heads

### Real-time Updates

- Polling every 10 seconds for new notifications
- Automatic count updates
- Real-time issue status changes

## Setup Instructions

### 1. Install Dependencies

```bash
# Server dependencies
cd server
npm install

# Frontend dependencies
cd ../react-app
npm install
```

### 2. Set Up Department Head User

```bash
cd server
npm run setup-department-head
```

This creates a user with:
- Email: `manjari.raveendran@gmail.com`
- Password: `password123`
- Role: `departmentHead`
- Category: `Water Leakage`

### 3. Start the Application

```bash
# Start backend server
cd server
npm run dev

# Start frontend (in new terminal)
cd react-app
npm start
```

### 4. Test the System

1. **Login as Department Head**:
   - Use `manjari.raveendran@gmail.com` / `password123`
   - Bell icon should appear next to profile

2. **Report a Water Leakage Issue**:
   - Go to Report Issue page
   - Select "Water Leakage" category
   - Fill form and submit
   - Bell count should update

3. **View Notifications**:
   - Click bell icon
   - See unread issues
   - Click issues to mark as read

## Database Schema Changes

### Issue Collection
```javascript
{
  // ... existing fields ...
  readBy: [{
    email: String,
    readAt: Date
  }],
  isRead: Boolean,
  departmentHeadEmail: String
}
```

### User Collection
```javascript
{
  // ... existing fields ...
  role: String, // 'departmentHead' added
  departmentHead: {
    category: String,
    department: String
  }
}
```

## Configuration

### Department Heads Configuration
Located in `server/config/departmentHeads.js`:
```javascript
'Water Leakage': {
  name: 'Emily Rodriguez',
  email: 'manjari.raveendran@gmail.com',
  department: 'Water Department'
}
```

### Environment Variables
Ensure these are set in your `.env` file:
```env
MONGO_URI=mongodb://localhost:27017/local-issues
JWT_SECRET=your-secret-key
```

## Troubleshooting

### Common Issues

1. **Bell not appearing**:
   - Check user role is `departmentHead`
   - Verify category assignment
   - Check browser console for errors

2. **Notifications not updating**:
   - Verify backend is running
   - Check network tab for API calls
   - Ensure authentication token is valid

3. **Photos not displaying**:
   - Check uploads folder permissions
   - Verify file paths in database
   - Check CORS configuration

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

## Security Considerations

- JWT tokens required for all notification endpoints
- Users can only access notifications for their assigned category
- File uploads are validated and restricted
- CORS properly configured for development

## Performance Notes

- Polling interval: 10 seconds (configurable)
- Maximum 20 issues per request
- Images served as static files
- Efficient database queries with proper indexing

## Future Enhancements

- WebSocket support for real-time updates
- Push notifications
- Email notifications for critical issues
- Mobile app support
- Advanced filtering and search
