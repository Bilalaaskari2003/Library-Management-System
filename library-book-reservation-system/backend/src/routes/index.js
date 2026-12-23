const express = require('express');
const authRoutes = require('./authRoutes');
const bookRoutes = require('./bookRoutes');
const reservationRoutes = require('./reservationRoutes');
const { openApiSpec } = require('../config/openapi');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

router.get('/docs.json', (req, res) => {
  res.status(200).json(openApiSpec);
});

router.use('/auth', authRoutes);
router.use('/books', bookRoutes);
router.use('/reservations', reservationRoutes);

module.exports = router;
