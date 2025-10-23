/**
 * Retry Utility
 * Implements retry logic with exponential backoff
 */

import config from '../config';
import logger from './logger';
import { ServiceUnavailableError } from './errors';

export interface RetryOptions {
  maxAttempts?: number;
  delayMs?: number;
  backoffMultiplier?: number;
  onRetry?: (attempt: number, error: Error) => void;
  shouldRetry?: (error: Error) => boolean;
}

/**
 * Delays execution for specified milliseconds
 */
const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Determines if an error is retryable
 */
const isRetryableError = (error: any): boolean => {
  // Retry on network errors, timeouts, and 5xx server errors
  if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
    return true;
  }
  if (error.statusCode && error.statusCode >= 500) {
    return true;
  }
  return false;
};

/**
 * Executes a function with retry logic and exponential backoff
 * @param fn Function to execute
 * @param options Retry options
 * @returns Promise with function result
 * @throws {ServiceUnavailableError} If all retries are exhausted
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = config.retry.maxAttempts,
    delayMs = config.retry.delayMs,
    backoffMultiplier = config.retry.backoffMultiplier,
    onRetry,
    shouldRetry = isRetryableError,
  } = options;

  let lastError: Error;
  let currentDelay = delayMs;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Check if we should retry
      const shouldAttemptRetry = shouldRetry(lastError);

      if (!shouldAttemptRetry || attempt === maxAttempts) {
        logger.error({
          message: 'Operation failed after retries',
          attempts: attempt,
          error: lastError.message,
        });
        throw lastError;
      }

      // Log retry attempt
      logger.warn({
        message: 'Retrying operation',
        attempt,
        maxAttempts,
        delayMs: currentDelay,
        error: lastError.message,
      });

      // Call onRetry callback if provided
      if (onRetry) {
        onRetry(attempt, lastError);
      }

      // Wait before retrying with exponential backoff
      await delay(currentDelay);
      currentDelay *= backoffMultiplier;
    }
  }

  // This should never be reached, but TypeScript needs it
  throw new ServiceUnavailableError(
    `Operation failed after ${maxAttempts} attempts`,
    { lastError: lastError!.message }
  );
}

/**
 * Creates a retryable version of a function
 */
export function makeRetryable<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  options: RetryOptions = {}
): T {
  return (async (...args: any[]) => {
    return withRetry(() => fn(...args), options);
  }) as T;
}
