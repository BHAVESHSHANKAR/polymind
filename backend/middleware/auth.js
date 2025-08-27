// Enhanced auth middleware with session validation
const isAuthenticated = (req, res, next) => {
  console.log('Auth check - Authenticated:', req.isAuthenticated(), 'User:', req.user?.email || 'None');
  
  if (req.isAuthenticated() && req.user) {
    // Update last activity
    req.session.lastActivity = new Date();
    return next();
  }
  
  // Ensure we always return JSON
  res.setHeader('Content-Type', 'application/json');
  res.status(401).json({ 
    error: 'Not authenticated',
    requiresAuth: true,
    sessionId: req.sessionID 
  });
};

// Optional auth middleware (doesn't block if not authenticated)
const optionalAuth = (req, res, next) => {
  if (req.isAuthenticated() && req.user) {
    req.session.lastActivity = new Date();
  }
  next();
};

module.exports = {
  isAuthenticated,
  optionalAuth
};