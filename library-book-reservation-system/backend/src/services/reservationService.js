const Book = require('../models/Book');
const { Reservation, RESERVATION_STATUSES } = require('../models/Reservation');
const { AppError } = require('../middleware/errorHandler');

async function listReservations({ user, status }) {
  const filter = {};
  if (user.role !== 'librarian') {
    filter.user = user.id;
  }
  if (status && RESERVATION_STATUSES.includes(status)) {
    filter.status = status;
  }

  return Reservation.find(filter)
    .populate('user', 'name email role studentId')
    .populate('book', 'title author isbn category availableCopies totalCopies')
    .sort({ createdAt: -1 })
    .lean();
}

async function getReservationById(id, user) {
  const reservation = await Reservation.findById(id)
    .populate('user', 'name email role studentId')
    .populate('book', 'title author isbn category availableCopies totalCopies');

  if (!reservation) throw new AppError('Reservation not found', 404);
  if (user.role !== 'librarian' && reservation.user._id.toString() !== user.id) {
    throw new AppError('Forbidden: you can only view your own reservations', 403);
  }
  return reservation;
}

async function createReservation({ userId, bookId, notes }) {
  const book = await Book.findById(bookId);
  if (!book) throw new AppError('Book not found', 404);

  const existingActive = await Reservation.findOne({
    user: userId,
    book: bookId,
    status: { $in: ['Requested', 'Approved', 'Issued'] },
  });
  if (existingActive) {
    throw new AppError('You already have an active reservation for this book', 409);
  }

  const reservation = await Reservation.create({
    user: userId,
    book: bookId,
    status: 'Requested',
    notes: notes || '',
    requestedAt: new Date(),
  });

  return reservation.populate([
    { path: 'user', select: 'name email role studentId' },
    { path: 'book', select: 'title author isbn category availableCopies totalCopies' },
  ]);
}

async function updateReservationStatus(id, nextStatus, librarianComment) {
  const reservation = await Reservation.findById(id);
  if (!reservation) throw new AppError('Reservation not found', 404);

  const currentIdx = RESERVATION_STATUSES.indexOf(reservation.status);
  const nextIdx = RESERVATION_STATUSES.indexOf(nextStatus);

  if (nextIdx === -1) throw new AppError(`Invalid status '${nextStatus}'`, 400);

  // Enforce strict order: Requested -> Approved -> Issued -> Returned
  if (nextIdx !== currentIdx + 1) {
    const expected = RESERVATION_STATUSES[currentIdx + 1] || 'None (already Returned)';
    throw new AppError(
      `Invalid status transition from '${reservation.status}' to '${nextStatus}'. Expected next status: '${expected}'.`,
      400
    );
  }

  const book = await Book.findById(reservation.book);
  if (!book) throw new AppError('Associated book not found', 404);

  if (nextStatus === 'Issued') {
    if (book.availableCopies <= 0) {
      throw new AppError('Cannot issue book: no copy is currently available', 400);
    }
    book.availableCopies -= 1;
    await book.save();
    reservation.issuedAt = new Date();
  } else if (nextStatus === 'Approved') {
    reservation.approvedAt = new Date();
  } else if (nextStatus === 'Returned') {
    book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    await book.save();
    reservation.returnedAt = new Date();
  }

  reservation.status = nextStatus;
  if (typeof librarianComment === 'string' && librarianComment.trim() !== '') {
    reservation.librarianComment = librarianComment.trim();
  }
  await reservation.save();

  return reservation.populate([
    { path: 'user', select: 'name email role studentId' },
    { path: 'book', select: 'title author isbn category availableCopies totalCopies' },
  ]);
}

async function deleteReservation(id, user) {
  const reservation = await Reservation.findById(id);
  if (!reservation) throw new AppError('Reservation not found', 404);

  if (user.role !== 'librarian' && reservation.user.toString() !== user.id) {
    throw new AppError('Forbidden: you can only delete your own reservations', 403);
  }
  if (user.role !== 'librarian' && reservation.status !== 'Requested') {
    throw new AppError('Students can only cancel reservations in Requested status', 400);
  }

  await reservation.deleteOne();
  return { deleted: true, id };
}

module.exports = {
  listReservations,
  getReservationById,
  createReservation,
  updateReservationStatus,
  deleteReservation,
};
