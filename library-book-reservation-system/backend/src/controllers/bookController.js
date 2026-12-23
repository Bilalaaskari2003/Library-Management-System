const bookService = require('../services/bookService');

async function getBooks(req, res, next) {
  try {
    const result = await bookService.listBooks(req.query);
    res.status(200).json({ success: true, data: result.books, pagination: result.pagination });
  } catch (err) {
    next(err);
  }
}

async function getBook(req, res, next) {
  try {
    const book = await bookService.getBookById(req.params.id);
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
}

async function createBook(req, res, next) {
  try {
    const book = await bookService.createBook(req.body);
    res.status(201).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
}

async function updateBook(req, res, next) {
  try {
    const book = await bookService.updateBook(req.params.id, req.body);
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
}

async function deleteBook(req, res, next) {
  try {
    await bookService.deleteBook(req.params.id);
    res.status(200).json({ success: true, message: 'Book deleted successfully' });
  } catch (err) {
    next(err);
  }
}

async function getUnreturnedByCategory(req, res, next) {
  try {
    const stats = await bookService.getUnreturnedBooksByCategory();
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook, getUnreturnedByCategory };
