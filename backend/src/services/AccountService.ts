/**
 * Account Service
 * Contains business logic for account operations (balance, withdraw, deposit)
 * Service layer orchestrates business logic and uses repositories for data access
 */

import { IUserRepository } from '../repositories/IUserRepository';
import { ITransactionRepository } from '../repositories/ITransactionRepository';
import {
  WithdrawRequest,
  DepositRequest,
  TransactionResponse,
  BalanceResponse,
  TransactionType,
  TransactionStatus,
} from '../models';
import {
  NotFoundError,
  InsufficientFundsError,
  InvalidAmountError,
} from '../utils/errors';
import { withRetry } from '../utils/retry';
import { createCircuitBreaker } from '../utils/circuitBreaker';
import logger from '../utils/logger';

export class AccountService {
  private circuitBreaker = createCircuitBreaker('account-service');

  constructor(
    private userRepository: IUserRepository,
    private transactionRepository: ITransactionRepository
  ) {}

  /**
   * Gets account balance
   * Business logic: Retrieve user balance and last transaction
   */
  async getBalance(userId: string): Promise<BalanceResponse> {
    return this.circuitBreaker.execute(async () => {
      return withRetry(async () => {
        logger.info({
          message: 'AccountService.getBalance',
          userId,
        });

        // Get user from repository
        const user = await this.userRepository.findById(userId);

        if (!user) {
          throw new NotFoundError('User not found');
        }

        // Get last transaction from repository
        const lastTransaction = await this.transactionRepository.getLastByUserId(userId);

        return {
          balance: user.balance,
          cardType: user.cardType,
          ...(lastTransaction && {
            lastTransaction: {
              type: lastTransaction.type,
              amount: lastTransaction.amount,
              timestamp: lastTransaction.timestamp,
            },
          }),
        };
      });
    });
  }

  /**
   * Withdraws money from account
   * Business logic: Validate amount, check sufficient funds, update balance, record transaction
   */
  async withdraw(userId: string, request: WithdrawRequest): Promise<TransactionResponse> {
    return this.circuitBreaker.execute(async () => {
      return withRetry(async () => {
        const { amount } = request;

        logger.info({
          message: 'AccountService.withdraw',
          userId,
          amount,
        });

        // Business validation: Amount must be positive
        if (amount <= 0) {
          throw new InvalidAmountError('Withdrawal amount must be greater than zero');
        }

        // Business rule: ATM only dispenses bills in multiples of 10
        if (amount % 10 !== 0) {
          throw new InvalidAmountError('Withdrawal amount must be a multiple of 10');
        }

        // Business rule: Maximum withdrawal limit
        if (amount > 1000) {
          throw new InvalidAmountError('Maximum withdrawal amount is $1000 per transaction');
        }

        // Get user from repository
        const user = await this.userRepository.findById(userId);

        if (!user) {
          throw new NotFoundError('User not found');
        }

        // Business rule: Check sufficient funds
        if (user.balance < amount) {
          logger.warn({
            message: 'AccountService.withdraw - Insufficient funds',
            userId,
            requestedAmount: amount,
            availableBalance: user.balance,
          });
          throw new InsufficientFundsError(
            `Insufficient funds. Available balance: $${user.balance.toFixed(2)}`
          );
        }

        const balanceBefore = user.balance;
        const balanceAfter = balanceBefore - amount;

        // Update balance via repository
        await this.userRepository.updateBalance(userId, balanceAfter);

        // Record transaction via repository
        const transaction = await this.transactionRepository.create({
          userId,
          type: TransactionType.WITHDRAWAL,
          amount,
          balanceBefore,
          balanceAfter,
          status: TransactionStatus.SUCCESS,
        });

        logger.info({
          message: 'AccountService.withdraw - Success',
          userId,
          amount,
          newBalance: balanceAfter,
          transactionId: transaction.id,
        });

        return {
          success: true,
          transaction: {
            id: transaction.id,
            type: transaction.type,
            amount: transaction.amount,
            balanceBefore: transaction.balanceBefore,
            balanceAfter: transaction.balanceAfter,
            timestamp: transaction.timestamp,
          },
          newBalance: balanceAfter,
        };
      });
    });
  }

  /**
   * Deposits money to account
   * Business logic: Validate amount, update balance, record transaction
   */
  async deposit(userId: string, request: DepositRequest): Promise<TransactionResponse> {
    return this.circuitBreaker.execute(async () => {
      return withRetry(async () => {
        const { amount } = request;

        logger.info({
          message: 'AccountService.deposit',
          userId,
          amount,
        });

        // Business validation: Amount must be positive
        if (amount <= 0) {
          throw new InvalidAmountError('Deposit amount must be greater than zero');
        }

        // Business rule: Maximum deposit limit
        if (amount > 10000) {
          throw new InvalidAmountError('Maximum deposit amount is $10,000 per transaction');
        }

        // Get user from repository
        const user = await this.userRepository.findById(userId);

        if (!user) {
          throw new NotFoundError('User not found');
        }

        const balanceBefore = user.balance;
        const balanceAfter = balanceBefore + amount;

        // Update balance via repository
        await this.userRepository.updateBalance(userId, balanceAfter);

        // Record transaction via repository
        const transaction = await this.transactionRepository.create({
          userId,
          type: TransactionType.DEPOSIT,
          amount,
          balanceBefore,
          balanceAfter,
          status: TransactionStatus.SUCCESS,
        });

        logger.info({
          message: 'AccountService.deposit - Success',
          userId,
          amount,
          newBalance: balanceAfter,
          transactionId: transaction.id,
        });

        return {
          success: true,
          transaction: {
            id: transaction.id,
            type: transaction.type,
            amount: transaction.amount,
            balanceBefore: transaction.balanceBefore,
            balanceAfter: transaction.balanceAfter,
            timestamp: transaction.timestamp,
          },
          newBalance: balanceAfter,
        };
      });
    });
  }
}
