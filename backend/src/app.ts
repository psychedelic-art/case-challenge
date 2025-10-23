/**
 * Express Application Configuration
 * Sets up Express app with middleware and routes
 * Uses dependency injection: Repositories -> Services -> Controllers
 */

import express, { Application } from 'express';
import compression from 'compression';
import { corsMiddleware, helmetMiddleware, rateLimiter } from './middleware/security';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createRoutes } from './routes';
import { AuthController } from './controllers/authController';
import { AccountController } from './controllers/accountController';
import { AuthService } from './services/AuthService';
import { AccountService } from './services/AccountService';
import { UserRepository } from './repositories/UserRepository';
import { TransactionRepository } from './repositories/TransactionRepository';
import logger from './utils/logger';

/**
 * Creates and configures Express application
 */
export const createApp = (): Application => {
  const app = express();

  // Trust proxy for rate limiting behind reverse proxies
  app.set('trust proxy', 1);

  // Security middleware
  app.use(helmetMiddleware);
  app.use(corsMiddleware);

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Compression middleware
  app.use(compression());

  // Rate limiting (disabled in test environment)
  if (process.env.NODE_ENV !== 'test') {
    app.use(rateLimiter);
  }

  // Request logging
  app.use((req, _res, next) => {
    logger.info({
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    next();
  });

  // Initialize repositories (data layer)
  const userRepository = new UserRepository();
  const transactionRepository = new TransactionRepository();

  // Initialize services (business logic layer)
  const authService = new AuthService(userRepository);
  const accountService = new AccountService(userRepository, transactionRepository);

  // Initialize controllers (presentation layer)
  const authController = new AuthController(authService);
  const accountController = new AccountController(accountService);

  // Mount API routes
  app.use('/api', createRoutes(authController, accountController));

  // 404 handler
  app.use(notFoundHandler);

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
};
