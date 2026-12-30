import type { ErrorRequestHandler } from 'express';
import { ApiError } from '../utils/api-error.ts';

export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(new Error('The response could not be completed.'));
    return;
  }

  const failure =
    error instanceof ApiError
      ? error
      : new ApiError(500, 'INTERNAL_ERROR', 'An unexpected error occurred.');

  res.setHeader('Cache-Control', 'no-store');
  res.status(failure.status).json({
    error: {
      code: failure.code,
      message: failure.message,
      requestId: res.getHeader('X-Request-Id'),
    },
  });
};
