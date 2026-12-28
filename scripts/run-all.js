#!/usr/bin/env node

import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify, styleText } from 'node:util';

import { CliError, runCommand } from './lib/cli.js';
import { findSolutions } from './lib/solutions.js';
import * as ui from './lib/ui.js';

const execFileAsync = promisify(execFile);

const usage = `
Usage: npm run run:all -- [year]

  year  defaults to all years
`;

await runCommand(usage, async (yearArg) => {
  const startedAt = performance.now();
  const solutions = findSolutions({ year: yearArg });
  const solutionsByYear = Object.groupBy(solutions, (file) => file.split('/')[0]);

  for (const [year, files] of Object.entries(solutionsByYear)) {
    const header = formatRow('Day', 'Part', 'Time', 'Answer');
    ui.title(`Advent of Code ${year}`);
    console.log(styleText('dim', `${header}\n${'─'.repeat(header.length)}`));

    for (const [index, file] of files.entries()) {
      const label = `Running ${file} (${index + 1}/${files.length})`;
      const { answer, time } = await ui.withSpinner(label, () => runSolution(file));

      const [, day, part] = file.match(/\d+/g);
      const [firstLine, ...otherLines] = answer.split('\n');
      console.log(formatRow(day, part, time, styleText('bold', firstLine)));
      for (const line of otherLines) console.log(formatRow('', '', '', styleText('bold', line)));
    }
  }

  const seconds = (performance.now() - startedAt) / 1000;
  console.log();
  ui.success(`Done in ${seconds.toFixed(2)} s`);
});

function formatRow(day, part, time, answer) {
  return `${day.padStart(3)}  ${part.padStart(4)}  ${time.padStart(12)}  ${answer}`;
}

async function runSolution(file) {
  const { stdout } = await execFileAsync(process.execPath, [path.basename(file)], {
    cwd: path.dirname(file),
    maxBuffer: Infinity,
  }).catch((error) => {
    const exitCode = error.code ?? error.signal;
    throw new CliError(`${file} failed\nExit code: ${exitCode}\n${error.stdout}${error.stderr}`);
  });

  const lastAnswer = stdout.split(/^Answer: ?/m).at(-1);
  const [answer, time = ''] = lastAnswer.split(/^Time: ?(.*)/m);
  return { answer: answer.trimEnd(), time };
}
