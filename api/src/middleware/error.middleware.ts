import { ErrorRequestHandler } from 'express';
import { logger } from '../utils/logger.js';
import { errorResponseSchema } from '@umf/shared';

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  logger.error(err);
  
  // Default error response using shared schema
  const errorResponse = {
    success: false,
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  };

  if (typeof err.status === 'number' && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json(errorResponse);
  }

  // Send appropriate status code
  if (err.name === 'ValidationError') {
    return res.status(400).json(errorResponse);
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json(errorResponse);
  }

  if (err.name === 'ForbiddenError') {
    return res.status(403).json(errorResponse);
  }

  // Default to 500 for other errors
  res.status(500).json(errorResponse);
};
