/**
 * Authentication Routes
 * Defines routes for authentication endpoints
 */

import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { asyncHandler } from '../middleware/errorHandler';
import { validate, loginValidation } from '../middleware/validator';
import { authenticate } from '../middleware/auth';
import { authRateLimiter } from '../middleware/security';

export const createAuthRoutes = (authController: AuthController): Router => {
  const router = Router();

  // Conditionally apply auth rate limiter (skip in test environment)
  const rateLimitMiddleware = process.env.NODE_ENV === 'test'
    ? []
    : [authRateLimiter];

  /**
   * POST /api/auth/login
   * Login with card number and PIN
   */
  router.post(
    '/login',
    ...rateLimitMiddleware,
    validate(loginValidation),
    asyncHandler(authController.login)
  );

  /**
   * GET /api/auth/verify
   * Verify current session
   */
  router.get('/verify', authenticate, asyncHandler(authController.verify));

  return router;
};
