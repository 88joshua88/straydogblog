const express = require('express');
const Adventure = require('../models/Adventure');
const User = require('../models/User');

const router = express.Router();

function requireUser(req, res, next) {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ message: 'Not authenticated.' });
  req.userId = userId;
  next();
}

// POST /api/adventures — create
router.post('/', requireUser, async (req, res) => {
  try {
    const { title, type, featuredImage } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Title is required.' });
    if (!type) return res.status(400).json({ message: 'Adventure type is required.' });
    const adventure = await Adventure.create({
      title: title.trim(), type, featuredImage: featuredImage || '', author: req.userId,
    });
    res.status(201).json(adventure);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
});

// GET /api/adventures/mine — current user's adventures (must stay before /:id)
router.get('/mine', requireUser, async (req, res) => {
  try {
    const adventures = await Adventure.find({ author: req.userId })
      .sort({ createdAt: -1 })
      .select('title type featuredImage status checkpoints createdAt');
    res.json(adventures);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/adventures/saved — adventures the user has bookmarked (must stay before /:id)
router.get('/saved', requireUser, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('savedTrips');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const adventures = await Adventure.find({ _id: { $in: user.savedTrips } })
      .sort({ createdAt: -1 })
      .populate('author', 'name username avatar')
      .select('title type featuredImage author checkpoints createdAt status');
    res.json(adventures);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/adventures — public feed of completed adventures
router.get('/', async (req, res) => {
  try {
    const filter = { status: 'completed' };
    if (req.query.type) filter.type = req.query.type;
    const adventures = await Adventure.find(filter)
      .sort({ createdAt: -1 })
      .populate('author', 'name username avatar')
      .select('title type featuredImage author checkpoints createdAt');
    res.json(adventures);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/adventures/:id — single adventure; includes isSaved if authenticated
router.get('/:id', async (req, res) => {
  try {
    const adventure = await Adventure.findById(req.params.id)
      .populate('author', 'name username avatar');
    if (!adventure) return res.status(404).json({ message: 'Adventure not found.' });

    const userId = req.headers['x-user-id'];
    let isSaved = false;
    if (userId) {
      isSaved = !!(await User.exists({ _id: userId, savedTrips: adventure._id }));
    }

    res.json({ ...adventure.toObject(), isSaved });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/adventures/:id — update adventure fields + full checkpoint replacement
router.put('/:id', requireUser, async (req, res) => {
  try {
    const adventure = await Adventure.findById(req.params.id);
    if (!adventure) return res.status(404).json({ message: 'Adventure not found.' });
    if (adventure.author.toString() !== req.userId) return res.status(403).json({ message: 'Not your adventure.' });

    const { title, featuredImage, status, type, checkpoints } = req.body;
    if (title !== undefined) adventure.title = title;
    if (featuredImage !== undefined) adventure.featuredImage = featuredImage;
    if (status !== undefined) adventure.status = status;
    if (type !== undefined) adventure.type = type;

    if (checkpoints !== undefined) {
      adventure.checkpoints = checkpoints.map(cp => {
        const isNew = !cp._id || String(cp._id).startsWith('new_');
        const mapped = {
          title: cp.title || '',
          text: cp.text || '',
          image: cp.image || '',
          videoLink: cp.videoLink || '',
          location: cp.location
            ? { name: cp.location.name || '', lat: cp.location.lat ?? null, lng: cp.location.lng ?? null }
            : { name: '' },
          date: cp.date ? new Date(cp.date) : new Date(),
        };
        if (!isNew) mapped._id = cp._id;
        return mapped;
      });
    }

    await adventure.save({ validateBeforeSave: false });
    res.json(adventure);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
});

// POST /api/adventures/:id/checkpoints — add a checkpoint
router.post('/:id/checkpoints', requireUser, async (req, res) => {
  try {
    const adventure = await Adventure.findById(req.params.id);
    if (!adventure) return res.status(404).json({ message: 'Adventure not found.' });
    if (adventure.author.toString() !== req.userId) return res.status(403).json({ message: 'Not your adventure.' });
    if (adventure.status === 'completed') return res.status(400).json({ message: 'Adventure is already completed.' });

    const { title, text, image, videoLink, location, date } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Checkpoint text is required.' });
    if (!location?.name?.trim()) return res.status(400).json({ message: 'Location is required.' });

    adventure.checkpoints.push({
      title: title || '',
      text: text.trim(),
      image: image || '',
      videoLink: videoLink || '',
      location: { name: location.name, lat: location.lat, lng: location.lng },
      date: date ? new Date(date) : new Date(),
    });
    await adventure.save();
    res.status(201).json(adventure);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
});

// POST /api/adventures/:id/save — bookmark an adventure
router.post('/:id/save', requireUser, async (req, res) => {
  try {
    const adventure = await Adventure.findById(req.params.id);
    if (!adventure) return res.status(404).json({ message: 'Adventure not found.' });
    if (adventure.author.toString() === req.userId) {
      return res.status(400).json({ message: "You can't save your own adventure." });
    }
    await User.findByIdAndUpdate(req.userId, { $addToSet: { savedTrips: adventure._id } });
    res.json({ saved: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/adventures/:id/save — remove bookmark
router.delete('/:id/save', requireUser, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.userId, { $pull: { savedTrips: req.params.id } });
    res.json({ saved: false });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
