import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import multer from 'multer';
import { databaseUnavailable } from '../config/database';
import { env } from '../config/env';

type FieldError = { field?: string; message: string };

const MULTER_MESSAGES: Record<string, string> = {
  LIMIT_FILE_SIZE: 'File is too large. The limit is 5MB per image.',
  LIMIT_FILE_COUNT: 'Too many files in one upload.',
  LIMIT_UNEXPECTED_FILE: 'Too many files in one upload, or an unexpected file field.',
};

// Express identifies error handlers by their four arguments.
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (res.headersSent) {
    // The deadline answered first. What the request was stuck on is still worth knowing.
    if (err?.code !== 'ERR_HTTP_HEADERS_SENT') console.error(err);
    return;
  }
  let statusCode: number = err?.statusCode ?? err?.status ?? 500;
  let message: string = err?.message ?? 'Internal server error';
  let errors: FieldError[] | undefined = err?.errors;

  const unavailable = databaseUnavailable(err);
  if (err instanceof multer.MulterError) {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = MULTER_MESSAGES[err.code] ?? 'Upload failed.';
  } else if (err?.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body is not valid JSON.';
  } else if (unavailable) {
    statusCode = 503;
    errors = undefined;
    message = 'The database is not answering right now. Try again in a moment.';
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    errors = undefined;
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
      statusCode = 500;
      message = 'Database request failed.';
    }
  } else if (err instanceof Prisma.PrismaClientUnknownRequestError && err.message.includes('code: "23001"')) {
    // PostgreSQL 18 reports a blocked delete with a code this Prisma version does not know.
    statusCode = 400;
    errors = undefined;
    message = 'This is still in use, so it cannot be deleted.';
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid data sent to database.';
  }

  if (statusCode >= 500) {
    // Always log server faults; without this a production 500 leaves no trace.
    console.error(err);
    if (env.isProduction && !err?.isOperational && !unavailable) {
      message = 'Internal server error';
      errors = undefined;
    }
  }

  res.status(statusCode).json({ success: false, message, ...(errors?.length ? { errors } : {}) });
}
