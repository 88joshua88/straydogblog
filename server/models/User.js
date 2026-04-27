const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name:              { type: String, required: true, trim: true },
    username:          { type: String, required: true, unique: true, lowercase: true, trim: true },
    email:             { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:          { type: String, required: true },
    bio:               { type: String, default: '' },
    location:          { type: String, default: '' },
    avatar:            { type: String, default: '' },
    coverPhoto:        { type: String, default: '' },
    termsAccepted:     { type: Boolean, required: true },
    emailVerified:        { type: Boolean, default: false },
    verificationToken:    { type: String },
    resetPasswordToken:   { type: String },
    resetPasswordExpires: { type: Date },
    savedTrips: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Adventure' }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

module.exports = mongoose.model('User', userSchema);
