import { describe, expect, it } from 'vitest';
import { useTempProject } from '../helpers/temp-project.js';

const credentials = { AOC_SESSION: 'test-session', AOC_USER_AGENT: 'test-agent' };

describe('scripts/prepare.js (e2e)', () => {
  const project = useTempProject();

  it('bootstraps a day folder and writes input + templates', () => {
    const { code, stdout } = project.run('prepare.js', ['1', '2025'], credentials);

    expect(code).toBe(0);
    expect(project.read('2025/day_01/input.txt')).toBe(
      'https://adventofcode.com/2025/day/1/input\nsession=test-session\ntest-agent\n'
    );
    for (const part of [1, 2]) {
      const solution = project.read(`2025/day_01/part${part}.js`);
      expect(solution).toContain('https://adventofcode.com/2025/day/1');
      expect(solution).toContain(`Part ${part}`);
    }
    expect(stdout).toContain('2025/day_01/input.txt (downloaded)');
  });

  it('overwrites the input but keeps existing solutions', () => {
    project.write('2025/day_01/input.txt', 'old input');
    project.write('2025/day_01/part1.js', '// my solution');

    const { code } = project.run('prepare.js', ['01', '2025'], credentials);

    expect(code).toBe(0);
    expect(project.read('2025/day_01/input.txt')).not.toContain('old input');
    expect(project.read('2025/day_01/part1.js')).toBe('// my solution');
  });

  it.each(['AOC_SESSION', 'AOC_USER_AGENT'])('exits with error code without %s', (name) => {
    const { code, stderr } = project.run('prepare.js', ['1', '2025'], {
      ...credentials,
      [name]: undefined,
    });

    expect(code).toBe(2);
    expect(stderr).toContain('AOC_SESSION and AOC_USER_AGENT must be set');
  });

  it.each([
    ['400', 'HTTP 400\nCheck AOC_SESSION'],
    ['404', 'HTTP 404\nThis puzzle does not exist or is not unlocked yet'],
    ['500', 'HTTP 500\nCheck AOC_SESSION'],
    ['503', 'HTTP 503\nTry again later'],
    ['offline', 'ENOTFOUND'],
    ['interrupted', 'UND_ERR_SOCKET'],
  ])('writes nothing when the download fails (%s)', (status, message) => {
    const { code, stderr } = project.run('prepare.js', ['1', '2025'], {
      ...credentials,
      MOCK_STATUS: status,
    });

    expect(code).toBe(2);
    expect(stderr).toContain(`Could not download the input: ${message}`);
    expect(project.exists('2025')).toBe(false);
  });
});
