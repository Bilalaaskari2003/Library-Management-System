const reservationService = require('../services/reservationService');

async function getReservations(req, res, next) {
  try {
    const reservations = await reservationService.listReservations({
      user: req.user,
      status: req.query.status,
    });
    res.status(200).json({ success: true, data: reservations });
  } catch (err) {
    next(err);
  }
}

async function getReservation(req, res, next) {
  try {
    const reservation = await reservationService.getReservationById(req.params.id, req.user);
    res.status(200).json({ success: true, data: reservation });
  } catch (err) {
    next(err);
  }
}

async function createReservation(req, res, next) {
  try {
    const reservation = await reservationService.createReservation({
      userId: req.user.id,
      bookId: req.body.bookId,
      notes: req.body.notes,
    });
    res.status(201).json({ success: true, data: reservation });
  } catch (err) {
    next(err);
  }
}

async function updateReservationStatus(req, res, next) {
  try {
    const reservation = await reservationService.updateReservationStatus(
      req.params.id,
      req.body.status,
      req.body.librarianComment
    );
    res.status(200).json({ success: true, data: reservation });
  } catch (err) {
    next(err);
  }
}

async function deleteReservation(req, res, next) {
  try {
    const result = await reservationService.deleteReservation(req.params.id, req.user);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { getReservations, getReservation, createReservation, updateReservationStatus, deleteReservation };
