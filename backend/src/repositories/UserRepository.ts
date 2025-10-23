/**
 * User Repository Implementation
 * In-memory implementation of IUserRepository for development/testing
 * In production, this would interact with a real database (PostgreSQL, MongoDB, etc.)
 */

import { v4 as uuidv4 } from 'uuid';
import { IUserRepository } from './IUserRepository';
import { User } from '../models';
import { mockUsers } from '../data/mockData';
import logger from '../utils/logger';

export class UserRepository implements IUserRepository {
  private users: User[] = mockUsers;

  async findByCardNumber(cardNumber: string): Promise<User | null> {
    logger.debug({ message: 'UserRepository.findByCardNumber', cardNumber });
    const user = this.users.find((u) => u.cardNumber === cardNumber);
    return user || null;
  }

  async findById(userId: string): Promise<User | null> {
    logger.debug({ message: 'UserRepository.findById', userId });
    const user = this.users.find((u) => u.id === userId);
    return user || null;
  }

  async updateBalance(userId: string, newBalance: number): Promise<User> {
    logger.debug({
      message: 'UserRepository.updateBalance',
      userId,
      newBalance,
    });

    const userIndex = this.users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      throw new Error('User not found');
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      balance: newBalance,
      updatedAt: new Date(),
    };

    return this.users[userIndex];
  }

  async create(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    logger.debug({ message: 'UserRepository.create', userData });

    const newUser: User = {
      ...userData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(newUser);
    return newUser;
  }

  async update(userId: string, userData: Partial<User>): Promise<User> {
    logger.debug({ message: 'UserRepository.update', userId, userData });

    const userIndex = this.users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      throw new Error('User not found');
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      ...userData,
      updatedAt: new Date(),
    };

    return this.users[userIndex];
  }
}
