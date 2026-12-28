import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach } from 'vitest';

const mockFetch = pathToFileURL('scripts/tests/helpers/mock-fetch.js').href;

export function useTempProject() {
  let root;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'aoc-e2e-'));
  });
  afterEach(() => rmSync(root, { recursive: true }));

  return {
    exists: (file) => existsSync(path.join(root, file)),
    read: (file) => readFileSync(path.join(root, file), 'utf8'),

    write(file, content) {
      mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
      writeFileSync(path.join(root, file), content);
    },

    run(script, args = [], env = {}) {
      const { status, stdout, stderr } = spawnSync(
        process.execPath,
        ['--import', mockFetch, path.resolve('scripts', script), ...args],
        { cwd: root, encoding: 'utf8', env }
      );
      return { code: status, stdout, stderr };
    },
  };
}
