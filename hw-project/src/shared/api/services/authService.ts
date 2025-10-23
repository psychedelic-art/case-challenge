import { apiClient, getErrorMessage } from '../client';
import { LoginRequest, LoginResponse, VerifySessionResponse } from '../../types';

const TOKEN_KEY = 'atm_token';

export const authService = {
  async login(cardNumber: string, pin: string): Promise<LoginResponse> {
    const response = await apiClient.post<LoginRequest, LoginResponse>('/auth/login', {
      cardNumber,
      pin,
    });

    if (typeof window !== 'undefined' && response.data.token) {
      localStorage.setItem(TOKEN_KEY, response.data.token);
    }

    return response;
  },

  async verifySession(): Promise<boolean> {
    try {
      const response = await apiClient.get<never, VerifySessionResponse>('/auth/verify');
      return response.data.valid;
    } catch (error) {
      return false;
    }
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
    }
  },

  isLoggedIn(): boolean {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem(TOKEN_KEY);
    }
    return false;
  },

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(TOKEN_KEY);
    }
    return null;
  },
};

export default authService;
