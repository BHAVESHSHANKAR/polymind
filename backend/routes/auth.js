const express = require('express');
const passport = require('passport');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const signupValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Email/Password Signup
router.post('/signup', signupValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      // If user exists with Google auth only, allow adding password
      if (existingUser.authProvider === 'google' && !existingUser.password) {
        // Hash password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        // Add password authentication to existing Google account
        existingUser.addPasswordAuth(hashedPassword);
        await existingUser.save();
        
        // Log the user in
        req.login(existingUser, (err) => {
          if (err) {
            console.error('Auto-login after password addition failed:', err);
            return res.status(500).json({ error: 'Password added but login failed' });
          }

          console.log(`User ${existingUser.name} added password auth to existing Google account`);
          return res.status(200).json({
            message: 'Password authentication added to your Google account',
            user: existingUser.toJSON(),
            accountLinked: true
          });
        });
        return;
      } else {
        return res.status(400).json({ 
          error: 'User already exists with this email',
          suggestion: existingUser.authProvider === 'google' ? 'Try signing in with Google' : 'Try signing in with your password'
        });
      }
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      authProvider: 'email',
      isEmailVerified: false,
      loginCount: 1
    });

    await user.save();

    // Log the user in
    req.login(user, (err) => {
      if (err) {
        console.error('Auto-login after signup failed:', err);
        return res.status(500).json({ error: 'Account created but login failed' });
      }

      console.log(`New user ${user.name} signed up via email`);
      res.status(201).json({
        message: 'Account created successfully',
        user: user.toJSON()
      });
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// Email/Password Login
router.post('/login', loginValidation, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }

  passport.authenticate('local', (err, user, info) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).json({ error: 'Login failed' });
    }

    if (!user) {
      return res.status(401).json({ 
        error: info.message || 'Invalid credentials' 
      });
    }

    req.login(user, (err) => {
      if (err) {
        console.error('Session creation failed:', err);
        return res.status(500).json({ error: 'Login failed' });
      }

      res.json({
        message: 'Login successful',
        user: user.toJSON()
      });
    });
  })(req, res, next);
});

// Debug route to check session status
router.get('/session-status', (req, res) => {
  res.set({
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  });

  res.json({
    isAuthenticated: req.isAuthenticated(),
    sessionID: req.sessionID,
    user: req.user ? {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email
    } : null,
    timestamp: new Date().toISOString()
  });
});

// Force clear session (for testing)
router.post('/force-clear', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to clear session' });
    }

    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to destroy session' });
      }

      res.clearCookie('connect.sid', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      res.json({ message: 'Session forcefully cleared', timestamp: new Date().toISOString() });
    });
  });
});

// Google Auth Routes
router.get('/google/login', (req, res, next) => {
  passport.authenticate('google', {
    scope: ['openid', 'profile', 'email'],
    prompt: 'select_account',
    accessType: 'offline',
    includeGrantedScopes: true
  })(req, res, next);
});

router.get('/google/signup', (req, res, next) => {
  passport.authenticate('google', {
    scope: ['openid', 'profile', 'email'],
    prompt: 'select_account consent',
    accessType: 'offline',
    includeGrantedScopes: true
  })(req, res, next);
});

// Backward compatibility - redirect to login
router.get('/google', (req, res, next) => {
  passport.authenticate('google', {
    scope: ['openid', 'profile', 'email'],
    prompt: 'select_account',
    accessType: 'offline'
  })(req, res, next);
});

// Google callback route
router.get('/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:3000'}?auth=error`
  }),
  (req, res) => {
    // Regenerate session on successful login for security
    req.session.regenerate((err) => {
      if (err) {
        console.error('Session regeneration error:', err);
        return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}?auth=error`);
      }

      // Re-save user data after session regeneration
      req.session.passport = { user: req.user._id };
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}?auth=error`);
        }

        console.log(`New session created for user ${req.user.name}: ${req.sessionID}`);
        
        // Check if request is from mobile app
        const userAgent = req.get('User-Agent') || '';
        const isMobile = userAgent.includes('Expo') || req.query.mobile === 'true';
        
        if (isMobile) {
          // For mobile, show a success page that can be closed
          res.send(`
            <!DOCTYPE html>
            <html>
            <head>
              <title>Login Successful</title>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  margin: 0;
                  padding: 20px;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  min-height: 100vh;
                  color: white;
                }
                .container {
                  text-align: center;
                  background: rgba(255,255,255,0.1);
                  padding: 40px;
                  border-radius: 20px;
                  backdrop-filter: blur(10px);
                  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
                }
                .success-icon {
                  font-size: 64px;
                  margin-bottom: 20px;
                }
                h1 {
                  margin: 0 0 10px 0;
                  font-size: 28px;
                  font-weight: 600;
                }
                p {
                  margin: 0 0 30px 0;
                  font-size: 16px;
                  opacity: 0.9;
                }
                .close-btn {
                  background: rgba(255,255,255,0.2);
                  border: 2px solid rgba(255,255,255,0.3);
                  color: white;
                  padding: 12px 24px;
                  border-radius: 25px;
                  font-size: 16px;
                  font-weight: 600;
                  cursor: pointer;
                  transition: all 0.3s ease;
                }
                .close-btn:hover {
                  background: rgba(255,255,255,0.3);
                  transform: translateY(-2px);
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="success-icon">✅</div>
                <h1>Login Successful!</h1>
                <p>You have been successfully signed in with Google.<br>You can now close this window and return to the app.</p>
                <button class="close-btn" onclick="window.close()">Close Window</button>
              </div>
              <script>
                // Auto-close after 3 seconds
                setTimeout(() => {
                  window.close();
                }, 3000);
              </script>
            </body>
            </html>
          `);
        } else {
          res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}?auth=success`);
        }
      });
    });
  }
);

// Logout
router.post('/logout', (req, res) => {
  const userName = req.user?.name;
  const sessionId = req.sessionID;

  req.logout((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'Logout failed' });
    }

    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
        return res.status(500).json({ error: 'Session cleanup failed' });
      }

      const cookieOptions = {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      };

      res.clearCookie('connect.sid', cookieOptions);
      res.clearCookie('session', cookieOptions);
      res.clearCookie('sess', cookieOptions);

      res.set({
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });

      console.log(`User ${userName} (Session: ${sessionId}) logged out successfully`);
      res.json({
        message: 'Logged out successfully',
        timestamp: new Date().toISOString(),
        googleLogoutUrl: 'https://accounts.google.com/logout'
      });
    });
  });
});

// Get current user
router.get('/user', isAuthenticated, (req, res) => {
  res.set({
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  });

  res.json({
    ...req.user.toJSON(),
    sessionInfo: {
      expiresAt: req.session.cookie._expires,
      lastActivity: req.session.lastActivity || new Date(),
      sessionId: req.sessionID
    }
  });
});

// Development login endpoint (only for development)
router.post('/dev-login', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Development endpoint not available in production' });
  }

  try {
    const { email, name, authProvider } = req.body;

    // Check if user exists
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Create a development user
      user = new User({
        name: name || 'Development User',
        email: email.toLowerCase(),
        authProvider: authProvider || 'google',
        isEmailVerified: true,
        loginCount: 1,
        googleId: 'dev_' + Date.now() // Fake Google ID for dev
      });
      await user.save();
      console.log(`Development user created: ${user.name}`);
    } else {
      // Update login info
      await user.updateLoginInfo();
      console.log(`Development user logged in: ${user.name}`);
    }

    // Log the user in
    req.login(user, (err) => {
      if (err) {
        console.error('Dev login session error:', err);
        return res.status(500).json({ error: 'Session creation failed' });
      }

      res.json({
        message: 'Development login successful',
        user: user.toJSON()
      });
    });

  } catch (error) {
    console.error('Dev login error:', error);
    res.status(500).json({ error: 'Development login failed' });
  }
});

// Session refresh endpoint
router.post('/refresh', isAuthenticated, (req, res) => {
  req.session.regenerate((err) => {
    if (err) {
      return res.status(500).json({ error: 'Session refresh failed' });
    }

    req.session.passport = { user: req.user._id };
    req.session.lastActivity = new Date();

    req.session.save((err) => {
      if (err) {
        return res.status(500).json({ error: 'Session save failed' });
      }

      res.json({
        message: 'Session refreshed',
        expiresAt: req.session.cookie._expires,
        sessionId: req.sessionID
      });
    });
  });
});

// Get account linking status
router.get('/account-status', isAuthenticated, (req, res) => {
  const user = req.user;
  const hasPassword = !!user.password;
  const hasGoogle = !!user.googleId;
  
  res.json({
    authProvider: user.authProvider,
    availableAuthMethods: {
      email: hasPassword,
      google: hasGoogle
    },
    canAddPassword: hasGoogle && !hasPassword,
    canLinkGoogle: hasPassword && !hasGoogle,
    accountCreatedAt: user.createdAt,
    lastLogin: user.lastLogin,
    loginCount: user.loginCount
  });
});

// Add password to Google-only account
router.post('/add-password', isAuthenticated, signupValidation.slice(1), async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const user = req.user;
    
    // Check if user already has password
    if (user.password) {
      return res.status(400).json({ 
        error: 'Account already has password authentication' 
      });
    }

    // Check if user has Google auth
    if (!user.googleId) {
      return res.status(400).json({ 
        error: 'This feature is only available for Google accounts' 
      });
    }

    const { password } = req.body;

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Add password authentication
    user.addPasswordAuth(hashedPassword);
    await user.save();

    console.log(`User ${user.name} added password auth to Google account`);
    res.json({
      message: 'Password authentication added successfully',
      authProvider: user.authProvider,
      availableAuthMethods: {
        email: true,
        google: true
      }
    });

  } catch (error) {
    console.error('Add password error:', error);
    res.status(500).json({ error: 'Failed to add password authentication' });
  }
});

module.exports = router;