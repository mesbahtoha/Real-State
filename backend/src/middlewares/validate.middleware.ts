import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';

type Schemas = {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
};

export function validate(schemas: Schemas) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        const parsed = schemas.query.parse(req.query);
        req.query = parsed as typeof req.query;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as typeof req.params;
      }
      next();
    } catch (err: any) {
      if (err?.name === 'ZodError') {
        const errors = err.issues.map((i: any) => ({
          field: i.path.join('.') || 'body',
          message: i.message,
        }));
        return next(AppError.unprocessable('Validation failed', errors));
      }
      return next(err);
    }
  };
}
