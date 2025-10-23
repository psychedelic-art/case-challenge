/**
 * E2E Tests for Authentication Endpoints
 * Tests: POST /api/auth/login, GET /api/auth/verify
 */

import request from 'supertest';
import { Application } from 'express';
import { createApp } from '../../app';
import { StatusCodes } from '../../constants/httpStatus';

describe('Authentication Endpoints E2E Tests', () => {
  let app: Application;

  beforeAll(() => {
    // Set test environment to disable rate limiting
    process.env.NODE_ENV = 'test';
    app = createApp();
  });

  describe('POST /api/auth/login', () => {
    it('should successfully login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: '4532015112830366',
          pin: '1234',
        })
        .expect(StatusCodes.OK);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          token: expect.any(String),
          refreshToken: expect.any(String),
          user: {
            id: expect.any(String),
            name: 'Peter Parker',
            cardType: 'visa',
            balance: 5000.0,
          },
        },
        timestamp: expect.any(String),
      });

      // Verify token format (JWT has 3 parts separated by dots)
      expect(response.body.data.token.split('.')).toHaveLength(3);
    });

    it('should return 404 for non-existent card number', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: '9999999999999999',
          pin: '1234',
        })
        .expect(StatusCodes.NOT_FOUND);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Card number not found',
        },
      });
    });

    it('should return 401 for invalid PIN', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: '4532015112830366',
          pin: '9999',
        })
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'INVALID_PIN',
          message: 'Invalid PIN entered',
        },
      });
    });

    it('should return 422 for missing card number', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          pin: '1234',
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
        },
      });
    });

    it('should return 422 for missing PIN', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: '4532015112830366',
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
        },
      });
    });

    it('should return 422 for invalid card number format', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: '123', // Too short
          pin: '1234',
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 422 for non-numeric card number', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: 'ABCD1234EFGH5678',
          pin: '1234',
        })
        .expect(StatusCodes.UNPROCESSABLE_ENTITY);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should login all test accounts successfully', async () => {
      const testAccounts = [
        { cardNumber: '4532015112830366', pin: '1234', name: 'Peter Parker' },
        { cardNumber: '5425233430109903', pin: '5678', name: 'Mary Jane Watson' },
        { cardNumber: '6011000990139424', pin: '9999', name: 'Tony Stark' },
        { cardNumber: '3782822463100050', pin: '0000', name: 'Bruce Wayne' },
      ];

      for (const account of testAccounts) {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            cardNumber: account.cardNumber,
            pin: account.pin,
          })
          .expect(StatusCodes.OK);

        expect(response.body.data.user.name).toBe(account.name);
        expect(response.body.data.token).toBeTruthy();
      }
    });
  });

  describe('GET /api/auth/verify', () => {
    let validToken: string;

    beforeAll(async () => {
      // Login to get a valid token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          cardNumber: '4532015112830366',
          pin: '1234',
        });

      validToken = loginResponse.body.data.token;
    });

    it('should verify valid token successfully', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(StatusCodes.OK);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          valid: true,
        },
      });
    });

    it('should return 401 for missing token', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'No token provided. Please authenticate.',
        },
      });
    });

    it('should return 401 for invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', 'Bearer invalid-token-here')
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
        },
      });
    });

    it('should return 401 for malformed Authorization header', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', 'InvalidFormat token')
        .expect(StatusCodes.UNAUTHORIZED);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(StatusCodes.OK);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          status: 'healthy',
          timestamp: expect.any(String),
        },
      });
    });
  });
});
