/**
 * Transaction Repository Interface
 * Defines data access operations for Transaction entity
 * Repository layer is responsible for data persistence/retrieval ONLY
 */

import { Transaction } from '../models';

export interface ITransactionRepository {
  /**
   * Creates a new transaction record
   */
  create(transaction: Omit<Transaction, 'id' | 'timestamp'>): Promise<Transaction>;

  /**
   * Finds transactions by user ID with optional limit
   */
  findByUserId(userId: string, limit?: number): Promise<Transaction[]>;

  /**
   * Finds a transaction by ID
   */
  findById(transactionId: string): Promise<Transaction | null>;

  /**
   * Gets the last transaction for a user
   */
  getLastByUserId(userId: string): Promise<Transaction | null>;

  /**
   * Gets all transactions for a user within a date range
   */
  findByUserIdAndDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Transaction[]>;
}
