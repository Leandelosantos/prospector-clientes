const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

const errorHandler = (error, _req, res, _next) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message,
    });
  }

  logger.error('Error no operacional', { error });

  const message =
    process.env.NODE_ENV === 'production'
      ? 'Error interno del servidor'
      : error.message;

  return res.status(500).json({
    success: false,
    error: message,
  });
};

module.exports = errorHandler;
