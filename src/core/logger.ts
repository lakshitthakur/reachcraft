/**
 * Structured logger for ReachCraft.
 */

import chalk from 'chalk';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

let currentLevel: LogLevel = 'info';

/**
 * Set the current log level.
 */
export function setLogLevel(level: LogLevel): void {
  currentLevel = level;
}

/**
 * Get the current log level.
 */
export function getLogLevel(): LogLevel {
  return currentLevel;
}

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

export const logger = {
  debug(message: string, data?: Record<string, unknown>): void {
    if (shouldLog('debug')) {
      console.error(chalk.gray(`[debug] ${message}`), data ?? '');
    }
  },

  info(message: string): void {
    if (shouldLog('info')) {
      console.error(chalk.blue(`[info] ${message}`));
    }
  },

  warn(message: string): void {
    if (shouldLog('warn')) {
      console.error(chalk.yellow(`[warn] ${message}`));
    }
  },

  error(message: string, data?: Record<string, unknown>): void {
    if (shouldLog('error')) {
      console.error(chalk.red(`[error] ${message}`), data ?? '');
    }
  },
};
