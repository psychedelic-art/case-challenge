/**
 * Account Controller
 * Handles HTTP requests for account operations
 * Controllers are responsible for HTTP handling only - delegate business logic to services
 */

import { Request, Response } from 'express';
import { AccountService } from '../services/AccountService';
import {
  WithdrawRequest,
  DepositRequest,
  ApiResponse,
  TransactionResponse,
  BalanceResponse,
} from '../models';
import { StatusCodes } from '../constants/httpStatus';
import { UnauthorizedError } from '../utils/errors';
import logger from '../utils/logger';

export class AccountController {
  constructor(private accountService: AccountService) {}

  /**
   * Helper to get user ID from request
   */
  private getUserId(req: Request): string {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedError('User not authenticated');
    }
    return userId;
  }

  /**
   * GET /api/account/balance
   * Get account balance
   */
  getBalance = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);

    logger.info({
      message: 'Balance check requested',
      userId,
    });

    const result = await this.accountService.getBalance(userId);

    logger.info({
      message: 'Balance retrieved',
      userId,
      balance: result.balance,
    });

    const response: ApiResponse<BalanceResponse> = {
      success: true,
      data: result,
      timestamp: new Date(),
    };

    res.status(StatusCodes.OK).json(response);
  };

  /**
   * POST /api/account/withdraw
   * Withdraw money from account
   */
  withdraw = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);
    const withdrawRequest: WithdrawRequest = req.body;

    logger.info({
      message: 'Withdrawal requested',
      userId,
      amount: withdrawRequest.amount,
    });

    const result = await this.accountService.withdraw(userId, withdrawRequest);

    logger.info({
      message: 'Withdrawal successful',
      userId,
      amount: withdrawRequest.amount,
      newBalance: result.newBalance,
      transactionId: result.transaction.id,
    });

    const response: ApiResponse<TransactionResponse> = {
      success: true,
      data: result,
      timestamp: new Date(),
    };

    res.status(StatusCodes.OK).json(response);
  };

  /**
   * POST /api/account/deposit
   * Deposit money to account
   */
  deposit = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);
    const depositRequest: DepositRequest = req.body;

    logger.info({
      message: 'Deposit requested',
      userId,
      amount: depositRequest.amount,
    });

    const result = await this.accountService.deposit(userId, depositRequest);

    logger.info({
      message: 'Deposit successful',
      userId,
      amount: depositRequest.amount,
      newBalance: result.newBalance,
      transactionId: result.transaction.id,
    });

    const response: ApiResponse<TransactionResponse> = {
      success: true,
      data: result,
      timestamp: new Date(),
    };

    res.status(StatusCodes.OK).json(response);
  };
}
