/**
 * Custom error types for ReachCraft.
 *
 * All errors carry a machine-readable code and CLI exit code.
 */

export class ReachCraftError extends Error {
  public readonly code: string;
  public readonly exitCode: number;
  public readonly details?: Record<string, unknown>;
  public readonly hint?: string;

  constructor(options: {
    message: string;
    code: string;
    exitCode?: number;
    details?: Record<string, unknown>;
    hint?: string;
  }) {
    super(options.message);
    this.name = 'ReachCraftError';
    this.code = options.code;
    this.exitCode = options.exitCode ?? 1;
    this.details = options.details;
    this.hint = options.hint;
  }
}

export class ValidationError extends ReachCraftError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({
      message,
      code: 'VALIDATION_ERROR',
      exitCode: 2,
      details,
      hint: 'Check your input and try again.',
    });
    this.name = 'ValidationError';
  }
}

export class ConfigError extends ReachCraftError {
  constructor(message: string, hint?: string) {
    super({
      message,
      code: 'CONFIG_ERROR',
      exitCode: 3,
      hint,
    });
    this.name = 'ConfigError';
  }
}

export class DatabaseError extends ReachCraftError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({
      message,
      code: 'DATABASE_ERROR',
      exitCode: 4,
      details,
      hint: 'Run `reachcraft doctor` to diagnose database issues.',
    });
    this.name = 'DatabaseError';
  }
}

export class ChannelError extends ReachCraftError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({
      message,
      code: 'CHANNEL_ERROR',
      exitCode: 5,
      details,
      hint: 'Run `reachcraft channels test <channel>` to check connectivity.',
    });
    this.name = 'ChannelError';
  }
}

export class ConsentViolationError extends ReachCraftError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({
      message,
      code: 'CONSENT_VIOLATION',
      exitCode: 6,
      details,
      hint: 'Unknown consent is never permission. Verify consent before sending.',
    });
    this.name = 'ConsentViolationError';
  }
}

export class NotFoundError extends ReachCraftError {
  constructor(entityType: string, id: string) {
    super({
      message: `${entityType} not found: ${id}`,
      code: 'NOT_FOUND',
      exitCode: 1,
      hint: `Use \`reachcraft ${entityType.toLowerCase()} list\` to see available items.`,
    });
    this.name = 'NotFoundError';
  }
}
