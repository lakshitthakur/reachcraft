/**
 * `reachcraft init` command.
 *
 * Initialises a new ReachCraft workspace in the current directory.
 */

import { Command } from 'commander';
import { existsSync, mkdirSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { success, warn } from '../cli/output.js';

interface InitOptions {
  name?: string;
  defaults?: boolean;
}

/**
 * Register the init command on the program.
 */
export function registerInitCommand(program: Command): void {
  program
    .command('init')
    .description('Initialise a new ReachCraft workspace in the current directory')
    .option('-n, --name <name>', 'Workspace name')
    .option('--defaults', 'Use default settings without prompting')
    .action(async (options: InitOptions) => {
      await handleInit(options);
    });
}

async function handleInit(options: InitOptions): Promise<void> {
  const cwd = process.cwd();
  const workspaceDir = join(cwd, '.reachcraft');
  const dataDir = join(workspaceDir, 'data');
  const configPath = join(workspaceDir, 'config.json');
  const envPath = join(workspaceDir, '.env');

  // Check if workspace already exists
  if (existsSync(workspaceDir)) {
    warn('Workspace already initialised at .reachcraft/');
    warn('To re-initialise, delete the .reachcraft/ directory first.');
    return;
  }

  // Create directory structure
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });

  const workspaceName = options.name ?? basename(cwd);

  // Create configuration
  const config = {
    version: 1,
    name: workspaceName,
    createdAt: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    defaultChannel: null,
    outputFormat: 'table',
    logLevel: 'info',
  };

  writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf-8');

  // Create .env template
  const envTemplate = [
    '# ReachCraft API Credentials',
    '# Uncomment and fill in the channels you want to use.',
    '# See: reachcraft channels setup <channel>',
    '',
    '# Email (SMTP)',
    '# REACHCRAFT_EMAIL_HOST=smtp.example.com',
    '# REACHCRAFT_EMAIL_PORT=587',
    '# REACHCRAFT_EMAIL_USER=',
    '# REACHCRAFT_EMAIL_PASSWORD=',
    '',
    '# SMS (Twilio)',
    '# REACHCRAFT_TWILIO_ACCOUNT_SID=',
    '# REACHCRAFT_TWILIO_AUTH_TOKEN=',
    '# REACHCRAFT_TWILIO_PHONE_NUMBER=',
    '',
    '# WhatsApp (via Twilio)',
    '# REACHCRAFT_WHATSAPP_NUMBER=',
    '',
    '# Telegram',
    '# REACHCRAFT_TELEGRAM_BOT_TOKEN=',
    '',
  ].join('\n');

  writeFileSync(envPath, envTemplate, 'utf-8');
  chmodSync(envPath, 0o600);

  // Create .gitignore inside workspace
  const gitignorePath = join(workspaceDir, '.gitignore');
  writeFileSync(
    gitignorePath,
    ['# ReachCraft workspace files', '.env', 'data/', ''].join('\n'),
    'utf-8'
  );

  // TODO: Phase 2 — Initialise SQLite database here
  // For now, we just create the directory structure

  success(`Workspace initialised at .reachcraft/`);
  success(`Workspace name: ${workspaceName}`);
  success(`Timezone: ${config.timezone}`);
  console.log('');
  console.log('Next steps:');
  console.log('  reachcraft contacts import <file>   Import contacts');
  console.log('  reachcraft contacts list            View your contacts');
  console.log('  reachcraft doctor                   Check your setup');
  console.log('');
}

function basename(path: string): string {
  const parts = path.split('/');
  return parts[parts.length - 1] ?? 'reachcraft-workspace';
}
