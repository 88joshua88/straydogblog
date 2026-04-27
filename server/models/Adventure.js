const mongoose = require('mongoose');

const checkpointSchema = new mongoose.Schema(
  {
    title:     { type: String, default: '' },
    text:      { type: String, required: true },
    image:     { type: String, default: '' },
    videoLink: { type: String, default: '' },
    location:  {
      name: { type: String, default: '' },
      lat:  { type: Number },
      lng:  { type: Number },
    },
    date:      { type: Date, default: Date.now },
  },
  { _id: true }
);

const adventureSchema = new mongoose.Schema(
  {
    title:         { type: String, required: true, trim: true },
    type:          { type: String, default: 'mixed' },
    featuredImage: { type: String, default: '' },
    author:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status:        { type: String, enum: ['active', 'completed'], default: 'active' },
    checkpoints:   [checkpointSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Adventure', adventureSchema);
