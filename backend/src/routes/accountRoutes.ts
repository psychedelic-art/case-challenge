/**
 * Account Routes
 * Defines routes for account operations
 */

import { Router } from 'express';
import { AccountController } from '../controllers/accountController';
import { asyncHandler } from '../middleware/errorHandler';
import {
  validate,
  withdrawValidation,
  depositValidation,
} from '../middleware/validator';
import { optionalAuthenticate } from '../middleware/auth';

export const createAccountRoutes = (accountController: AccountController): Router => {
  const router = Router();

  // All account routes require authentication
  router.use(optionalAuthenticate);

  /**
   * GET /api/account/balance
   * Get account balance
   */
  router.get('/balance', asyncHandler(accountController.getBalance));

  /**
   * POST /api/account/withdraw
   * Withdraw money from account
   */
  router.post(
    '/withdraw',
    validate(withdrawValidation),
    asyncHandler(accountController.withdraw)
  );

  /**
   * POST /api/account/deposit
   * Deposit money to account
   */
  router.post(
    '/deposit',
    validate(depositValidation),
    asyncHandler(accountController.deposit)
  );

  return router;
};
