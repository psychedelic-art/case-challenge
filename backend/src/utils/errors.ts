/**
 * Custom Error Classes
 * Provides structured error handling with HTTP status codes
 */

import { StatusCodes } from '../constants/httpStatus';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code: string;
  public readonly details?: any;

  constructor(
    message: string,
    statusCode: number = StatusCodes.INTERNAL_SERVER_ERROR,
    code: string = 'INTERNAL_ERROR',
    isOperational: boolean = true,
    details?: any
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);

    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.code = code;
    this.details = details;

    Error.captureStackTrace(this);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad Request', details?: any) {
    super(message, StatusCodes.BAD_REQUEST, 'BAD_REQUEST', true, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized', details?: any) {
    super(message, StatusCodes.UNAUTHORIZED, 'UNAUTHORIZED', true, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden', details?: any) {
    super(message, StatusCodes.FORBIDDEN, 'FORBIDDEN', true, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found', details?: any) {
    super(message, StatusCodes.NOT_FOUND, 'NOT_FOUND', true, details);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Conflict', details?: any) {
    super(message, StatusCodes.CONFLICT, 'CONFLICT', true, details);
  }
}

export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed', details?: any) {
    super(message, StatusCodes.UNPROCESSABLE_ENTITY, 'VALIDATION_ERROR', true, details);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error', details?: any) {
    super(message, StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', false, details);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message: string = 'Service temporarily unavailable', details?: any) {
    super(message, StatusCodes.SERVICE_UNAVAILABLE, 'SERVICE_UNAVAILABLE', true, details);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message: string = 'Too many requests', details?: any) {
    super(message, StatusCodes.TOO_MANY_REQUESTS, 'RATE_LIMIT_EXCEEDED', true, details);
  }
}

// ATM-specific errors
export class InsufficientFundsError extends AppError {
  constructor(message: string = 'Insufficient funds', details?: any) {
    super(message, StatusCodes.BAD_REQUEST, 'INSUFFICIENT_FUNDS', true, details);
  }
}

export class InvalidPinError extends AppError {
  constructor(message: string = 'Invalid PIN', details?: any) {
    super(message, StatusCodes.UNAUTHORIZED, 'INVALID_PIN', true, details);
  }
}

export class InvalidAmountError extends AppError {
  constructor(message: string = 'Invalid amount', details?: any) {
    super(message, StatusCodes.BAD_REQUEST, 'INVALID_AMOUNT', true, details);
  }
}
