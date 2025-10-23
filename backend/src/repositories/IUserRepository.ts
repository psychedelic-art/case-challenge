/**
 * User Repository Interface
 * Defines data access operations for User entity
 * Repository layer is responsible for data persistence/retrieval ONLY
 */

import { User } from '../models';

export interface IUserRepository {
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
   * Creates a new user
   */
  create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>;

  /**
   * Updates user information
   */
  update(userId: string, userData: Partial<User>): Promise<User>;
}
