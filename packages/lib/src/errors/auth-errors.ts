/**
 * Définition des erreurs d'authentification et de sécurité
 */

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AuthenticationError"
  }
}

export class InvalidCredentialsError extends AuthenticationError {
  constructor(message: string = "Credentials invalides ou expirés") {
    super(message)
    this.name = "InvalidCredentialsError"
  }
}

export class ConnectionFailedError extends AuthenticationError {
  constructor(message: string = "Impossible de se connecter à Supabase") {
    super(message)
    this.name = "ConnectionFailedError"
  }
}

export class SessionExpiredError extends AuthenticationError {
  constructor(
    message: string = "Votre session a expiré pour des raisons de sécurité"
  ) {
    super(message)
    this.name = "SessionExpiredError"
  }
}

export class SecurityViolationError extends AuthenticationError {
  constructor(message: string = "Violation des règles de sécurité") {
    super(message)
    this.name = "SecurityViolationError"
  }
}
