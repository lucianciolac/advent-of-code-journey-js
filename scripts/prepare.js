#!/usr/bin/env node

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { styleText } from 'node:util';

import { resolvePuzzle } from './lib/calendar.js';
import { CliError, runCommand } from './lib/cli.js';
import { downloadInput } from './lib/input.js';
import { dayFolder } from './lib/solutions.js';
import { renderSolutionTemplate } from './lib/template.js';
import * as ui from './lib/ui.js';

const usage = `
Usage: npm run aoc:prepare -- [day] [year]

  day   1 or 01, defaults to today's puzzle
  year  defaults to the latest event
`;

await runCommand(usage, async (dayArg, yearArg) => {
  const { year, day } = resolvePuzzle(dayArg, yearArg);
  const url = `https://adventofcode.com/${year}/day/${day}`;

  const { AOC_SESSION, AOC_USER_AGENT } = process.env;
  if (!AOC_SESSION || !AOC_USER_AGENT) {
    throw new CliError('AOC_SESSION and AOC_USER_AGENT must be set in .env, see .env.example.');
  }

  const input = await ui.withSpinner('Downloading the puzzle input', () =>
    downloadInput(`${url}/input`, AOC_SESSION, AOC_USER_AGENT)
  );

  const folder = dayFolder(year, day);
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/input.txt`, input);

  ui.title(`Advent of Code ${year}, day ${day}`);
  ui.success(`${folder}/input.txt (downloaded)`);

  for (const part of [1, 2]) {
    const file = `${folder}/part${part}.js`;
    const exists = existsSync(file);
    if (!exists) writeFileSync(file, renderSolutionTemplate({ year, day, part }));
    ui.success(`${file} (${exists ? 'already exists' : 'created'})`);
  }

  console.log(`\nPuzzle  ${styleText('cyan', url)}`);
  console.log(`Run     ${styleText('cyan', `npm run run:day -- ${day} ${year}`)}`);
});
