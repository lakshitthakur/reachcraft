/**
 * CLI Program Setup
 *
 * Creates and configures the Commander program with all commands.
 */

import { Command } from 'commander';
import { registerInitCommand } from '../commands/init.js';
import { registerContactsCommand } from '../commands/contacts.js';
import { registerDoctorCommand } from '../commands/doctor.js';
import { registerConfigCommand } from '../commands/config.js';

const VERSION = '0.1.0';

/**
 * Create the CLI program with all registered commands.
 */
export function createProgram(): Command {
  const program = new Command();

  program
    .name('reachcraft')
    .version(VERSION, '-v, --version')
    .description(
      'Contact intelligence and invitation management from the command line.\n\n' +
        'ReachCraft helps you manage authorised contacts, build personalised\n' +
        'invitations, track RSVPs, and communicate through approved channels.'
    )
    .showHelpAfterError('(run with --help for usage information)')
    .showSuggestionAfterError(true);

  // Register all commands
  registerInitCommand(program);
  registerContactsCommand(program);
  registerDoctorCommand(program);
  registerConfigCommand(program);

  // TODO: Phase 3+ commands
  // registerAudiencesCommand(program);
  // registerInvitationsCommand(program);
  // registerEventsCommand(program);
  // registerRsvpCommand(program);
  // registerConsentCommand(program);
  // registerChannelsCommand(program);
  // registerExportCommand(program);
  // registerImportCommand(program);

  return program;
}
