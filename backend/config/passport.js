const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Passport Local Strategy for email/password
passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, async (email, password, done) => {
  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return done(null, false, { message: 'Invalid email or password' });
    }

    if (!user.password) {
      const authMethod = user.authProvider === 'google' ? 'Google' : 'your linked account';
      return done(null, false, { message: `Please sign in with ${authMethod}` });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return done(null, false, { message: 'Invalid email or password' });
    }

    // Update login info
    await user.updateLoginInfo();
    console.log(`User ${user.name} logged in via email (Login #${user.loginCount})`);

    return done(null, user);
  } catch (error) {
    console.error('Local auth error:', error);
    return done(error);
  }
}));

// Passport Google Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: `${process.env.SERVER_URL}/auth/google/callback`,
  passReqToCallback: true
}, async (req, accessToken, refreshToken, profile, done) => {
  try {
    // Check if user already exists by Google ID
    let user = await User.findOne({ googleId: profile.id });

    if (user) {
      // Existing user - update login info
      await user.updateLoginInfo();
      user.isActive = true;

      // Update profile info in case it changed
      user.name = profile.displayName;
      user.photo = profile.photos[0]?.value;

      await user.save();
      console.log(`User ${user.name} logged in via Google (Login #${user.loginCount})`);
      return done(null, user);
    } else {
      // Check if email already exists (different Google account)
      const existingEmailUser = await User.findOne({ email: profile.emails[0].value });

      if (existingEmailUser) {
        // Link Google account to existing email user
        existingEmailUser.linkGoogleAccount(profile.id, {
          name: profile.displayName,
          photo: profile.photos[0]?.value
        });
        await existingEmailUser.updateLoginInfo();
        await existingEmailUser.save();
        
        const linkType = existingEmailUser.password ? 'linked to existing email account' : 'updated Google account';
        console.log(`User ${existingEmailUser.name} ${linkType} (now has ${existingEmailUser.authProvider} auth)`);
        return done(null, existingEmailUser);
      }

      // New user - create account
      user = new User({
        googleId: profile.id,
        name: profile.displayName,
        email: profile.emails[0].value,
        photo: profile.photos[0]?.value,
        authProvider: 'google',
        isEmailVerified: true,
        loginCount: 1
      });

      await user.save();
      console.log(`New user ${user.name} signed up via Google`);
      return done(null, user);
    }
  } catch (error) {
    console.error('Google OAuth error:', error);
    return done(error, null);
  }
}));

// Serialize/Deserialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;