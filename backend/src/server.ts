/**
 * Server Entry Point
 * Starts the HTTP server with graceful shutdown
 */

import http from 'http';
import { createApp } from './app';
import config from './config';
import logger from './utils/logger';

// Create Express application
const app = createApp();

// Create HTTP server
const server = http.createServer(app);

/**
 * Starts the server
 */
const startServer = (): void => {
  server.listen(config.port, config.host, () => {
    logger.info({
      message: '🚀 ATM Backend API Server started',
      environment: config.env,
      host: config.host,
      port: config.port,
      url: `http://${config.host}:${config.port}`,
    });

    logger.info({
      message: '📍 Available endpoints:',
      health: `http://${config.host}:${config.port}/api/health`,
      login: `http://${config.host}:${config.port}/api/auth/login`,
      balance: `http://${config.host}:${config.port}/api/account/balance`,
    });
  });
};

/**
 * Graceful shutdown handler
 */
const gracefulShutdown = (signal: string): void => {
  logger.info({
    message: `${signal} received, starting graceful shutdown`,
  });

  server.close((err) => {
    if (err) {
      logger.error({
        message: 'Error during server shutdown',
        error: err.message,
      });
      process.exit(1);
    }

    logger.info({
      message: 'Server closed successfully',
    });

    // Close database connections, cleanup resources, etc.
    // For now, we're using in-memory data, so nothing to close

    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error({
      message: 'Forcing shutdown after timeout',
    });
    process.exit(1);
  }, 10000);
};

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error({
    message: 'Uncaught Exception',
    error: error.message,
    stack: error.stack,
  });
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  logger.error({
    message: 'Unhandled Rejection',
    reason: reason?.message || reason,
    promise,
  });
  gracefulShutdown('UNHANDLED_REJECTION');
});

// Handle termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start the server
startServer();

export default server;
