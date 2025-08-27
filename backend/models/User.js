const mongoose = require('mongoose');
const crypto = require('crypto');

// User Schema
const userSchema = new mongoose.Schema({
  googleId: { type: String, sparse: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String }, // For email/password auth
  photo: String,
  isActive: { type: Boolean, default: true },
  isEmailVerified: { type: Boolean, default: false },
  authProvider: { type: String, enum: ['google', 'email', 'both'], default: 'email' },
  loginCount: { type: Number, default: 0 },
  // Encrypted API keys
  apiKeys: {
    openRouter: {
      encrypted: String,
      iv: String,
      createdAt: Date,
      updatedAt: Date
    },
    groq: {
      encrypted: String,
      iv: String,
      createdAt: Date,
      updatedAt: Date
    },
    gemini: {
      encrypted: String,
      iv: String,
      createdAt: Date,
      updatedAt: Date
    }
  },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Add indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });

// Instance methods
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.googleId;
  return user;
};

userSchema.methods.updateLoginInfo = function() {
  this.lastLogin = new Date();
  this.loginCount += 1;
  this.updatedAt = new Date();
  return this.save();
};

userSchema.methods.linkGoogleAccount = function(googleId, profileData) {
  this.googleId = googleId;
  this.photo = profileData.photo || this.photo;
  this.name = profileData.name || this.name;
  this.isEmailVerified = true;
  
  // Update auth provider based on current state
  if (this.authProvider === 'email' && this.password) {
    this.authProvider = 'both'; // User has both email/password and Google
  } else {
    this.authProvider = 'google';
  }
  
  this.updatedAt = new Date();
  return this;
};

userSchema.methods.addPasswordAuth = function(hashedPassword) {
  this.password = hashedPassword;
  
  // Update auth provider based on current state
  if (this.authProvider === 'google' && this.googleId) {
    this.authProvider = 'both'; // User has both Google and email/password
  } else {
    this.authProvider = 'email';
  }
  
  this.updatedAt = new Date();
  return this;
};

// API Key encryption methods
userSchema.methods.setOpenRouterKey = function(apiKey) {
  if (!apiKey || apiKey.trim() === '') {
    this.apiKeys = this.apiKeys || {};
    this.apiKeys.openRouter = undefined;
    this.updatedAt = new Date();
    return this;
  }

  const algorithm = 'aes-256-cbc';
  const secretKey = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here';
  const key = crypto.scryptSync(secretKey, 'salt', 32);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(apiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  this.apiKeys = this.apiKeys || {};
  this.apiKeys.openRouter = {
    encrypted: encrypted,
    iv: iv.toString('hex'),
    createdAt: new Date(),
    updatedAt: new Date()
  };
  this.updatedAt = new Date();
  return this;
};

userSchema.methods.getOpenRouterKey = function() {
  if (!this.apiKeys || !this.apiKeys.openRouter || !this.apiKeys.openRouter.encrypted) {
    return null;
  }

  try {
    const algorithm = 'aes-256-cbc';
    const secretKey = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here';
    const key = crypto.scryptSync(secretKey, 'salt', 32);
    const iv = Buffer.from(this.apiKeys.openRouter.iv, 'hex');
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(this.apiKeys.openRouter.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Error decrypting OpenRouter key:', error);
    return null;
  }
};

userSchema.methods.hasOpenRouterKey = function() {
  return !!(this.apiKeys && this.apiKeys.openRouter && this.apiKeys.openRouter.encrypted);
};

// Groq API Key methods
userSchema.methods.setGroqKey = function(apiKey) {
  if (!apiKey || apiKey.trim() === '') {
    this.apiKeys = this.apiKeys || {};
    this.apiKeys.groq = undefined;
    this.updatedAt = new Date();
    return this;
  }

  const algorithm = 'aes-256-cbc';
  const secretKey = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here';
  const key = crypto.scryptSync(secretKey, 'salt', 32);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(apiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  this.apiKeys = this.apiKeys || {};
  this.apiKeys.groq = {
    encrypted: encrypted,
    iv: iv.toString('hex'),
    createdAt: new Date(),
    updatedAt: new Date()
  };
  this.updatedAt = new Date();
  return this;
};

userSchema.methods.getGroqKey = function() {
  if (!this.apiKeys || !this.apiKeys.groq || !this.apiKeys.groq.encrypted) {
    return null;
  }

  try {
    const algorithm = 'aes-256-cbc';
    const secretKey = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here';
    const key = crypto.scryptSync(secretKey, 'salt', 32);
    const iv = Buffer.from(this.apiKeys.groq.iv, 'hex');
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(this.apiKeys.groq.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Error decrypting Groq key:', error);
    return null;
  }
};

userSchema.methods.hasGroqKey = function() {
  return !!(this.apiKeys && this.apiKeys.groq && this.apiKeys.groq.encrypted);
};

// Gemini API Key methods
userSchema.methods.setGeminiKey = function(apiKey) {
  if (!apiKey || apiKey.trim() === '') {
    this.apiKeys = this.apiKeys || {};
    this.apiKeys.gemini = undefined;
    this.updatedAt = new Date();
    return this;
  }

  const algorithm = 'aes-256-cbc';
  const secretKey = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here';
  const key = crypto.scryptSync(secretKey, 'salt', 32);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(apiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  this.apiKeys = this.apiKeys || {};
  this.apiKeys.gemini = {
    encrypted: encrypted,
    iv: iv.toString('hex'),
    createdAt: new Date(),
    updatedAt: new Date()
  };
  this.updatedAt = new Date();
  return this;
};

userSchema.methods.getGeminiKey = function() {
  if (!this.apiKeys || !this.apiKeys.gemini || !this.apiKeys.gemini.encrypted) {
    return null;
  }

  try {
    const algorithm = 'aes-256-cbc';
    const secretKey = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here';
    const key = crypto.scryptSync(secretKey, 'salt', 32);
    const iv = Buffer.from(this.apiKeys.gemini.iv, 'hex');
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(this.apiKeys.gemini.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Error decrypting Gemini key:', error);
    return null;
  }
};

userSchema.methods.hasGeminiKey = function() {
  return !!(this.apiKeys && this.apiKeys.gemini && this.apiKeys.gemini.encrypted);
};

module.exports = mongoose.model('User', userSchema);