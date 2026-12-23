/**
 * Output formatting utilities.
 *
 * Provides consistent table, JSON, and CSV output for CLI commands.
 */

import chalk from 'chalk';

export type OutputFormat = 'table' | 'json' | 'csv';

/**
 * Format data as a table for terminal display.
 */
export function formatTable(
  headers: string[],
  rows: string[][],
  options?: { maxColumnWidth?: number }
): string {
  const maxColWidth = options?.maxColumnWidth ?? 40;

  // Calculate column widths
  const colWidths = headers.map((header, i) => {
    const maxDataWidth = rows.reduce((max, row) => {
      const cellWidth = (row[i] ?? '').length;
      return Math.max(max, Math.min(cellWidth, maxColWidth));
    }, 0);
    return Math.max(header.length, maxDataWidth);
  });

  const lines: string[] = [];

  // Header
  const headerLine = headers
    .map((h, i) => chalk.bold(h.padEnd(colWidths[i]!)))
    .join(' │ ');
  lines.push(`┌${colWidths.map((w) => '─'.repeat(w + 2)).join('┬')}┐`);
  lines.push(`│ ${headerLine} │`);
  lines.push(`├${colWidths.map((w) => '─'.repeat(w + 2)).join('┼')}┤`);

  // Rows
  for (const row of rows) {
    const rowLine = row
      .map((cell, i) => {
        const truncated =
          cell.length > maxColWidth ? cell.slice(0, maxColWidth - 1) + '…' : cell;
        return truncated.padEnd(colWidths[i]!);
      })
      .join(' │ ');
    lines.push(`│ ${rowLine} │`);
  }

  lines.push(`└${colWidths.map((w) => '─'.repeat(w + 2)).join('┴')}┘`);

  return lines.join('\n');
}

/**
 * Format data as JSON.
 */
export function formatJson(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

/**
 * Format data as CSV.
 */
export function formatCsv(headers: string[], rows: string[][]): string {
  const escape = (cell: string): string => {
    if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
      return `"${cell.replace(/"/g, '""')}"`;
    }
    return cell;
  };

  const lines: string[] = [];
  lines.push(headers.map(escape).join(','));
  for (const row of rows) {
    lines.push(row.map(escape).join(','));
  }

  return lines.join('\n');
}

/**
 * Print a success message.
 */
export function success(message: string): void {
  console.log(chalk.green('✓') + ' ' + message);
}

/**
 * Print an error message.
 */
export function error(message: string): void {
  console.error(chalk.red('✗') + ' ' + message);
}

/**
 * Print a warning message.
 */
export function warn(message: string): void {
  console.log(chalk.yellow('⚠') + ' ' + message);
}

/**
 * Print an info message.
 */
export function info(message: string): void {
  console.log(chalk.blue('ℹ') + ' ' + message);
}
