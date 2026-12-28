import { describe, expect, it } from 'vitest';
import { useTempProject } from '../helpers/temp-project.js';

describe('scripts/run-day.js (e2e)', () => {
  const project = useTempProject();

  it.each([[[]], [['--help']]])('prints usage and exits 0 for %j', (args) => {
    const { code, stdout } = project.run('run-day.js', args);

    expect(code).toBe(0);
    expect(stdout).toContain('Usage: npm run run:day -- <day> [year] [part]');
  });

  it('runs part1 and part2 for a given day/year', () => {
    project.write('2025/day_01/part1.js', "console.log('PART1 OK');");
    project.write('2025/day_01/part2.js', "console.log('PART2 OK');");

    const { code, stdout } = project.run('run-day.js', ['1', '2025']);

    expect(code).toBe(0);
    expect(stdout).toMatch(/day_01\/part1\.js\nPART1 OK\n[^]*day_01\/part2\.js\nPART2 OK\n/);
  });

  it('defaults to latest discovered year when year is omitted', () => {
    project.write('2024/day_01/part1.js', "console.log('2024 OK');");
    project.write('2025/day_01/part1.js', "console.log('2025 OK');");

    const { code, stdout } = project.run('run-day.js', ['1']);

    expect(code).toBe(0);
    expect(stdout).toContain('2025 OK');
    expect(stdout).not.toContain('2024 OK');
  });

  it('runs only the selected part when part is provided', () => {
    project.write('2025/day_01/part1.js', "console.log('PART1 ONLY');");
    project.write('2025/day_01/part2.js', "console.log('PART2 ONLY');");

    const { code, stdout } = project.run('run-day.js', ['1', '2025', '2']);

    expect(code).toBe(0);
    expect(stdout).toContain('PART2 ONLY');
    expect(stdout).not.toContain('PART1 ONLY');
  });

  it('stops with error code when a part fails', () => {
    project.write('2025/day_01/part1.js', 'process.exit(1);');
    project.write('2025/day_01/part2.js', "console.log('not reached');");

    const { code, stdout, stderr } = project.run('run-day.js', ['1', '2025']);

    expect(code).toBe(2);
    expect(stdout).not.toContain('not reached');
    expect(stderr).toContain('2025/day_01/part1.js failed\nExit code: 1');
  });

  it.each([
    [['30'], '2025/day_30'],
    [['1', 'abc'], 'abc/day_01'],
    [['1', '2025', '2'], '2025/day_01/part2.js'],
  ])('exits with error code when nothing matches %j', (args, pattern) => {
    project.write('2025/day_01/part1.js', '');

    const { code, stderr } = project.run('run-day.js', args);

    expect(code).toBe(2);
    expect(stderr).toContain(`No solutions match ${pattern}`);
  });
});
