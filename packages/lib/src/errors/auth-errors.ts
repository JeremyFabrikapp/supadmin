/**
 * Definition of authentication and security errors
 */

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AuthenticationError"
  }
}

export class InvalidCredentialsError extends AuthenticationError {
  constructor(message: string = "Invalid or expired credentials") {
    super(message)
    this.name = "InvalidCredentialsError"
  }
}

export class ConnectionFailedError extends AuthenticationError {
  constructor(message: string = "Unable to connect to Supabase") {
    super(message)
    this.name = "ConnectionFailedError"
  }
}

export class SessionExpiredError extends AuthenticationError {
  constructor(message: string = "Your session has expired for security reasons") {
    super(message)
    this.name = "SessionExpiredError"
  }
}

export class SecurityViolationError extends AuthenticationError {
  constructor(message: string = "Security rules violation") {
    super(message)
    this.name = "SecurityViolationError"
  }
}
