import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import { coverageTargets } from '../../../scripts/ci/lib/coverage-contract.mjs';

const contract = JSON.parse(readFileSync(new URL('../../../.github/ci/contract.json', import.meta.url), 'utf8'));

function localPath(repoPath) {
  if (repoPath.startsWith('public/tools/CalorieTracker/')) return repoPath.slice('public/tools/CalorieTracker/'.length);
  if (repoPath.startsWith('public/')) return `../../${repoPath.slice('public/'.length)}`;
  return repoPath;
}

// Vitest matches coverage.include against absolute filenames, so shared
// modules outside this package need a glob. Threshold keys use the path
// relative to this package root.
function includePattern(repoPath) {
  const local = localPath(repoPath);
  return local.startsWith('../') ? `**/${repoPath.slice('public/'.length)}` : local;
}

const targets = coverageTargets(contract, 'unit-calorie-tracker');

export default defineConfig({
  test: {
    coverage: {
      provider: contract.coverage?.provider ?? 'v8',
      reporter: ['text'],
      allowExternal: true,
      include: targets.map((target) => includePattern(target.path)),
      thresholds: Object.fromEntries(targets.map((target) => [
        localPath(target.path),
        {
          statements: target.statements,
          branches: target.branches,
          functions: target.functions,
          lines: target.lines,
          perFile: true,
        },
      ])),
    },
  },
});
