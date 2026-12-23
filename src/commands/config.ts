/**
 * `reachcraft config` command.
 *
 * Manage CLI configuration settings.
 */

import { Command } from 'commander';

export function registerConfigCommand(program: Command): void {
  const config = program
    .command('config')
    .description('Manage CLI configuration');

  config
    .command('list')
    .description('List all configuration values')
    .action(async () => {
      console.log('⚙️  Configuration');
      console.log('  ⚠ Configuration management is not yet implemented. Coming in Phase 2.');
    });

  config
    .command('get <key>')
    .description('Get a configuration value')
    .action(async (key: string) => {
      console.log(`⚙️  Config: ${key}`);
      console.log('  ⚠ Configuration management is not yet implemented. Coming in Phase 2.');
    });

  config
    .command('set <key> <value>')
    .description('Set a configuration value')
    .action(async (key: string, value: string) => {
      console.log(`⚙️  Set ${key} = ${value}`);
      console.log('  ⚠ Configuration management is not yet implemented. Coming in Phase 2.');
    });

  config
    .command('reset')
    .description('Reset configuration to defaults')
    .option('--yes', 'Skip confirmation prompt')
    .action(async () => {
      console.log('⚙️  Reset configuration');
      console.log('  ⚠ Configuration management is not yet implemented. Coming in Phase 2.');
    });
}
