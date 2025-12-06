//packages\error-handler\index.ts

// http-status.enum.ts
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
}

// error-messages.const.ts
export const ErrorMessage = {
  // Client Errors (4xx)
  NOT_FOUND: 'The requested resource was not found',
  VALIDATION: 'Validation failed',
  UNAUTHORIZED: 'Authentication is required',
  FORBIDDEN: 'You do not have permission to access this resource',
  CONFLICT: 'The resource already exists or conflicts with the current state',
  RATE_LIMIT: 'Too many requests. Please try again later',

  // Server Errors (5xx)
  INTERNAL: 'An internal server error occurred',
  BAD_GATEWAY:
    'The server received an invalid response from the upstream server',
  SERVICE_UNAVAILABLE:
    'The service is temporarily unavailable. Please try again later',
} as const;

// app-error.ts
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: unknown;
  public readonly timestamp: string;

  constructor(
    message: string,
    statusCode: number,
    isOperational = true,
    details?: unknown
  ) {
    super(message);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
    this.timestamp = new Date().toISOString();

    // Maintains proper stack trace for where error was thrown (V8 only)
    Object.setPrototypeOf(this, new.target.prototype);

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      statusCode: this.statusCode,
      details: this.details,
      timestamp: this.timestamp,
      ...(process.env.NODE_ENV === 'development' && { stack: this.stack }),
    };
  }
}

// specific-errors.ts

/**
 * 404 Not Found - Resource doesn't exist
 * Use when: requested resource is not found in the database/system
 */
export class NotFoundError extends AppError {
  constructor(message = ErrorMessage.NOT_FOUND, details?: unknown) {
    super(message, HttpStatus.NOT_FOUND, true, details);
  }
}

/**
 * 400 Bad Request - Invalid input/validation failure
 * Use when: client sends malformed or invalid data
 */
export class ValidationError extends AppError {
  constructor(message: string = ErrorMessage.VALIDATION, details?: unknown) {
    super(message, HttpStatus.BAD_REQUEST, true, details);
  }
}

/**
 * 401 Unauthorized - Authentication required or failed
 * Use when: user is not authenticated or token is invalid/expired
 */
export class AuthError extends AppError {
  constructor(message = ErrorMessage.UNAUTHORIZED, details?: unknown) {
    super(message, HttpStatus.UNAUTHORIZED, true, details);
  }
}

/**
 * 403 Forbidden - Authenticated but not authorized
 * Use when: user is authenticated but lacks permission for the action
 */
export class ForbiddenError extends AppError {
  constructor(message = ErrorMessage.FORBIDDEN, details?: unknown) {
    super(message, HttpStatus.FORBIDDEN, true, details);
  }
}

/**
 * 409 Conflict - Resource state conflict
 * Use when: duplicate resource creation, concurrent modification conflicts
 */
export class ConflictError extends AppError {
  constructor(message = ErrorMessage.CONFLICT, details?: unknown) {
    super(message, HttpStatus.CONFLICT, true, details);
  }
}

/**
 * 429 Too Many Requests - Rate limit exceeded
 * Use when: client exceeds API rate limits
 */
export class RateLimitError extends AppError {
  constructor(message = ErrorMessage.RATE_LIMIT, details?: unknown) {
    super(message, HttpStatus.TOO_MANY_REQUESTS, true, details);
  }
}

/**
 * 500 Internal Server Error - Unexpected server errors
 * Use when: unhandled exceptions, programming errors, database failures
 */
export class InternalError extends AppError {
  constructor(message = ErrorMessage.INTERNAL, details?: unknown) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, false, details);
  }
}

/**
 * 502 Bad Gateway - Invalid response from upstream server
 * Use when: external API/service returns invalid response
 */
export class BadGatewayError extends AppError {
  constructor(message = ErrorMessage.BAD_GATEWAY, details?: unknown) {
    super(message, HttpStatus.BAD_GATEWAY, false, details);
  }
}

/**
 * 503 Service Unavailable - Service temporarily down
 * Use when: maintenance mode, overload, dependency unavailable
 */
export class ServiceUnavailableError extends AppError {
  constructor(message = ErrorMessage.SERVICE_UNAVAILABLE, details?: unknown) {
    super(message, HttpStatus.SERVICE_UNAVAILABLE, false, details);
  }
}
