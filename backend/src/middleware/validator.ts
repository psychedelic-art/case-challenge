/**
 * Validation Middleware
 * Request validation using express-validator
 */

import { Request, Response, NextFunction } from 'express';
import { body, validationResult, ValidationChain } from 'express-validator';
import { ValidationError } from '../utils/errors';

/**
 * Validates request and throws error if validation fails
 */
export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // Format validation errors
    const formattedErrors = errors.array().map((error) => ({
      field: error.type === 'field' ? error.path : 'unknown',
      message: error.msg,
      value: error.type === 'field' ? error.value : undefined,
    }));

    next(new ValidationError('Validation failed', formattedErrors));
  };
};

/**
 * Validation rules for authentication
 */
export const loginValidation = [
  body('cardNumber')
    .trim()
    .notEmpty()
    .withMessage('Card number is required')
    .isLength({ min: 16, max: 16 })
    .withMessage('Card number must be 16 digits')
    .isNumeric()
    .withMessage('Card number must contain only numbers'),

  body('pin')
    .trim()
    .notEmpty()
    .withMessage('PIN is required')
    .isLength({ min: 4, max: 6 })
    .withMessage('PIN must be between 4 and 6 digits')
    .isNumeric()
    .withMessage('PIN must contain only numbers'),
];

/**
 * Validation rules for withdrawal
 */
export const withdrawValidation = [
  body('amount')
    .notEmpty()
    .withMessage('Amount is required')
    .isNumeric()
    .withMessage('Amount must be a number')
    .custom((value) => {
      if (value <= 0) {
        throw new Error('Amount must be greater than zero');
      }
      if (value % 10 !== 0) {
        throw new Error('Amount must be a multiple of 10');
      }
      if (value > 1000) {
        throw new Error('Maximum withdrawal amount is $1000');
      }
      return true;
    }),
];

/**
 * Validation rules for deposit
 */
export const depositValidation = [
  body('amount')
    .notEmpty()
    .withMessage('Amount is required')
    .isNumeric()
    .withMessage('Amount must be a number')
    .custom((value) => {
      if (value <= 0) {
        throw new Error('Amount must be greater than zero');
      }
      if (value > 10000) {
        throw new Error('Maximum deposit amount is $10,000');
      }
      return true;
    }),
];
