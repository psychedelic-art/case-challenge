# ATM Backend API

Enterprise-grade ATM Backend API with clean architecture, TypeScript, and best practices.

## Features

- **Clean Architecture**: Repository-Service-Controller pattern for separation of concerns
- **Type Safety**: Full TypeScript implementation with strict mode
- **Security**: JWT authentication, helmet, CORS, rate limiting
- **Resilience**: Retry logic with exponential backoff and circuit breaker pattern
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Validation**: Request validation using express-validator
- **Logging**: Structured logging with Winston
- **Graceful Shutdown**: Proper cleanup of resources on termination

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: express-validator
- **Security**: helmet, cors, bcryptjs
- **Logging**: Winston
- **HTTP Status**: http-status-codes

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration management
│   ├── constants/        # Constants and enums
│   ├── controllers/      # HTTP request handlers (presentation layer)
│   ├── data/            # Mock data store
│   ├── middleware/       # Express middleware (auth, error, validation, security)
│   ├── models/          # TypeScript interfaces and types
│   ├── repositories/     # Data access layer (repository pattern)
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic layer (service layer)
│   ├── utils/           # Utilities (JWT, logger, retry, circuit breaker, errors)
│   ├── app.ts           # Express app configuration
│   └── server.ts        # Server entry point
├── logs/                # Application logs
├── .env                 # Environment variables
├── .env.example         # Environment variables template
├── package.json
└── tsconfig.json
```

## Architecture

### Repository-Service-Controller Pattern

The application uses the **Repository Pattern** with a clean three-layer architecture:

**1. Repository Layer (Data Access)**
- Handles all data persistence and retrieval operations
- Abstracts the data source (currently in-memory, easily swappable with PostgreSQL, MongoDB, etc.)
- Implements repository interfaces for testability
- Located in: `src/repositories/`

**2. Service Layer (Business Logic)**
- Contains all business logic, validation, and orchestration
- Uses repositories for data access
- Implements resilience patterns (retry, circuit breaker)
- Business rules are enforced here (e.g., withdrawal limits, PIN validation)
- Located in: `src/services/`

**3. Controller Layer (Presentation)**
- Handles HTTP requests and responses
- Delegates all business logic to services
- Responsible for request/response formatting only
- Located in: `src/controllers/`

**Data Flow:**
```
Client → Controller → Service → Repository → Data Source
```

### Benefits of This Pattern

- **Separation of Concerns**: Each layer has a single responsibility
- **Testability**: Easy to unit test each layer independently
- **Maintainability**: Changes in one layer don't affect others
- **Flexibility**: Can switch databases without changing business logic
- **Microservices Ready**: Services can be extracted into separate microservices
- **Clean Code**: Clear boundaries and dependencies

### Middleware Stack

1. **Security**: Helmet, CORS, Rate Limiting
2. **Authentication**: JWT verification
3. **Validation**: Request body validation
4. **Error Handling**: Centralized error handling with custom error classes
5. **Logging**: Request/response logging

### Resilience Patterns

- **Retry Logic**: Exponential backoff for transient failures
- **Circuit Breaker**: Prevents cascading failures by short-circuiting failing operations

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
cd backend
npm install
```

### Configuration

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

### Development

Start the development server with hot reload:

```bash
npm run dev
```

The server will start at `http://localhost:3001`

### Production

Build and run for production:

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run type-check
```

## API Endpoints

### Health Check

```http
GET /api/health
```

Returns server health status.

### Authentication

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "cardNumber": "4532015112830366",
  "pin": "1234"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "1",
      "name": "Peter Parker",
      "cardType": "visa",
      "balance": 5000.00
    }
  },
  "timestamp": "2025-01-23T10:30:00.000Z"
}
```

#### Verify Session

```http
GET /api/auth/verify
Authorization: Bearer <token>
```

### Account Operations

All account endpoints require authentication via JWT token in `Authorization` header.

#### Get Balance

```http
GET /api/account/balance
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 5000.00,
    "cardType": "visa",
    "lastTransaction": {
      "type": "withdrawal",
      "amount": 100.00,
      "timestamp": "2025-01-23T10:00:00.000Z"
    }
  },
  "timestamp": "2025-01-23T10:30:00.000Z"
}
```

#### Withdraw

```http
POST /api/account/withdraw
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 100
}
```

**Validation Rules:**
- Amount must be > 0
- Amount must be a multiple of 10
- Maximum withdrawal: $1000

**Response:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "transaction": {
      "id": "abc-123",
      "type": "withdrawal",
      "amount": 100,
      "balanceBefore": 5000,
      "balanceAfter": 4900,
      "timestamp": "2025-01-23T10:30:00.000Z"
    },
    "newBalance": 4900
  },
  "timestamp": "2025-01-23T10:30:00.000Z"
}
```

#### Deposit

```http
POST /api/account/deposit
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 500
}
```

**Validation Rules:**
- Amount must be > 0
- Maximum deposit: $10,000

**Response:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "transaction": {
      "id": "def-456",
      "type": "deposit",
      "amount": 500,
      "balanceBefore": 4900,
      "balanceAfter": 5400,
      "timestamp": "2025-01-23T10:35:00.000Z"
    },
    "newBalance": 5400
  },
  "timestamp": "2025-01-23T10:35:00.000Z"
}
```

## Mock Test Accounts

| Card Number       | PIN  | Name              | Card Type  | Balance     |
|-------------------|------|-------------------|------------|-------------|
| 4532015112830366  | 1234 | Peter Parker      | Visa       | $5,000.00   |
| 5425233430109903  | 5678 | Mary Jane Watson  | Mastercard | $3,500.75   |
| 6011000990139424  | 9999 | Tony Stark        | Plus       | $100,000.00 |
| 3782822463100050  | 0000 | Bruce Wayne       | Star       | $250,000.50 |

## Error Handling

The API uses standard HTTP status codes and returns errors in a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_FUNDS",
    "message": "Insufficient funds. Available balance: $100",
    "details": {}
  },
  "timestamp": "2025-01-23T10:30:00.000Z"
}
```

### Common Error Codes

- `BAD_REQUEST` (400): Invalid request data
- `UNAUTHORIZED` (401): Missing or invalid authentication
- `FORBIDDEN` (403): Access denied
- `NOT_FOUND` (404): Resource not found
- `VALIDATION_ERROR` (422): Request validation failed
- `RATE_LIMIT_EXCEEDED` (429): Too many requests
- `INTERNAL_ERROR` (500): Server error
- `SERVICE_UNAVAILABLE` (503): Service temporarily unavailable

### ATM-Specific Errors

- `INVALID_PIN`: PIN verification failed
- `INSUFFICIENT_FUNDS`: Not enough balance for withdrawal
- `INVALID_AMOUNT`: Amount validation failed

## Security

### Rate Limiting

- **General API**: 100 requests per 15 minutes per IP
- **Authentication**: 5 attempts per 15 minutes per IP

### JWT Configuration

- **Access Token**: 24 hours expiration
- **Refresh Token**: 7 days expiration

### Security Headers

Helmet.js is configured with:
- Content Security Policy
- HSTS (HTTP Strict Transport Security)
- XSS Protection
- No Sniff
- Frame Guard

## Logging

Logs are written to:
- Console (all levels)
- `logs/app.log` (all levels)
- `logs/error.log` (errors only)
- `logs/exceptions.log` (uncaught exceptions)
- `logs/rejections.log` (unhandled rejections)

## Development Best Practices

### Adding New Features

Follow these steps to maintain clean architecture:

1. **Define models** in `src/models/`
   - Create TypeScript interfaces for your entities
   - Define request/response DTOs

2. **Create repository interface** in `src/repositories/`
   - Define data access methods (CRUD operations)
   - Keep it focused on data operations only

3. **Implement repository** in `src/repositories/`
   - Implement the repository interface
   - Handle data persistence/retrieval logic

4. **Create service** in `src/services/`
   - Implement business logic and validation
   - Use repositories for data access
   - Apply retry and circuit breaker patterns

5. **Create controller** in `src/controllers/`
   - Handle HTTP requests/responses
   - Delegate to services for business logic
   - Format responses using ApiResponse model

6. **Define routes** in `src/routes/`
   - Map URLs to controller methods
   - Apply middleware (validation, authentication)

7. **Update app.ts** to wire dependencies
   - Instantiate repositories
   - Pass repositories to services
   - Pass services to controllers

### Testing Strategy

The architecture enables comprehensive testing:
- **Repository Tests**: Test with mock data or test database
- **Service Tests**: Test business logic with mock repositories
- **Controller Tests**: Test HTTP handling with mock services
- **Integration Tests**: Test full stack with supertest

## Future Enhancements

- [ ] Add database integration (PostgreSQL/MongoDB)
- [ ] Implement refresh token rotation
- [ ] Add transaction history endpoint
- [ ] Add user registration
- [ ] Implement 2FA
- [ ] Add API documentation with Swagger
- [ ] Add unit and integration tests
- [ ] Add Docker support
- [ ] Add CI/CD pipeline
- [ ] Implement caching with Redis
- [ ] Add metrics and monitoring

## License

ISC

## Support

For issues or questions, please create an issue in the repository.
