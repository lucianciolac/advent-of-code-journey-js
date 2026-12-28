import * as ui from './ui.js';

export class CliError extends Error {}

export async function runCommand(usage, command) {
  const args = process.argv.slice(2);

  if (args.includes('--help')) {
    console.log(usage);
    return;
  }

  try {
    await command(...args);
  } catch (error) {
    ui.error(error instanceof CliError ? error.message : error.stack);
    process.exitCode = 2;
  }
}
