import type { RequestHandler } from 'express';
import { ApiError } from '../utils/api-error.ts';

export const validateHealthRequest: RequestHandler = (req, _res, next) => {
  if (Object.keys(req.query).length > 0) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'This endpoint does not accept query parameters.'));
    return;
  }

  next();
};
