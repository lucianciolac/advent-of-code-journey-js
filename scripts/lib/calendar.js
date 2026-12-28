import { CliError } from './cli.js';

// Puzzles unlock at midnight EST (UTC-5).
const EST_OFFSET_MS = 5 * 60 * 60 * 1000;

export function resolvePuzzle(dayArg, yearArg, now = Date.now()) {
  const today = new Date(now - EST_OFFSET_MS);
  const isDecember = today.getUTCMonth() === 11;
  const latestYear = isDecember ? today.getUTCFullYear() : today.getUTCFullYear() - 1;

  const year = yearArg ? parseNumber('Year', yearArg, 2015, latestYear) : latestYear;
  const lastDay = year >= 2025 ? 12 : 25;

  if (dayArg) return { year, day: parseNumber('Day', dayArg, 1, lastDay) };

  const day = today.getUTCDate();
  if (isDecember && day <= lastDay) return { year, day };
  throw new CliError(`There is no puzzle today. Pass a day from 1 to ${lastDay}.`);
}

function parseNumber(name, value, min, max) {
  const number = Number(value);
  if (Number.isInteger(number) && number >= min && number <= max) return number;
  throw new CliError(`${name} must be a number from ${min} to ${max}, not "${value}".`);
}
