export type CardType = 'visa' | 'mastercard' | 'star' | 'pulse' | 'maestro' | 'plus';

export interface User {
  id: string;
  name: string;
  cardType: CardType;
  balance: number;
}

export interface LoginRequest {
  cardNumber: string;
  pin: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    refreshToken?: string;
    user: User;
  };
  timestamp: string;
}

export type TransactionType = 'deposit' | 'withdrawal' | 'balance_check';
export type TransactionStatus = 'success' | 'failed' | 'pending';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  timestamp: Date;
  status: TransactionStatus;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface BalanceResponse {
  success: boolean;
  data: {
    balance: number;
    cardType: CardType;
    lastTransaction?: {
      type: TransactionType;
      amount: number;
      timestamp: string;
    };
  };
  timestamp: string;
}

export interface TransactionResponse {
  success: boolean;
  data: {
    success: boolean;
    transaction: {
      id: string;
      type: TransactionType;
      amount: number;
      balanceBefore: number;
      balanceAfter: number;
      timestamp: string;
    };
    newBalance: number;
  };
  timestamp: string;
}

export interface WithdrawRequest {
  amount: number;
}

export interface DepositRequest {
  amount: number;
}

export interface VerifySessionResponse {
  success: boolean;
  data: {
    valid: boolean;
  };
  timestamp: string;
}

export interface ATMState {
  user: User | null;
  isAuthenticated: boolean;
  currentScreen: 'welcome' | 'pin-entry' | 'dashboard';
  balance: number | null;
  lastTransaction: Transaction | null;
  isLoading: boolean;
  error: string | null;
}

export type ATMAction =
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_SCREEN'; payload: ATMState['currentScreen'] }
  | { type: 'UPDATE_BALANCE'; payload: number }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };
