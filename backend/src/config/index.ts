/**
 * Configuration Module
 * Centralized configuration management with environment variable validation
 */

import dotenv from 'dotenv';

dotenv.config();

interface JwtConfig {
  secret: string;
  expiresIn: string;
  refreshExpiresIn: string;
}

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface CircuitBreakerConfig {
  threshold: number;
  timeout: number;
  resetTimeout: number;
}

interface RetryConfig {
  maxAttempts: number;
  delayMs: number;
  backoffMultiplier: number;
}

interface CorsConfig {
  origin: string;
  credentials: boolean;
}

interface LoggingConfig {
  level: string;
  file: string;
}

interface FeatureFlagsConfig {
  enableSwagger: boolean;
  enableMetrics: boolean;
}

interface AppConfig {
  env: string;
  port: number;
  host: string;
  jwt: JwtConfig;
  rateLimit: RateLimitConfig;
  circuitBreaker: CircuitBreakerConfig;
  retry: RetryConfig;
  cors: CorsConfig;
  logging: LoggingConfig;
  features: FeatureFlagsConfig;
}

const config: AppConfig = {
  // Server Configuration
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),
  host: process.env.HOST || 'localhost',

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret-key-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // Rate Limiting Configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  // Circuit Breaker Configuration
  circuitBreaker: {
    threshold: parseInt(process.env.CIRCUIT_BREAKER_THRESHOLD || '5', 10),
    timeout: parseInt(process.env.CIRCUIT_BREAKER_TIMEOUT || '60000', 10),
    resetTimeout: parseInt(process.env.CIRCUIT_BREAKER_RESET_TIMEOUT || '30000', 10),
  },

  // Retry Configuration
  retry: {
    maxAttempts: parseInt(process.env.RETRY_MAX_ATTEMPTS || '3', 10),
    delayMs: parseInt(process.env.RETRY_DELAY_MS || '1000', 10),
    backoffMultiplier: parseInt(process.env.RETRY_BACKOFF_MULTIPLIER || '2', 10),
  },

  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log',
  },

  // Feature Flags
  features: {
    enableSwagger: process.env.ENABLE_SWAGGER === 'true',
    enableMetrics: process.env.ENABLE_METRICS === 'true',
  },
};

/**
 * Validates required configuration values
 * @throws {Error} If required configuration is missing
 */
const validateConfig = (): void => {
  const requiredFields = ['jwt.secret'];

  for (const field of requiredFields) {
    const keys = field.split('.');
    let value: any = config;

    for (const key of keys) {
      value = value[key];
      if (!value) {
        throw new Error(`Missing required configuration: ${field}`);
      }
    }
  }

  // Warn if using default JWT secret in production
  if (config.env === 'production' && config.jwt.secret === 'fallback-secret-key-change-me') {
    console.warn('WARNING: Using default JWT secret in production is insecure!');
  }
};

// Validate configuration on load
validateConfig();

export default config;
