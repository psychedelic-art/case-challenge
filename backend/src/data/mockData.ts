/**
 * Mock Data Store
 * In-memory data for development and testing
 */

import bcrypt from 'bcryptjs';
import { User, Transaction, CardType } from '../models';

// Hash PIN for security (even in mock data)
const hashPin = (pin: string): string => {
  return bcrypt.hashSync(pin, 10);
};

/**
 * Mock users database
 */
export const mockUsers: User[] = [
  {
    id: '1',
    cardNumber: '4532015112830366',
    pin: hashPin('1234'), // Hashed PIN
    name: 'Peter Parker',
    cardType: CardType.VISA,
    balance: 5000.0,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    cardNumber: '5425233430109903',
    pin: hashPin('5678'),
    name: 'Mary Jane Watson',
    cardType: CardType.MASTERCARD,
    balance: 3500.75,
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: '3',
    cardNumber: '6011000990139424',
    pin: hashPin('9999'),
    name: 'Tony Stark',
    cardType: CardType.PLUS,
    balance: 100000.0,
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
  },
  {
    id: '4',
    cardNumber: '3782822463100050',
    pin: hashPin('0000'),
    name: 'Bruce Wayne',
    cardType: CardType.STAR,
    balance: 250000.5,
    createdAt: new Date('2024-01-04'),
    updatedAt: new Date('2024-01-04'),
  },
];

/**
 * Mock transactions database
 */
export const mockTransactions: Transaction[] = [];
