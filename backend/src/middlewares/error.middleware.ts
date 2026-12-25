import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  let statusCode = err?.statusCode ?? 500;
  let message = err?.message ?? 'Internal server error';
  let errors = err?.errors as Array<{ field?: string; message: string }> | undefined;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      message = 'Duplicate value. A record with these details already exists.';
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Record not found.';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Invalid reference. Related record does not exist.';
    } else {
      statusCode = 400;
      message = 'Database request failed.';
    }
    if (!env.isProduction) {
      // attach prisma meta only in non-production for debugging (never raw to prod clients)
      errors = [{ message: `Prisma ${err.code}` }];
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid data sent to database.';
  }

  if (statusCode === 500 && env.isProduction) {
    message = 'Internal server error';
    errors = undefined;
  }

  if (!env.isProduction && statusCode === 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}
