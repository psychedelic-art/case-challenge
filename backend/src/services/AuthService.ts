/**
 * Authentication Service
 * Contains business logic for authentication operations
 * Service layer orchestrates business logic and uses repositories for data access
 */

import bcrypt from 'bcryptjs';
import { IUserRepository } from '../repositories/IUserRepository';
import { LoginRequest, LoginResponse } from '../models';
import { generateToken, generateRefreshToken } from '../utils/jwt';
import { InvalidPinError, NotFoundError } from '../utils/errors';
import { withRetry } from '../utils/retry';
import { createCircuitBreaker } from '../utils/circuitBreaker';
import logger from '../utils/logger';

export class AuthService {
  private circuitBreaker = createCircuitBreaker('auth-service');

  constructor(private userRepository: IUserRepository) {}

  /**
   * Authenticates user with card number and PIN
   * Business logic: Verify user exists, validate PIN, generate tokens
   */
  async login(request: LoginRequest): Promise<LoginResponse> {
    return this.circuitBreaker.execute(async () => {
      return withRetry(async () => {
        const { cardNumber, pin } = request;

        logger.info({
          message: 'AuthService.login - Attempting authentication',
          cardNumber: cardNumber.slice(-4), // Log only last 4 digits for security
        });

        // Find user by card number (repository call)
        const user = await this.userRepository.findByCardNumber(cardNumber);

        if (!user) {
          logger.warn({
            message: 'AuthService.login - Card number not found',
            cardNumber: cardNumber.slice(-4),
          });
          throw new NotFoundError('Card number not found');
        }

        // Verify PIN (business logic)
        const isPinValid = await bcrypt.compare(pin, user.pin);

        if (!isPinValid) {
          logger.warn({
            message: 'AuthService.login - Invalid PIN attempt',
            userId: user.id,
            cardNumber: cardNumber.slice(-4),
          });
          throw new InvalidPinError('Invalid PIN entered');
        }

        logger.info({
          message: 'AuthService.login - Authentication successful',
          userId: user.id,
        });

        // Generate JWT tokens (business logic)
        const token = generateToken({
          userId: user.id,
          cardNumber: user.cardNumber,
        });

        const refreshToken = generateRefreshToken({
          userId: user.id,
          cardNumber: user.cardNumber,
        });

        // Return login response
        return {
          token,
          refreshToken,
          user: {
            id: user.id,
            name: user.name,
            cardType: user.cardType,
            balance: user.balance,
          },
        };
      });
    });
  }

  /**
   * Validates user session
   * Business logic: Check if user still exists in system
   */
  async validateSession(userId: string): Promise<boolean> {
    return this.circuitBreaker.execute(async () => {
      logger.debug({
        message: 'AuthService.validateSession',
        userId,
      });

      const user = await this.userRepository.findById(userId);
      return user !== null;
    });
  }
}
