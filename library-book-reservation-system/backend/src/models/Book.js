const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Book title is required'], trim: true, maxlength: 200 },
    author: { type: String, required: [true, 'Author is required'], trim: true, maxlength: 120 },
    isbn: { type: String, required: [true, 'ISBN is required'], unique: true, trim: true },
    category: { type: String, required: [true, 'Category is required'], trim: true, index: true },
    description: { type: String, trim: true, default: '' },
    publishedYear: { type: Number, min: 1450, max: 2100 },
    totalCopies: { type: Number, required: true, min: [1, 'Total copies must be at least 1'], default: 1 },
    availableCopies: { type: Number, required: true, min: [0, 'Available copies cannot be negative'], default: 1 },
  },
  { timestamps: true }
);

bookSchema.index({ title: 'text', author: 'text', category: 'text' });

module.exports = mongoose.model('Book', bookSchema);
