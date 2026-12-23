const express = require('express');
const { z } = require('zod');
const mongoose = require('mongoose');
const reservationController = require('../controllers/reservationController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/errorHandler');
const { validateBody } = require('../middleware/validate');
const { RESERVATION_STATUSES } = require('../models/Reservation');

const router = express.Router();

const createReservationSchema = z.object({
  bookId: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), { message: 'Invalid bookId format' }),
  notes: z.string().max(500).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(RESERVATION_STATUSES),
  librarianComment: z.string().max(500).optional(),
});

router.use(authenticate);

router.get('/', reservationController.getReservations);
router.get('/:id', validateObjectId('id'), reservationController.getReservation);
router.post('/', authorize('student'), validateBody(createReservationSchema), reservationController.createReservation);
router.patch('/:id/status', authorize('librarian'), validateObjectId('id'), validateBody(updateStatusSchema), reservationController.updateReservationStatus);
router.delete('/:id', validateObjectId('id'), reservationController.deleteReservation);

module.exports = router;
