/**
 * Circuit Breaker Pattern
 * Prevents cascading failures by short-circuiting failing operations
 */

import config from '../config';
import logger from './logger';
import { ServiceUnavailableError } from './errors';

export enum CircuitState {
  CLOSED = 'CLOSED', // Normal operation
  OPEN = 'OPEN', // Failing, requests rejected
  HALF_OPEN = 'HALF_OPEN', // Testing if service recovered
}

export interface CircuitBreakerOptions {
  threshold?: number; // Number of failures before opening
  timeout?: number; // Time to wait in OPEN state before trying again
  resetTimeout?: number; // Time in HALF_OPEN state before resetting
  onStateChange?: (oldState: CircuitState, newState: CircuitState) => void;
}

/**
 * Circuit Breaker implementation
 * Implements the circuit breaker pattern for resilience
 */
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private successCount: number = 0;
  private nextAttemptTime: number = 0;

  private readonly threshold: number;
  private readonly timeout: number;
  private readonly onStateChange?: (oldState: CircuitState, newState: CircuitState) => void;

  constructor(
    private readonly name: string,
    options: CircuitBreakerOptions = {}
  ) {
    this.threshold = options.threshold ?? config.circuitBreaker.threshold;
    this.timeout = options.timeout ?? config.circuitBreaker.timeout;
    this.onStateChange = options.onStateChange;
  }

  /**
   * Executes a function with circuit breaker protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() < this.nextAttemptTime) {
        throw new ServiceUnavailableError(
          `Circuit breaker '${this.name}' is OPEN`,
          {
            state: this.state,
            nextAttemptAt: new Date(this.nextAttemptTime),
          }
        );
      }
      // Transition to HALF_OPEN to test the service
      this.changeState(CircuitState.HALF_OPEN);
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  /**
   * Handles successful execution
   */
  private onSuccess(): void {
    this.failureCount = 0;

    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;
      // After a successful request in HALF_OPEN, close the circuit
      this.changeState(CircuitState.CLOSED);
      this.successCount = 0;
    }
  }

  /**
   * Handles failed execution
   */
  private onFailure(): void {
    this.failureCount++;

    if (this.state === CircuitState.HALF_OPEN) {
      // Failure in HALF_OPEN state, reopen immediately
      this.changeState(CircuitState.OPEN);
      this.nextAttemptTime = Date.now() + this.timeout;
    } else if (this.failureCount >= this.threshold) {
      // Threshold reached, open the circuit
      this.changeState(CircuitState.OPEN);
      this.nextAttemptTime = Date.now() + this.timeout;
    }
  }

  /**
   * Changes circuit state and logs the change
   */
  private changeState(newState: CircuitState): void {
    const oldState = this.state;
    if (oldState === newState) return;

    this.state = newState;

    logger.info({
      message: `Circuit breaker '${this.name}' state changed`,
      from: oldState,
      to: newState,
      failureCount: this.failureCount,
    });

    if (this.onStateChange) {
      this.onStateChange(oldState, newState);
    }
  }

  /**
   * Gets current circuit state
   */
  getState(): CircuitState {
    return this.state;
  }

  /**
   * Gets current failure count
   */
  getFailureCount(): number {
    return this.failureCount;
  }

  /**
   * Manually resets the circuit breaker
   */
  reset(): void {
    this.failureCount = 0;
    this.successCount = 0;
    this.changeState(CircuitState.CLOSED);
  }
}

/**
 * Creates a circuit breaker for a specific service
 */
export function createCircuitBreaker(
  name: string,
  options?: CircuitBreakerOptions
): CircuitBreaker {
  return new CircuitBreaker(name, options);
}
