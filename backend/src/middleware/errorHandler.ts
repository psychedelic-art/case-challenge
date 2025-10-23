/**
 * Error Handling Middleware
 * Centralized error handling with proper logging and response formatting
 */

import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from '../constants/httpStatus';
import { AppError } from '../utils/errors';
import logger from '../utils/logger';
import config from '../config';
import { ApiResponse } from '../models';

/**
 * Error handler middleware
 * Catches all errors and formats them into consistent API responses
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = err;

  // Convert non-AppError errors to AppError
  if (!(error instanceof AppError)) {
    const statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
    const message = error.message || 'Internal server error';
    error = new AppError(message, statusCode, 'INTERNAL_ERROR', false);
  }

  const appError = error as AppError;

  // Log error
  if (appError.isOperational) {
    logger.warn({
      message: appError.message,
      code: appError.code,
      statusCode: appError.statusCode,
      path: req.path,
      method: req.method,
      ip: req.ip,
      details: appError.details,
    });
  } else {
    logger.error({
      message: appError.message,
      code: appError.code,
      statusCode: appError.statusCode,
      path: req.path,
      method: req.method,
      ip: req.ip,
      stack: appError.stack,
      details: appError.details,
    });
  }

  // Prepare error response
  const response: ApiResponse = {
    success: false,
    error: {
      code: appError.code,
      message: appError.message,
      ...(config.env === 'development' && {
        details: appError.details,
        stack: appError.stack,
      }),
    },
    timestamp: new Date(),
  };

  res.status(appError.statusCode).json(response);
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const error = new AppError(
    `Route ${req.originalUrl} not found`,
    StatusCodes.NOT_FOUND,
    'ROUTE_NOT_FOUND',
    true
  );
  next(error);
};

/**
 * Async handler wrapper
 * Wraps async route handlers to catch errors and pass them to error middleware
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
