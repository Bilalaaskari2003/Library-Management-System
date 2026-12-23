const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Library Book Reservation System API',
    version: '1.0.0',
    description:
      'REST API for searching/managing books and student book reservations (Requested -> Approved -> Issued -> Returned).',
  },
  servers: [{ url: '/api/v1', description: 'Version 1 API' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/auth/register': {
      post: { tags: ['Auth'], summary: 'Register student or librarian account', responses: { 201: { description: 'Registered' } } },
    },
    '/auth/login': {
      post: { tags: ['Auth'], summary: 'Login and receive JWT access and refresh tokens', responses: { 200: { description: 'Authenticated' } } },
    },
    '/auth/refresh': {
      post: { tags: ['Auth'], summary: 'Rotate refresh token', responses: { 200: { description: 'Refreshed' } } },
    },
    '/auth/logout': {
      post: { tags: ['Auth'], summary: 'Logout and revoke refresh token', responses: { 200: { description: 'Logged out' } } },
    },
    '/books': {
      get: { tags: ['Books'], summary: 'List books with pagination, filtering, and sorting', responses: { 200: { description: 'Paginated books' } } },
      post: { tags: ['Books'], security: [{ bearerAuth: [] }], summary: 'Create a book (Librarian only)', responses: { 201: { description: 'Created' } } },
    },
    '/books/stats/unreturned-by-category': {
      get: { tags: ['Books'], summary: 'Aggregation: unreturned books count per category', responses: { 200: { description: 'Stats' } } },
    },
    '/books/{id}': {
      get: { tags: ['Books'], summary: 'Get book by ID', responses: { 200: { description: 'Book' } } },
      patch: { tags: ['Books'], security: [{ bearerAuth: [] }], summary: 'Update book (Librarian only)', responses: { 200: { description: 'Updated' } } },
      delete: { tags: ['Books'], security: [{ bearerAuth: [] }], summary: 'Delete book (Librarian only)', responses: { 200: { description: 'Deleted' } } },
    },
    '/reservations': {
      get: { tags: ['Reservations'], security: [{ bearerAuth: [] }], summary: 'List reservations (student sees own; librarian sees all)', responses: { 200: { description: 'Reservations' } } },
      post: { tags: ['Reservations'], security: [{ bearerAuth: [] }], summary: 'Create reservation', responses: { 201: { description: 'Created' } } },
    },
    '/reservations/{id}': {
      get: { tags: ['Reservations'], security: [{ bearerAuth: [] }], summary: 'Get reservation by ID', responses: { 200: { description: 'Reservation' } } },
      delete: { tags: ['Reservations'], security: [{ bearerAuth: [] }], summary: 'Delete reservation', responses: { 200: { description: 'Deleted' } } },
    },
    '/reservations/{id}/status': {
      patch: { tags: ['Reservations'], security: [{ bearerAuth: [] }], summary: 'Advance reservation status & add librarian comment', responses: { 200: { description: 'Updated' } } },
    },
  },
};

module.exports = { openApiSpec };
