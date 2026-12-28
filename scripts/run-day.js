#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import path from 'node:path';

import { CliError, runCommand } from './lib/cli.js';
import { findSolutions } from './lib/solutions.js';
import * as ui from './lib/ui.js';

const usage = `
Usage: npm run run:day -- <day> [year] [part]

  day   1 or 01
  year  defaults to the latest year with solutions
  part  1 or 2, defaults to both
`;

await runCommand(usage, (day, year, part) => {
  if (!day) {
    console.log(usage);
    return;
  }

  year ??= findSolutions().at(-1).split('/')[0];

  for (const file of findSolutions({ day, year, part })) {
    ui.title(file);
    const { status, signal } = spawnSync(process.execPath, [path.basename(file)], {
      cwd: path.dirname(file),
      stdio: 'inherit',
    });
    if (status !== 0) throw new CliError(`${file} failed\nExit code: ${status ?? signal}`);
  }
});
