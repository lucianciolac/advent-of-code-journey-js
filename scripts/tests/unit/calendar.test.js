import { describe, expect, it } from 'vitest';
import { resolvePuzzle } from '../../lib/calendar.js';

const afterEvent = Date.parse('2026-12-28T12:00:00Z');

describe('resolvePuzzle', () => {
  it.each([
    ['2026-12-05T04:59:59Z', 4],
    ['2026-12-05T05:00:00Z', 5],
  ])("defaults to today's puzzle (%s)", (now, day) => {
    expect(resolvePuzzle(undefined, undefined, Date.parse(now))).toEqual({ year: 2026, day });
  });

  it.each(['2026-12-01T04:59:59Z', '2026-12-13T05:00:00Z', '2027-06-01T12:00:00Z'])(
    'requires a day outside the event (%s)',
    (now) => {
      expect(() => resolvePuzzle(undefined, undefined, Date.parse(now))).toThrow('Pass a day');
    }
  );

  it.each([
    ['2026-11-30T12:00:00Z', 2025],
    ['2026-12-31T12:00:00Z', 2026],
    ['2027-06-01T12:00:00Z', 2026],
  ])('defaults to the latest event (%s)', (now, year) => {
    expect(resolvePuzzle('01', undefined, Date.parse(now))).toEqual({ year, day: 1 });
  });

  it('allows 25 days until 2024 and 12 days since', () => {
    expect(resolvePuzzle('25', '2024', afterEvent)).toEqual({ year: 2024, day: 25 });
    expect(resolvePuzzle('12', '2025', afterEvent)).toEqual({ year: 2025, day: 12 });
    expect(() => resolvePuzzle('13', '2025', afterEvent)).toThrow('from 1 to 12');
  });

  it.each([['0'], ['abc'], ['1.5'], ['1', '2014'], ['1', '2027']])(
    'rejects day %s, year %s',
    (day, year) => {
      expect(() => resolvePuzzle(day, year, afterEvent)).toThrow('must be a number from');
    }
  );
});
