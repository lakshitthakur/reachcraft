/**
 * `reachcraft doctor` command.
 *
 * Runs diagnostic checks on the workspace and environment.
 */

import { Command } from 'commander';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { success, error, warn, info } from '../cli/output.js';

export function registerDoctorCommand(program: Command): void {
  program
    .command('doctor')
    .description('Diagnose setup and configuration issues')
    .action(async () => {
      await handleDoctor();
    });
}

async function handleDoctor(): Promise<void> {
  console.log('🩺 ReachCraft Doctor\n');

  let issues = 0;

  // Check Node.js version
  const nodeVersion = process.version;
  const major = parseInt(nodeVersion.slice(1).split('.')[0]!, 10);
  if (major >= 18) {
    success(`Node.js ${nodeVersion} (≥ 18 required)`);
  } else {
    error(`Node.js ${nodeVersion} — version 18 or later required`);
    issues++;
  }

  // Check workspace
  const cwd = process.cwd();
  const workspaceDir = join(cwd, '.reachcraft');
  if (existsSync(workspaceDir)) {
    success('Workspace initialised at .reachcraft/');
  } else {
    warn('No workspace found. Run `reachcraft init` to create one.');
    issues++;
  }

  // Check config file
  const configPath = join(workspaceDir, 'config.json');
  if (existsSync(configPath)) {
    success('Configuration file exists');
  } else if (existsSync(workspaceDir)) {
    warn('Configuration file missing. Run `reachcraft init` to re-initialise.');
    issues++;
  }

  // Check .env file
  const envPath = join(workspaceDir, '.env');
  if (existsSync(envPath)) {
    success('Environment file exists');

    // Check permissions on Unix
    try {
      const { statSync } = await import('node:fs');
      const stats = statSync(envPath);
      const mode = stats.mode & 0o777;
      if (mode <= 0o600) {
        success(`Environment file permissions: ${mode.toString(8)} (secure)`);
      } else {
        warn(
          `Environment file permissions: ${mode.toString(8)} — should be 600 or less. ` +
            'Run: chmod 600 .reachcraft/.env'
        );
        issues++;
      }
    } catch {
      // Permission check not available on all platforms
    }
  } else if (existsSync(workspaceDir)) {
    info('No .env file found (optional — needed for messaging channels)');
  }

  // Check database
  const dbPath = join(workspaceDir, 'data', 'reachcraft.db');
  if (existsSync(dbPath)) {
    success('Database exists');
  } else if (existsSync(workspaceDir)) {
    info('No database found. It will be created when you first use ReachCraft.');
  }

  // Summary
  console.log('');
  if (issues === 0) {
    success('All checks passed. ReachCraft is ready to use.');
  } else {
    warn(`${issues} issue${issues === 1 ? '' : 's'} found. See above for details.`);
  }
}
