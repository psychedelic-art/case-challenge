/**
 * Mock User Provider
 * In-memory implementation of IUserProvider
 */

import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { IUserProvider } from './IDataProvider';
import { User } from '../models';
import { mockUsers } from '../data/mockData';

export class MockUserProvider implements IUserProvider {
  private users: User[] = mockUsers;

  async findByCardNumber(cardNumber: string): Promise<User | null> {
    const user = this.users.find((u) => u.cardNumber === cardNumber);
    return user || null;
  }

  async findById(userId: string): Promise<User | null> {
    const user = this.users.find((u) => u.id === userId);
    return user || null;
  }

  async updateBalance(userId: string, newBalance: number): Promise<User> {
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

  async verifyPin(cardNumber: string, pin: string): Promise<boolean> {
    const user = await this.findByCardNumber(cardNumber);

    if (!user) {
      return false;
    }

    return bcrypt.compare(pin, user.pin);
  }

  async create(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const newUser: User = {
      ...userData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(newUser);
    return newUser;
  }
}
