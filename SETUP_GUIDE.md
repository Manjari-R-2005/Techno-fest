# 🚀 Complete Setup Guide - Fix Login Issues & Get System Working

## 🎯 **What We're Fixing**

1. **"Network error occurred" during login**
2. **Create department head user account**
3. **Implement Water Leakage Dashboard**
4. **Fix backend connectivity issues**

## 📋 **Prerequisites**

- Node.js (v14 or higher)
- MongoDB installed and running
- Git (to clone the repository)

## 🔧 **Step 1: Check MongoDB Status**

First, ensure MongoDB is running:

```bash
# On Windows (PowerShell)
mongod

# On macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

**Expected Output:** MongoDB should start without errors

## 🔧 **Step 2: Test Server Setup**

```bash
cd server
node test-server.js
```

**Expected Output:**
```
✅ MongoDB connection successful
✅ Express server started on port 5000
✅ Test endpoint: http://localhost:5000/test
✅ Server setup test completed successfully
```

## 🔧 **Step 3: Create Department Head User**

```bash
cd server
node create-user.js
```

**Expected Output:**
```
Connected to MongoDB
User created successfully
Setup completed successfully
```

## 🔧 **Step 4: Start the Backend Server**

```bash
cd server
npm start
```

**Expected Output:**
```
Server running on port 5000
MongoDB connected
```

## 🔧 **Step 5: Start the Frontend**

```bash
# In a new terminal
cd react-app
npm start
```

**Expected Output:**
```
Local: http://localhost:5173/
```

## 🧪 **Step 6: Test the Complete System**

### **6.1 Test Backend API**
Open browser and go to: `http://localhost:5000/test`
Should see: `{"message":"Server is working!","timestamp":"..."}`

### **6.2 Test Frontend**
Open browser and go to: `http://localhost:5173/`
Should see: CivicPulse homepage

### **6.3 Test Login**
1. Click **Login** button
2. Use credentials:
   - Email: `manjari.raveendran@gmail.com`
   - Password: `password123`
3. Should see: Success message and redirect to dashboard

### **6.4 Verify Bell Icon**
After login, look for:
- 🔔 Bell icon next to profile (NEW!)
- "Water Leakage Dashboard" link in navigation
- User role shows as department head

## 🔍 **Troubleshooting Common Issues**

### **Issue 1: "Network error occurred"**

**Symptoms:** Login fails with network error
**Causes:** Backend server not running, CORS issues, MongoDB not connected

**Solutions:**
```bash
# 1. Check if backend is running
curl http://localhost:5000/test

# 2. Check MongoDB status
mongo --eval "db.runCommand('ping')"

# 3. Restart backend server
cd server
npm start
```

### **Issue 2: MongoDB Connection Failed**

**Symptoms:** Server won't start, MongoDB connection error
**Solutions:**
```bash
# 1. Start MongoDB service
mongod

# 2. Check MongoDB port
netstat -an | findstr 27017

# 3. Test connection
mongo localhost:27017/local-issues
```

### **Issue 3: User Not Found**

**Symptoms:** Login says "Invalid email or password"
**Solutions:**
```bash
# 1. Recreate user
cd server
node create-user.js

# 2. Check database
mongo localhost:27017/local-issues
db.users.find({email: "manjari.raveendran@gmail.com"})
```

### **Issue 4: CORS Errors**

**Symptoms:** Browser console shows CORS errors
**Solutions:**
```bash
# 1. Check server.js CORS configuration
# 2. Ensure frontend runs on port 5173
# 3. Restart both frontend and backend
```

## 📱 **Testing the Complete Flow**

### **Test 1: Report a Water Leakage Issue**
1. Go to Report Issue page
2. Select "Water Leakage" category
3. Fill form with details
4. Upload a photo
5. Submit issue

### **Test 2: Check Notifications**
1. Login as department head
2. Look for bell icon with red badge
3. Click bell to see dropdown
4. Verify issue appears in notifications

### **Test 3: Water Leakage Dashboard**
1. Click "Water Leakage Dashboard" link
2. Should see all Water Leakage issues
3. Click on issue cards to view details
4. Photos should display as thumbnails

## 🎯 **Expected Results After Setup**

✅ **Backend Server:** Running on port 5000
✅ **MongoDB:** Connected and accessible
✅ **Department Head User:** Created with proper role
✅ **Frontend:** Running on port 5173
✅ **Login:** Works without network errors
✅ **Bell Icon:** Visible for department heads
✅ **Dashboard:** Shows Water Leakage issues
✅ **Photos:** Display properly in notifications

## 🚨 **Emergency Fixes**

### **If Nothing Works:**
```bash
# 1. Stop all processes
# 2. Clear node_modules
rm -rf server/node_modules
rm -rf react-app/node_modules

# 3. Reinstall dependencies
cd server && npm install
cd ../react-app && npm install

# 4. Restart everything
cd server && npm start
# New terminal: cd react-app && npm start
```

### **Reset Database:**
```bash
# Drop and recreate database
mongo localhost:27017/local-issues --eval "db.dropDatabase()"
# Then run create-user.js again
```

## 📞 **Getting Help**

If you still have issues:

1. **Check browser console** (F12) for error messages
2. **Check server terminal** for backend errors
3. **Verify MongoDB** is running and accessible
4. **Check ports** 5000 and 5173 are not blocked
5. **Restart everything** - sometimes this fixes mysterious issues

## 🎉 **Success Indicators**

You'll know everything is working when:
- Backend shows "Server running on port 5000"
- Frontend loads without errors
- Login works with department head credentials
- Bell icon appears after login
- Water Leakage Dashboard shows up
- You can report and view issues with photos

---

**Need more help?** Check the browser console and server terminal for specific error messages!
