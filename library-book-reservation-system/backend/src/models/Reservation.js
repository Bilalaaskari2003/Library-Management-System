const mongoose = require('mongoose');

const RESERVATION_STATUSES = ['Requested', 'Approved', 'Issued', 'Returned'];

const reservationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true, index: true },
    status: { type: String, enum: RESERVATION_STATUSES, default: 'Requested', index: true },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    librarianComment: { type: String, trim: true, maxlength: 500, default: '' },
    requestedAt: { type: Date, default: Date.now },
    approvedAt: Date,
    issuedAt: Date,
    returnedAt: Date,
  },
  { timestamps: true }
);

module.exports = {
  Reservation: mongoose.model('Reservation', reservationSchema),
  RESERVATION_STATUSES,
};
