import { describe, expect, it } from 'vitest';
import { useTempProject } from '../helpers/temp-project.js';

describe('scripts/run-all.js (e2e)', () => {
  const project = useTempProject();

  it('runs all discovered years/days in order', () => {
    project.write('2025/day_10/part1.js', "console.log('Answer: fourth');");
    project.write('2025/day_02/part2.js', "console.log('Answer: third');");
    project.write('2025/day_02/part1.js', "console.log('Answer: second');");
    project.write('2024/day_25/part1.js', "console.log('Answer: first');");

    const { code, stdout } = project.run('run-all.js');

    expect(code).toBe(0);
    expect(stdout.match(/2024|2025|first|second|third|fourth/g)).toEqual([
      '2024',
      'first',
      '2025',
      'second',
      'third',
      'fourth',
    ]);
  });

  it('runs a single year', () => {
    project.write('2024/day_01/part1.js', "console.log('2024 OK');");
    project.write('2025/day_01/part1.js', "console.log('2025 OK');");

    const { code, stdout } = project.run('run-all.js', ['2024']);

    expect(code).toBe(0);
    expect(stdout).toContain('2024 OK');
    expect(stdout).not.toContain('2025 OK');
  });

  it('shows the last answer and time of a solution', () => {
    project.write(
      '2025/day_01/part1.js',
      `console.log('Time: debug');
       console.log('Answer: 11 so far');
       console.log('Answer:', 1165);
       console.log('Time:', '1.23', 'ms');
       console.log('done');`
    );

    const { stdout } = project.run('run-all.js');

    expect(stdout).toMatch(/^ 01 +1 +1\.23 ms +1165$/m);
    expect(stdout).not.toMatch(/debug|so far|done/);
  });

  it('keeps the lines of a multi-line answer aligned', () => {
    project.write(
      '2025/day_01/part1.js',
      `console.log('Answer:', ' ##\\n#  #\\n####');
       console.log('Time:', '1.23', 'ms');`
    );

    const { stdout } = project.run('run-all.js');

    expect(stdout.split('\n')).toEqual(
      expect.arrayContaining([
        ' 01     1       1.23 ms   ##',
        '                         #  #',
        '                         ####',
      ])
    );
  });

  it('stops with error code when a part fails', () => {
    project.write('2025/day_01/part1.js', "console.log('debug'); throw new Error('boom');");
    project.write('2025/day_01/part2.js', "console.log('not reached');");

    const { code, stdout, stderr } = project.run('run-all.js');

    expect(code).toBe(2);
    expect(stdout).not.toContain('not reached');
    expect(stderr).toContain('2025/day_01/part1.js failed\nExit code: 1\ndebug\n');
    expect(stderr).toContain('Error: boom');
  });

  it('exits with error code when there are no solutions', () => {
    const { code, stderr } = project.run('run-all.js');

    expect(code).toBe(2);
    expect(stderr).toContain('No solutions match');
  });
});
