/**
 * E2E Tests for Account Endpoints
 * Tests: GET /api/account/balance, POST /api/account/withdraw, POST /api/account/deposit
 */

import request from 'supertest';
import { Application } from 'express';
import { createApp } from '../../app';
import { StatusCodes } from '../../constants/httpStatus';

describe('Account Endpoints E2E Tests', () => {
  let app: Application;
  let authToken: string;

  beforeAll(async () => {
    // Set test environment to disable rate limiting
    process.env.NODE_ENV = 'test';
    app = createApp();

    // Login to get a valid auth token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        cardNumber: '4532015112830366', // Peter Parker - Initial balance: $5000
        pin: '1234',
      });

    authToken = loginResponse.body.data.token;
  });

  describe('GET /api/account/balance', () => {
    it('should return account balance for authenticated user', async () => {
      const response = await request(app)
        .get('/api/account/balance')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(StatusCodes.OK);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          balance: expect.any(Number),
          cardType: 'visa',
        },
        timestamp: expect.any(String),
      });

      expect(response.body.data.balance).toBeGreaterThanOrEqual(0);
    });

    it('should return 401 for unauthenticated request', async () => {
      const response = await request(app)
        .get('/api/account/balance')
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
        },
      });
    });

    it('should return 401 for invalid token', async () => {
      const response = await request(app)
        .get('/api/account/balance')
        .set('Authorization', 'Bearer invalid-token')
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/account/withdraw', () => {
    it('should successfully withdraw valid amount', async () => {
      // Get initial balance
      const balanceResponse = await request(app)
        .get('/api/account/balance')
        .set('Authorization', `Bearer ${authToken}`);

      const initialBalance = balanceResponse.body.data.balance;

      // Withdraw $100
      const withdrawResponse = await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 100,
        })
        .expect(StatusCodes.OK);

      expect(withdrawResponse.body).toMatchObject({
        success: true,
        data: {
          success: true,
          transaction: {
            id: expect.any(String),
            type: 'withdrawal',
            amount: 100,
            balanceBefore: initialBalance,
            balanceAfter: initialBalance - 100,
            timestamp: expect.any(String),
          },
          newBalance: initialBalance - 100,
        },
      });
    });

    it('should return 401 for unauthenticated request', async () => {
      const response = await request(app)
        .post('/api/account/withdraw')
        .send({
          amount: 100,
        })
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body.success).toBe(false);
    });

    it('should return 422 for invalid amount (negative)', async () => {
      const response = await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: -50,
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
        },
      });
    });

    it('should return 422 for invalid amount (zero)', async () => {
      const response = await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 0,
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
    });

    it('should return 422 for amount not multiple of 10', async () => {
      const response = await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 55, // Not a multiple of 10
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
        },
      });
    });

    it('should return 422 for amount exceeding maximum ($1000)', async () => {
      const response = await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 1500, // Exceeds max withdrawal
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
    });

    it('should return 422 for missing amount', async () => {
      const response = await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/account/deposit', () => {
    it('should successfully deposit valid amount', async () => {
      // Get initial balance
      const balanceResponse = await request(app)
        .get('/api/account/balance')
        .set('Authorization', `Bearer ${authToken}`);

      const initialBalance = balanceResponse.body.data.balance;

      // Deposit $500
      const depositResponse = await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 500,
        })
        .expect(StatusCodes.OK);

      expect(depositResponse.body).toMatchObject({
        success: true,
        data: {
          success: true,
          transaction: {
            id: expect.any(String),
            type: 'deposit',
            amount: 500,
            balanceBefore: initialBalance,
            balanceAfter: initialBalance + 500,
            timestamp: expect.any(String),
          },
          newBalance: initialBalance + 500,
        },
      });
    });

    it('should return 401 for unauthenticated request', async () => {
      const response = await request(app)
        .post('/api/account/deposit')
        .send({
          amount: 500,
        })
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body.success).toBe(false);
    });

    it('should return 422 for invalid amount (negative)', async () => {
      const response = await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: -100,
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
        },
      });
    });

    it('should return 422 for invalid amount (zero)', async () => {
      const response = await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 0,
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
    });

    it('should return 422 for amount exceeding maximum ($10,000)', async () => {
      const response = await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 15000, // Exceeds max deposit
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
    });

    it('should return 422 for missing amount', async () => {
      const response = await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
    });

    it('should allow decimal amounts for deposits', async () => {
      const balanceResponse = await request(app)
        .get('/api/account/balance')
        .set('Authorization', `Bearer ${authToken}`);

      const initialBalance = balanceResponse.body.data.balance;

      const response = await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 123.45,
        })
        .expect(StatusCodes.OK);

      expect(response.body.data.newBalance).toBe(initialBalance + 123.45);
    });
  });

  describe('Complete Transaction Flow', () => {
    it('should correctly reflect balance after multiple transactions', async () => {
      // Get initial balance
      const initialResponse = await request(app)
        .get('/api/account/balance')
        .set('Authorization', `Bearer ${authToken}`);

      const startBalance = initialResponse.body.data.balance;

      // Deposit $1000
      await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ amount: 1000 })
        .expect(StatusCodes.OK);

      // Withdraw $200
      await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ amount: 200 })
        .expect(StatusCodes.OK);

      // Check final balance
      const finalResponse = await request(app)
        .get('/api/account/balance')
        .set('Authorization', `Bearer ${authToken}`);

      const expectedBalance = startBalance + 1000 - 200;
      expect(finalResponse.body.data.balance).toBe(expectedBalance);
    });

    it('should include last transaction in balance response', async () => {
      // Make a deposit
      await request(app)
        .post('/api/account/deposit')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ amount: 50 });

      // Check balance
      const response = await request(app)
        .get('/api/account/balance')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.body.data).toHaveProperty('lastTransaction');
      expect(response.body.data.lastTransaction).toMatchObject({
        type: 'deposit',
        amount: 50,
        timestamp: expect.any(String),
      });
    });
  });

  describe('Insufficient Funds Scenario', () => {
    it('should prevent withdrawal when insufficient funds', async () => {
      // Create a new account with known balance
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: '5425233430109903', // Mary Jane - Balance: $3,500.75
          pin: '5678',
        });

      const token = loginResponse.body.data.token;

      // Try to withdraw more than balance (but within withdrawal limit of $1000)
      // Mary Jane has $3,500.75, we'll withdraw $1000 four times to drain her account
      // First three withdrawals
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/api/account/withdraw')
          .set('Authorization', `Bearer ${token}`)
          .send({ amount: 1000 });
      }

      // Now try to withdraw another $1000 (should fail - insufficient funds)
      const response = await request(app)
        .post('/api/account/withdraw')
        .set('Authorization', `Bearer ${token}`)
        .send({
          amount: 1000, // She only has $500.75 left
        })
        .expect(StatusCodes.BAD_REQUEST);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'INSUFFICIENT_FUNDS',
          message: expect.stringContaining('Insufficient funds'),
        },
      });
    });
  });
});
