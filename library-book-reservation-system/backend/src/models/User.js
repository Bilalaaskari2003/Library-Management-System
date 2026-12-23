const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'librarian'], default: 'student' },
    studentId: { type: String, trim: true },
    refreshTokens: { type: [String], default: [], select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
