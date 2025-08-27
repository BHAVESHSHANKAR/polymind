# Backend API Documentation

## Project Structure

```
backend/
├── config/
│   └── passport.js          # Passport authentication strategies
├── middleware/
│   └── auth.js             # Authentication middleware
├── models/
│   └── User.js             # User model schema
├── routes/
│   ├── auth.js             # Authentication routes
│   └── api.js              # Protected API routes
├── index.js                # Main server file
└── package.json            # Dependencies
```

## Authentication Features

### Email/Password Authentication
- **POST /auth/signup** - Create new account with email/password
- **POST /auth/login** - Login with email/password
- Password hashing with bcryptjs (12 salt rounds)
- Input validation with express-validator

### Google OAuth Authentication
- **GET /auth/google/login** - Initiate Google OAuth login
- **GET /auth/google/signup** - Initiate Google OAuth signup
- **GET /auth/google/callback** - Handle OAuth callback

### Session Management
- **GET /auth/session-status** - Check current session status
- **POST /auth/logout** - Logout and destroy session
- **POST /auth/refresh** - Refresh session
- **GET /auth/user** - Get current user info

## User Model

```javascript
{
  googleId: String,           // Google OAuth ID (optional)
  name: String,              // User's full name
  email: String,             // Email address (unique)
  password: String,          // Hashed password (for email auth)
  photo: String,             // Profile photo URL
  isActive: Boolean,         // Account status
  isEmailVerified: Boolean,  // Email verification status
  authProvider: String,      // 'google' or 'email'
  loginCount: Number,        // Number of logins
  createdAt: Date,          // Account creation date
  lastLogin: Date,          // Last login timestamp
  updatedAt: Date           // Last update timestamp
}
```

## API Routes

### Protected Routes (require authentication)
- **GET /api/protected** - Test protected route
- **GET /api/users** - Get all users (admin)
- **PUT /api/user/profile** - Update user profile
- **DELETE /api/user/account** - Deactivate account

## Security Features

- Session-based authentication with MongoDB store
- CORS protection with allowed origins
- Password hashing with bcryptjs
- Session regeneration on login
- Automatic session cleanup
- Input validation and sanitization

## Environment Variables

```
MONGODB_URI=mongodb://localhost:27017/your-db
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
SESSION_SECRET=your-session-secret
SERVER_URL=http://localhost:3001
CLIENT_URL=http://localhost:3000
MOBILE_CLIENT_URL=exp://localhost:8081
NODE_ENV=development
```

## Usage

1. Install dependencies: `npm install`
2. Set up environment variables in `.env`
3. Start server: `npm run dev` (development) or `npm start` (production)

The server will run on port 3001 by default and connect to MongoDB with session storage.