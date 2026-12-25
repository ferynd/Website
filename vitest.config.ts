import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { vitestCoverage } from './scripts/ci/lib/coverage-contract.mjs';

const contract = JSON.parse(readFileSync(new URL('./.github/ci/contract.json', import.meta.url), 'utf8'));

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  test: {
    // Each suite has one owner: root unit-core, standalone CalorieTracker,
    // API contracts, or emulator-only rules (see .github/ci/contract.json).
    exclude: ['**/node_modules/**', 'tests/rules/**', 'tests/api/**', 'tests/browser/**', 'public/tools/CalorieTracker/**'],
    coverage: vitestCoverage(contract, 'unit-core'),
  },
});
