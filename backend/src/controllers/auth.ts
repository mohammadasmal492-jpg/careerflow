import type { RequestHandler } from 'express';
import { registerUser } from '../services/auth.ts';
import type { RegisterInput, UserRepository } from '../types/auth.ts';

export function createRegisterController(repository: UserRepository): RequestHandler {
  return async (_req, res, next) => {
    try {
      const input = res.locals.registerInput as RegisterInput;
      const account = await registerUser(input, repository);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: account });
    } catch (error: unknown) {
      next(error);
    }
  };
}
