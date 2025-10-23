/**
 * Mock Transaction Provider
 * In-memory implementation of ITransactionProvider
 */

import { v4 as uuidv4 } from 'uuid';
import { ITransactionProvider } from './IDataProvider';
import { Transaction } from '../models';
import { mockTransactions } from '../data/mockData';

export class MockTransactionProvider implements ITransactionProvider {
  private transactions: Transaction[] = mockTransactions;

  async create(
    transactionData: Omit<Transaction, 'id' | 'timestamp'>
  ): Promise<Transaction> {
    const newTransaction: Transaction = {
      ...transactionData,
      id: uuidv4(),
      timestamp: new Date(),
    };

    this.transactions.push(newTransaction);
    return newTransaction;
  }

  async findByUserId(userId: string, limit: number = 10): Promise<Transaction[]> {
    return this.transactions
      .filter((t) => t.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async findById(transactionId: string): Promise<Transaction | null> {
    const transaction = this.transactions.find((t) => t.id === transactionId);
    return transaction || null;
  }

  async getLastTransaction(userId: string): Promise<Transaction | null> {
    const userTransactions = await this.findByUserId(userId, 1);
    return userTransactions.length > 0 ? userTransactions[0] : null;
  }
}
