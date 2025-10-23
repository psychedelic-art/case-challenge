/**
 * Transaction Repository Implementation
 * In-memory implementation of ITransactionRepository for development/testing
 * In production, this would interact with a real database (PostgreSQL, MongoDB, etc.)
 */

import { v4 as uuidv4 } from 'uuid';
import { ITransactionRepository } from './ITransactionRepository';
import { Transaction } from '../models';
import { mockTransactions } from '../data/mockData';
import logger from '../utils/logger';

export class TransactionRepository implements ITransactionRepository {
  private transactions: Transaction[] = mockTransactions;

  async create(
    transactionData: Omit<Transaction, 'id' | 'timestamp'>
  ): Promise<Transaction> {
    logger.debug({ message: 'TransactionRepository.create', transactionData });

    const newTransaction: Transaction = {
      ...transactionData,
      id: uuidv4(),
      timestamp: new Date(),
    };

    this.transactions.push(newTransaction);
    return newTransaction;
  }

  async findByUserId(userId: string, limit: number = 10): Promise<Transaction[]> {
    logger.debug({ message: 'TransactionRepository.findByUserId', userId, limit });

    return this.transactions
      .filter((t) => t.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async findById(transactionId: string): Promise<Transaction | null> {
    logger.debug({ message: 'TransactionRepository.findById', transactionId });

    const transaction = this.transactions.find((t) => t.id === transactionId);
    return transaction || null;
  }

  async getLastByUserId(userId: string): Promise<Transaction | null> {
    logger.debug({ message: 'TransactionRepository.getLastByUserId', userId });

    const userTransactions = await this.findByUserId(userId, 1);
    return userTransactions.length > 0 ? userTransactions[0] : null;
  }

  async findByUserIdAndDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Transaction[]> {
    logger.debug({
      message: 'TransactionRepository.findByUserIdAndDateRange',
      userId,
      startDate,
      endDate,
    });

    return this.transactions
      .filter(
        (t) =>
          t.userId === userId &&
          t.timestamp >= startDate &&
          t.timestamp <= endDate
      )
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
}
