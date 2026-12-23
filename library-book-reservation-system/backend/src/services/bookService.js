const Book = require('../models/Book');
const { Reservation } = require('../models/Reservation');
const { AppError } = require('../middleware/errorHandler');

async function listBooks(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.category) filter.category = query.category;
  if (query.available === 'true') filter.availableCopies = { $gt: 0 };
  else if (query.available === 'false') filter.availableCopies = 0;

  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { author: regex }, { isbn: regex }, { category: regex }];
  }

  const allowedSortFields = ['title', 'author', 'category', 'publishedYear', 'availableCopies', 'createdAt'];
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;

  const [books, total] = await Promise.all([
    Book.find(filter).sort({ [sortBy]: sortOrder }).skip(skip).limit(limit).lean(),
    Book.countDocuments(filter),
  ]);

  return {
    books,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getBookById(id) {
  const book = await Book.findById(id).lean();
  if (!book) throw new AppError('Book not found', 404);
  return book;
}

async function createBook(data) {
  const payload = { ...data, availableCopies: data.availableCopies ?? data.totalCopies };
  return Book.create(payload);
}

async function updateBook(id, data) {
  const book = await Book.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!book) throw new AppError('Book not found', 404);
  return book;
}

async function deleteBook(id) {
  const book = await Book.findByIdAndDelete(id);
  if (!book) throw new AppError('Book not found', 404);
  return book;
}

async function getUnreturnedBooksByCategory() {
  return Reservation.aggregate([
    { $match: { status: { $ne: 'Returned' } } },
    {
      $lookup: {
        from: 'books',
        localField: 'book',
        foreignField: '_id',
        as: 'bookDetails',
      },
    },
    { $unwind: '$bookDetails' },
    {
      $group: {
        _id: '$bookDetails.category',
        unreturnedCount: { $sum: 1 },
      },
    },
    { $project: { _id: 0, category: '$_id', unreturnedCount: 1 } },
    { $sort: { unreturnedCount: -1, category: 1 } },
  ]);
}

module.exports = {
  listBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getUnreturnedBooksByCategory,
};
