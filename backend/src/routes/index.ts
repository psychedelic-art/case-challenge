/**
 * Routes Index
 * Combines all route modules
 */

import { Router } from 'express';
import { createAuthRoutes } from './authRoutes';
import { createAccountRoutes } from './accountRoutes';
import { AuthController } from '../controllers/authController';
import { AccountController } from '../controllers/accountController';
import { ApiResponse } from '../models';
import { StatusCodes } from '../constants/httpStatus';

export const createRoutes = (
  authController: AuthController,
  accountController: AccountController
): Router => {
  const router = Router();

  // Health check endpoint
  router.get('/health', (_req, res) => {
    const response: ApiResponse<{ status: string; timestamp: Date }> = {
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date(),
      },
      timestamp: new Date(),
    };
    res.status(StatusCodes.OK).json(response);
  });

  // Mount route modules
  router.use('/auth', createAuthRoutes(authController));
  router.use('/account', createAccountRoutes(accountController));

  return router;
};
