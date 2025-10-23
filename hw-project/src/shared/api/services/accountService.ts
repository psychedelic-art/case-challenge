import { apiClient, getErrorMessage } from '../client';
import {
  BalanceResponse,
  TransactionResponse,
  WithdrawRequest,
  DepositRequest,
} from '../../types';

export const accountService = {
  async getBalance(): Promise<BalanceResponse> {
    const response = await apiClient.get<never, BalanceResponse>('/account/balance');
    return response;
  },

  async withdraw(amount: number): Promise<TransactionResponse> {
    const response = await apiClient.post<WithdrawRequest, TransactionResponse>(
      '/account/withdraw',
      { amount }
    );
    return response;
  },

  async deposit(amount: number): Promise<TransactionResponse> {
    const response = await apiClient.post<DepositRequest, TransactionResponse>(
      '/account/deposit',
      { amount }
    );
    return response;
  },
};

export default accountService;
