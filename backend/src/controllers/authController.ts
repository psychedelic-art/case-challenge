/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 * Controllers are responsible for HTTP handling only - delegate business logic to services
 */

import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { LoginRequest, ApiResponse, LoginResponse } from '../models';
import { StatusCodes } from '../constants/httpStatus';
import logger from '../utils/logger';

export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * POST /api/auth/login
   * Authenticate user with card number and PIN
   */
  login = async (req: Request, res: Response): Promise<void> => {
    const loginRequest: LoginRequest = req.body;

    logger.info({
      message: 'Login attempt',
      cardNumber: loginRequest.cardNumber.slice(-4), // Log only last 4 digits
      ip: req.ip,
    });

    const result = await this.authService.login(loginRequest);

    logger.info({
      message: 'Login successful',
      userId: result.user.id,
      cardNumber: loginRequest.cardNumber.slice(-4),
    });

    const response: ApiResponse<LoginResponse> = {
      success: true,
      data: result,
      timestamp: new Date(),
    };

    res.status(StatusCodes.OK).json(response);
  };

  /**
   * GET /api/auth/verify
   * Verify current session
   */
  verify = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.userId;

    if (!userId) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'No user session found',
        },
        timestamp: new Date(),
      };
      res.status(StatusCodes.UNAUTHORIZED).json(response);
      return;
    }

    const isValid = await this.authService.validateSession(userId);

    const response: ApiResponse<{ valid: boolean }> = {
      success: true,
      data: { valid: isValid },
      timestamp: new Date(),
    };

    res.status(StatusCodes.OK).json(response);
  };
}
