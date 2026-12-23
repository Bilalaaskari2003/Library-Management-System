const express = require('express');
const { z } = require('zod');
const bookController = require('../controllers/bookController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/errorHandler');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const createBookSchema = z.object({
  title: z.string().min(1).max(200),
  author: z.string().min(1).max(120),
  isbn: z.string().min(5).max(30),
  category: z.string().min(2).max(80),
  description: z.string().max(2000).optional(),
  publishedYear: z.number().int().min(1450).max(2100).optional(),
  totalCopies: z.number().int().min(1),
  availableCopies: z.number().int().min(0).optional(),
});

const updateBookSchema = createBookSchema.partial();

router.get('/', bookController.getBooks);
router.get('/stats/unreturned-by-category', bookController.getUnreturnedByCategory);
router.get('/:id', validateObjectId('id'), bookController.getBook);
router.post('/', authenticate, authorize('librarian'), validateBody(createBookSchema), bookController.createBook);
router.patch('/:id', authenticate, authorize('librarian'), validateObjectId('id'), validateBody(updateBookSchema), bookController.updateBook);
router.delete('/:id', authenticate, authorize('librarian'), validateObjectId('id'), bookController.deleteBook);

module.exports = router;
