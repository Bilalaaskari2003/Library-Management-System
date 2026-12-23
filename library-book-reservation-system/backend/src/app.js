const express = require('express');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const { requestLogger } = require('./middleware/requestLogger');
const { applySecurityMiddleware } = require('./middleware/security');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { openApiSpec } = require('./config/openapi');
const v1Routes = require('./routes');

const app = express();

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(requestLogger);
applySecurityMiddleware(app);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.use('/api/v1', v1Routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
