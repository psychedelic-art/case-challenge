'use client';

import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { User } from '@/shared/types';
import { authService } from '@/shared/api/services/authService';
import { accountService } from '@/shared/api/services/accountService';

type Screen = 'pin' | 'dashboard' | 'withdraw' | 'deposit' | 'balance';

interface ATMContextValue {
  currentScreen: Screen;
  user: User | null;
  balance: number;
  error: string;
  isLoading: boolean;
  navigateToScreen: (screen: Screen) => void;
  handleLogin: (pin: string) => Promise<void>;
  handleWithdraw: (amount: number) => Promise<void>;
  handleDeposit: (amount: number) => Promise<void>;
  handleCheckBalance: () => Promise<void>;
  handleExit: () => void;
  clearError: () => void;
}

const ATMContext = createContext<ATMContextValue | undefined>(undefined);

const TEST_CARD_NUMBER = '4532015112830366';

export const ATMProvider = ({ children }: { children: ReactNode }) => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('pin');
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const navigateToScreen = useCallback((screen: Screen) => {
    setCurrentScreen(screen);
    setError('');
  }, []);

  const clearError = useCallback(() => {
    setError('');
  }, []);

  const handleLogin = useCallback(async (pin: string) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await authService.login(TEST_CARD_NUMBER, pin);
      setUser(response.data.user);
      setBalance(response.data.user.balance);
      setCurrentScreen('dashboard');
    } catch (err: any) {
      const errorMessage = err?.error?.message || err?.message || 'Invalid PIN. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleWithdraw = useCallback(async (amount: number) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await accountService.withdraw(amount);
      setBalance(response.data.newBalance);
      setCurrentScreen('dashboard');
    } catch (err: any) {
      const errorMessage = err?.error?.message || err?.message || 'Withdrawal failed. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDeposit = useCallback(async (amount: number) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await accountService.deposit(amount);
      setBalance(response.data.newBalance);
      setCurrentScreen('dashboard');
    } catch (err: any) {
      const errorMessage = err?.error?.message || err?.message || 'Deposit failed. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCheckBalance = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await accountService.getBalance();
      setBalance(response.data.balance);
      setCurrentScreen('balance');
    } catch (err: any) {
      const errorMessage = err?.error?.message || err?.message || 'Failed to get balance.';
      setError(errorMessage);
      setCurrentScreen('dashboard');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleExit = useCallback(() => {
    authService.logout();
    setUser(null);
    setBalance(0);
    setCurrentScreen('pin');
    setError('');
  }, []);

  const value = useMemo(
    () => ({
      currentScreen,
      user,
      balance,
      error,
      isLoading,
      navigateToScreen,
      handleLogin,
      handleWithdraw,
      handleDeposit,
      handleCheckBalance,
      handleExit,
      clearError,
    }),
    [
      currentScreen,
      user,
      balance,
      error,
      isLoading,
      navigateToScreen,
      handleLogin,
      handleWithdraw,
      handleDeposit,
      handleCheckBalance,
      handleExit,
      clearError,
    ]
  );

  return <ATMContext.Provider value={value}>{children}</ATMContext.Provider>;
};

export const useATM = () => {
  const context = useContext(ATMContext);
  if (context === undefined) {
    throw new Error('useATM must be used within an ATMProvider');
  }
  return context;
};
