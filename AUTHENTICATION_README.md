# CivicPulse Authentication System

This document describes the authentication system implemented for the CivicPulse application.

## Features

### Backend (Node.js/Express)
- **User Registration**: Complete signup with validation
- **User Login**: Secure authentication with JWT tokens
- **Password Hashing**: Bcrypt encryption for security
- **JWT Authentication**: Token-based session management
- **Profile Management**: View and update user profiles
- **MongoDB Integration**: User data stored in MongoDB

### Frontend (React)
- **Login Page**: Modern, responsive login form
- **Signup Page**: Comprehensive registration form with validation
- **Profile Page**: User profile management interface
- **Authentication Context**: Global state management for user sessions
- **Protected Routes**: Route protection based on authentication status
- **Responsive Design**: Mobile-friendly interface

## Backend API Endpoints

### Authentication Routes (`/api/auth`)

#### POST `/signup`
Register a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  }
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "role": "user"
  }
}
```

#### POST `/login`
Authenticate existing user.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "role": "user"
  }
}
```

#### GET `/profile`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLogin": "2024-01-01T00:00:00.000Z"
  }
}
```

#### PUT `/profile`
Update user profile (requires authentication).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "phone": "+1234567890",
  "address": {
    "street": "456 Oak Ave",
    "city": "Los Angeles",
    "state": "CA",
    "zipCode": "90210",
    "country": "USA"
  }
}
```

#### PUT `/change-password`
Change user password (requires authentication).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

#### POST `/logout`
Logout user (client-side token removal).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

## Database Schema

### User Model
```javascript
{
  firstName: String (required, max 50 chars),
  lastName: String (required, max 50 chars),
  email: String (required, unique, validated),
  password: String (required, min 6 chars, hashed),
  phone: String (optional, validated),
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  role: String (enum: 'user', 'admin', 'moderator', default: 'user'),
  isActive: Boolean (default: true),
  lastLogin: Date (default: now),
  profilePicture: String (default: ''),
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

## Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt with salt rounds of 12
2. **JWT Tokens**: Secure token-based authentication with 7-day expiration
3. **Input Validation**: Comprehensive validation on all user inputs
4. **Email Validation**: Proper email format validation
5. **Phone Validation**: International phone number format validation
6. **CORS Protection**: Cross-origin request protection
7. **Error Handling**: Secure error messages without exposing sensitive information

## Frontend Features

### Authentication Context
- Global state management for user authentication
- Automatic token persistence in localStorage
- Automatic token validation on app startup
- Logout functionality

### Form Validation
- Real-time validation feedback
- Required field validation
- Email format validation
- Password strength requirements
- Password confirmation matching

### User Experience
- Loading states during authentication
- Error message display
- Success message feedback
- Responsive design for all screen sizes
- Smooth animations and transitions

## Setup Instructions

### Backend Setup
1. Install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Create `.env` file:
   ```
   MONGO_URI=mongodb://localhost:27017/local-issues
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   PORT=5000
   ```

3. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup
1. Install dependencies:
   ```bash
   cd react-app
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

### Testing
Run the authentication test script:
```bash
node test-auth.js
```

## Usage

1. **Registration**: Users can create accounts with email, password, and optional profile information
2. **Login**: Users can sign in with their email and password
3. **Profile Management**: Users can view and edit their profile information
4. **Session Management**: Users remain logged in across browser sessions
5. **Logout**: Users can securely log out, clearing their session

## File Structure

```
├── server/
│   ├── models/
│   │   └── User.js              # User database model
│   ├── routes/
│   │   └── auth.js              # Authentication routes
│   └── server.js                # Main server file
├── react-app/src/
│   ├── context/
│   │   └── AuthContext.jsx      # Authentication context
│   ├── pages/
│   │   ├── Login.jsx            # Login page
│   │   ├── Login.css            # Login styles
│   │   ├── Signup.jsx           # Signup page
│   │   ├── Signup.css           # Signup styles
│   │   ├── Profile.jsx          # Profile page
│   │   └── Profile.css          # Profile styles
│   ├── components/
│   │   ├── Navbar.jsx           # Updated navbar with auth
│   │   └── Navbar.css           # Updated navbar styles
│   └── App.jsx                  # Updated with auth routes
└── test-auth.js                 # Authentication test script
```

## Future Enhancements

1. **Email Verification**: Email confirmation for new accounts
2. **Password Reset**: Forgot password functionality
3. **Social Login**: OAuth integration (Google, Facebook, etc.)
4. **Two-Factor Authentication**: Additional security layer
5. **Account Deletion**: User account removal functionality
6. **Admin Panel**: User management for administrators
7. **Activity Logging**: User activity tracking
8. **Rate Limiting**: API request rate limiting 