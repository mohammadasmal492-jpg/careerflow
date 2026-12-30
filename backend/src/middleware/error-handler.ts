import type { ErrorRequestHandler } from 'express';
import { ApiError } from '../utils/api-error.ts';

function mapError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (typeof error === 'object' && error !== null) {
    const type = 'type' in error ? error.type : undefined;
    const status = 'status' in error ? error.status : undefined;
    if (type === 'entity.too.large' || status === 413) {
      return new ApiError(413, 'PAYLOAD_TOO_LARGE', 'The request body exceeds the allowed size.');
    }
    if (type === 'entity.parse.failed' || (error instanceof SyntaxError && status === 400)) {
      return new ApiError(400, 'MALFORMED_REQUEST', 'The request body must be valid JSON.');
    }
  }

  return new ApiError(500, 'INTERNAL_ERROR', 'An unexpected error occurred.');
}

export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(new Error('The response could not be completed.'));
    return;
  }

  const failure = mapError(error);

  res.setHeader('Cache-Control', 'no-store');
  res.status(failure.status).json({
    error: {
      code: failure.code,
      message: failure.message,
      requestId: res.getHeader('X-Request-Id'),
      ...(failure.fields ? { fields: failure.fields } : {}),
    },
  });
};
