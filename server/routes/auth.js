const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/email');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password, termsAccepted } = req.body;

    if (!name || !username || !email || !password || !termsAccepted) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const emailTaken = await User.findOne({ email: email.toLowerCase() });
    if (emailTaken) {
      return res.status(409).json({ field: 'email', message: 'An account with this email already exists.' });
    }

    const usernameTaken = await User.findOne({ username: username.toLowerCase() });
    if (usernameTaken) {
      return res.status(409).json({ field: 'username', message: 'That username is already taken.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name,
      username,
      email,
      password,
      termsAccepted,
      verificationToken,
    });

    try {
      await sendVerificationEmail({
        toEmail: user.email,
        toName: user.name,
        verificationToken,
        userId: user._id,
      });
    } catch (err) {
      console.error('Postmark verify error:', err.message);
    }

    res.status(201).json({
      message: 'Account created. Please check your email to verify your account.',
      user: { _id: user._id, name: user.name, username: user.username, email: user.email, avatar: user.avatar, coverPhoto: user.coverPhoto, bio: user.bio, location: user.location },
    });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.emailVerified) {
      return res.status(403).json({ code: 'EMAIL_NOT_VERIFIED', message: 'Please verify your email before signing in.' });
    }

    res.json({
      message: 'Login successful.',
      user: { _id: user._id, name: user.name, username: user.username, email: user.email, avatar: user.avatar, coverPhoto: user.coverPhoto, bio: user.bio, location: user.location },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// GET /api/auth/verify-email?token=&uid=
router.get('/verify-email', async (req, res) => {
  try {
    const { token, uid } = req.query;
    if (!token || !uid) return res.status(400).json({ message: 'Invalid verification link.' });

    const user = await User.findOne({ _id: uid, verificationToken: token });
    if (!user) return res.status(400).json({ message: 'Invalid or expired verification link.' });

    user.emailVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({
      message: 'Email verified successfully.',
      user: { _id: user._id, name: user.name, username: user.username, email: user.email, avatar: user.avatar, coverPhoto: user.coverPhoto, bio: user.bio, location: user.location },
    });
  } catch (err) {
    console.error('Verify email error:', err.message);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.json({ message: 'If that email is registered, a reset link has been sent.' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
    await user.save();

    try {
      await sendPasswordResetEmail({
        toEmail: user.email,
        toName: user.name,
        resetToken,
      });
    } catch (err) {
      console.error('Postmark reset error:', err.message);
      return res.status(500).json({ message: 'Failed to send reset email. Please try again.' });
    }

    res.json({ message: 'If that email is registered, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ message: 'Token and new password are required.' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' });

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: 'Reset link is invalid or has expired.' });

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err.message);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// POST /api/auth/resend-verification
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || user.emailVerified) {
      return res.json({ message: 'If that account exists and is unverified, a new link has been sent.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    await user.save();

    try {
      await sendVerificationEmail({
        toEmail: user.email,
        toName: user.name,
        verificationToken,
        userId: user._id,
      });
    } catch (err) {
      console.error('Postmark resend error:', err.message);
      return res.status(500).json({ message: 'Failed to send email. Please try again.' });
    }

    res.json({ message: 'Verification email sent.' });
  } catch (err) {
    console.error('Resend verification error:', err.message);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

module.exports = router;
