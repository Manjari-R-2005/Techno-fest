# Local Issues Reporting App

A premium local issues reporting application with a modern UI and comprehensive functionality.

## Features

- 🏠 **Home Page** - Welcome page with app overview and navigation
- 📝 **Report Issues** - Comprehensive form with file uploads
- 👀 **View Issues** - Display unsolved issues with filtering and search
- 📖 **About Us** - Information about the application
- 📚 **Success Stories** - Community success stories
- 📞 **Contact Us** - Contact information and form

## Tech Stack

- **Frontend**: React.js with Vite
- **Backend**: Node.js with Express
- **Database**: MongoDB (with in-memory fallback)
- **File Uploads**: Multer
- **Styling**: Custom CSS with premium design

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (optional - app works with in-memory storage)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd local-issues-app
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../react-app
   npm install
   ```

4. **Create uploads directory**
   ```bash
   cd ../server
   mkdir uploads
   ```

### Running the Application

1. **Start the server**
   ```bash
   cd server
   npm start
   ```
   The server will run on `http://localhost:5000`

2. **Start the React app**
   ```bash
   cd react-app
   npm run dev
   ```
   The app will run on `http://localhost:5173`

### Database Setup (Optional)

If you want to use MongoDB:

1. Install MongoDB locally or use MongoDB Atlas
2. Create a `.env` file in the server directory:
   ```
   MONGO_URI=mongodb://localhost:27017/local-issues
   PORT=5000
   NODE_ENV=development
   ```

The app will automatically fall back to in-memory storage if MongoDB is not available.

## API Endpoints

- `POST /api/issues` - Create new issue (with file uploads)
- `POST /api/issues/json` - Create new issue (JSON only)
- `GET /api/issues` - Get unsolved issues
- `GET /api/issues/all` - Get all issues
- `GET /api/issues/:id` - Get specific issue
- `PATCH /api/issues/:id/status` - Update issue status

## File Uploads

The app supports:
- **Images**: JPG, PNG, GIF
- **Videos**: MP4, MOV, AVI
- **Max file size**: 10MB
- **Max files per issue**: 5

## Testing

Run the test script to verify API functionality:
```bash
node test-api.js
```

## Features Overview

### Report Issues Form
- Comprehensive form with all necessary fields
- File upload support for evidence
- Form validation and error handling
- Success feedback and redirect

### View Issues Page
- Display unsolved issues sorted by recent additions
- Filter by category and status
- Search functionality
- Premium card-based layout
- Issue statistics

### Navigation
- Responsive navbar with all page links
- Premium styling and animations
- Mobile-friendly design

## Troubleshooting

1. **Server won't start**: Check if port 5000 is available
2. **File uploads fail**: Ensure the `uploads` directory exists
3. **MongoDB connection fails**: The app will use in-memory storage
4. **CORS errors**: Check that the server is running on the correct port

## Development

- The app uses in-memory storage by default for development
- File uploads are stored in the `server/uploads` directory
- All API responses include proper error handling
- The frontend includes loading states and error messages

## License

This project is licensed under the MIT License. 