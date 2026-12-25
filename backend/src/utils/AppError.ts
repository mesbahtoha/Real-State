export class AppError extends Error {
  statusCode: number;
  errors?: Array<{ field?: string; message: string }>;
  isOperational: boolean;

  constructor(statusCode: number, message: string, errors?: Array<{ field?: string; message: string }>) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static badRequest(message = 'Bad request', errors?: AppError['errors']) {
    return new AppError(400, message, errors);
  }

  static unauthorized(message = 'Unauthorized') {
    return new AppError(401, message);
  }

  static forbidden(message = 'Forbidden') {
    return new AppError(403, message);
  }

  static notFound(message = 'Resource not found') {
    return new AppError(404, message);
  }

  static conflict(message = 'Conflict') {
    return new AppError(409, message);
  }

  static unprocessable(message = 'Validation failed', errors?: AppError['errors']) {
    return new AppError(422, message, errors);
  }
}
