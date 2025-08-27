const express = require('express');
const session = require('express-session');
const cors = require('cors');
const mongoose = require('mongoose');
const MongoStore = require('connect-mongo');
require('dotenv').config();

// Import routes and config
const authRoutes = require('./routes/auth');
const apiRoutes = require('./routes/api');
const passport = require('./config/passport');

const app = express();
const PORT = process.env.PORT || 3001;

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  process.env.MOBILE_CLIENT_URL || 'exp://localhost:8081',
  'http://localhost:5173',
  'http://localhost:3000',
  'exp://10.37.63.173:8081',
  'exp://localhost:8081'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1 || origin.startsWith('exp://')) {
      return callback(null, true);
    }

    const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
    return callback(new Error(msg), false);
  },
  credentials: true
}));

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  name: 'connect.sid',
  resave: false,
  saveUninitialized: false,
  rolling: true, // Reset expiration on activity
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    touchAfter: 24 * 3600, // Lazy session update
    ttl: 2 * 60 * 60 // 2 hours session timeout
  }),
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 2 * 60 * 60 * 1000, // 2 hours instead of 24
    sameSite: 'lax'
  },
  genid: function (req) {
    return require('crypto').randomBytes(16).toString('hex');
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// Debug middleware to log session activity
app.use((req, res, next) => {
  if (req.path.startsWith('/auth/') || req.path.startsWith('/api/')) {
    console.log(`${req.method} ${req.path} - Session: ${req.sessionID} - Authenticated: ${req.isAuthenticated()} - User: ${req.user?.name || 'None'}`);
  }
  next();
});

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Backend server is running!' });
});

// Use route modules
app.use('/auth', authRoutes);
app.use('/api', apiRoutes);

// Periodic cleanup of expired sessions
setInterval(async () => {
  try {
    const User = require('./models/User');
    // Clean up inactive users (optional)
    const cutoffTime = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days
    await User.updateMany(
      { lastLogin: { $lt: cutoffTime }, isActive: true },
      { $set: { isActive: false } }
    );
    console.log('Cleaned up inactive users');
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}, 24 * 60 * 60 * 1000); // Run daily

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Session timeout: 2 hours`);
  console.log(`MongoDB session store enabled`);
});