import { globSync } from 'node:fs';

import { CliError } from './cli.js';

export const dayFolder = (year, day) => `${year}/day_${String(day).padStart(2, '0')}`;

export function findSolutions({ year = '20??', day = '??', part = '{1,2}' } = {}) {
  const pattern = `${dayFolder(year, day)}/part${part}.js`;
  const files = globSync(pattern);
  if (files.length === 0) {
    throw new CliError(`No solutions match ${pattern}\nCreate them with npm run aoc:prepare.`);
  }
  return files.map((file) => file.replaceAll('\\', '/')).sort();
}
