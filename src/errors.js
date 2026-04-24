/**
 * Custom error for configuration-related issues
 */
class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Custom error for validation issues
 */
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Custom error for command execution issues
 */
class CommandExecutionError extends Error {
  constructor(message, exitCode = 1) {
    super(message);
    this.name = 'CommandExecutionError';
    this.exitCode = exitCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = {
  ConfigError,
  ValidationError,
  CommandExecutionError,
};
