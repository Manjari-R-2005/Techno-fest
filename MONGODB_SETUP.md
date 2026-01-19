# MongoDB Setup Guide

## Quick Fix Options

### Option 1: MongoDB Atlas (Cloud Database) - Recommended
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (free tier available)
4. Create a database user with username/password
5. Whitelist your IP address (or use 0.0.0.0/0 for development)
6. Get your connection string and update `.env` file:

```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/local_issues?retryWrites=true&w=majority
```

### Option 2: Install MongoDB Locally
1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Install MongoDB following the installation wizard
3. Start MongoDB service:
   ```
   net start MongoDB
   ```
4. Keep the current MONGO_URI in `.env` file

### Option 3: Use Docker (if you have Docker installed)
```bash
docker run --name mongodb -d -p 27017:27017 mongo:latest
```

## Testing Connection
After setting up MongoDB, restart your server:
```bash
npm start
```

You should see "MongoDB Connected: [host]" instead of the connection error.
