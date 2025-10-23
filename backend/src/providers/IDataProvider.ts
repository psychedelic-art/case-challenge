/**
 * Data Provider Interface
 * Contract for data access layer - agnostic to implementation (DB, API, file, etc.)
 */

import { User, Transaction } from '../models';

/**
 * User data provider interface
 */
export interface IUserProvider {
  /**
   * Finds a user by card number
   */
  findByCardNumber(cardNumber: string): Promise<User | null>;

  /**
   * Finds a user by ID
   */
  findById(userId: string): Promise<User | null>;

  /**
   * Updates user balance
   */
  updateBalance(userId: string, newBalance: number): Promise<User>;

  /**
   * Verifies user PIN
   */
  verifyPin(cardNumber: string, pin: string): Promise<boolean>;

  /**
   * Creates a new user
   */
  create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>;
}

/**
 * Transaction data provider interface
 */
export interface ITransactionProvider {
  /**
   * Creates a new transaction
   */
  create(transaction: Omit<Transaction, 'id' | 'timestamp'>): Promise<Transaction>;

  /**
   * Finds transactions by user ID
   */
  findByUserId(userId: string, limit?: number): Promise<Transaction[]>;

  /**
   * Finds a transaction by ID
   */
  findById(transactionId: string): Promise<Transaction | null>;

  /**
   * Gets the last transaction for a user
   */
  getLastTransaction(userId: string): Promise<Transaction | null>;
}
