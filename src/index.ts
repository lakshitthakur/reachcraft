/**
 * ReachCraft — Contact intelligence and invitation management CLI
 *
 * Entry point for the CLI application.
 */

import { createProgram } from './cli/program.js';

async function main(): Promise<void> {
  const program = createProgram();
  await program.parseAsync(process.argv);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\n✗ Unexpected error: ${message}\n`);
  process.exit(1);
});
