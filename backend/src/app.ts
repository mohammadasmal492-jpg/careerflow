import express from 'express';
import helmet from 'helmet';
import { handleError } from './middleware/error-handler.ts';
import { type RequestLogger, requestLog, writeRequestLog } from './middleware/request-log.ts';
import { apiRouter } from './routes/api.ts';
import { ApiError } from './utils/api-error.ts';

export function createApp(log: RequestLogger = writeRequestLog) {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestLog(log));
  app.use(helmet());
  app.use('/api/v1', apiRouter);
  app.use((_req, _res, next) => {
    next(new ApiError(404, 'NOT_FOUND', 'The requested resource was not found.'));
  });
  app.use(handleError);

  return app;
}
