/**
 * Type Definitions and Models
 */

export enum CardType {
  VISA = 'visa',
  MASTERCARD = 'mastercard',
  STAR = 'star',
  PULSE = 'pulse',
  MAESTRO = 'maestro',
  PLUS = 'plus',
}

export interface User {
  id: string;
  cardNumber: string;
  pin: string; // Hashed PIN
  name: string;
  cardType: CardType;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  timestamp: Date;
  status: TransactionStatus;
}

export enum TransactionType {
  DEPOSIT = 'deposit',
  WITHDRAWAL = 'withdrawal',
  BALANCE_CHECK = 'balance_check',
}

export enum TransactionStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING = 'pending',
}

// Request/Response DTOs
export interface LoginRequest {
  cardNumber: string;
  pin: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: {
    id: string;
    name: string;
    cardType: CardType;
    balance: number;
  };
}

export interface WithdrawRequest {
  amount: number;
}

export interface DepositRequest {
  amount: number;
}

export interface TransactionResponse {
  success: boolean;
  transaction: {
    id: string;
    type: TransactionType;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    timestamp: Date;
  };
  newBalance: number;
}

export interface BalanceResponse {
  balance: number;
  cardType: CardType;
  lastTransaction?: {
    type: TransactionType;
    amount: number;
    timestamp: Date;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: Date;
}

// JWT Payload
export interface JwtPayload {
  userId: string;
  cardNumber: string;
  iat?: number;
  exp?: number;
}
