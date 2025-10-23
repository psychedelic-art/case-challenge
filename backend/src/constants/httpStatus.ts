/**
 * HTTP Status Codes Constants
 * Re-exports from http-status-codes library with TypeScript support
 */

import { StatusCodes, ReasonPhrases } from 'http-status-codes';

export { StatusCodes, ReasonPhrases };

// Type-safe HTTP status code type
export type HttpStatusCode = StatusCodes;
