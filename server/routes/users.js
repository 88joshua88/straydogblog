const express = require('express');
const User = require('../models/User');
const Adventure = require('../models/Adventure');

const router = express.Router();

function requireUser(req, res, next) {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ message: 'Not authenticated.' });
  req.userId = userId;
  next();
}

// GET /api/users/me
router.get('/me', requireUser, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password -verificationToken');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/users/me
router.put('/me', requireUser, async (req, res) => {
  try {
    const allowed = ['name', 'bio', 'location', 'avatar', 'coverPhoto'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password -verificationToken');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/users/stats — dashboard stat cards
router.get('/stats', requireUser, async (req, res) => {
  try {
    const [adventures, user] = await Promise.all([
      Adventure.find({ author: req.userId }).select('checkpoints'),
      User.findById(req.userId).select('savedTrips'),
    ]);

    // Count unique countries from checkpoint location names
    const countries = new Set();
    for (const adv of adventures) {
      for (const cp of adv.checkpoints) {
        if (cp.location?.name) {
          const parts = cp.location.name.split(',');
          const country = parts[parts.length - 1].trim();
          if (country) countries.add(country);
        }
      }
    }

    res.json({
      adventures: adventures.length,
      saved: user?.savedTrips?.length || 0,
      countries: countries.size,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
