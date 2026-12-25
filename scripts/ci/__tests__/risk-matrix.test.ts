import { describe, expect, it } from 'vitest';
import contract from '../../../.github/ci/contract.json';
import { coverageContractErrors, matrixDriftErrors, riskMatrixMarkdown, riskObligationErrors } from '../lib/risk-matrix.mjs';
import { vitestCoverage, vitestMajor } from '../lib/coverage-contract.mjs';

describe('risk-to-suite matrix', () => {
  it('renders stages, risks, and coverage from the contract', () => {
    const markdown = riskMatrixMarkdown(contract);
    expect(markdown).toContain('Generated from `.github/ci/contract.json`');
    expect(markdown).toContain('| `unit-core` |');
    expect(markdown).toContain('| `trip-cost` |');
    expect(markdown).toContain('app/lib/verifyFirebaseAuth.ts');
    expect(markdown).toContain('Vitest major: **4**');
  });

  it('rejects a stale generated matrix and incomplete coverage or risk entries', () => {
    expect(matrixDriftErrors('old', 'new')).toEqual(['risk-matrix: docs/risk-to-suite-matrix.md is stale']);
    expect(matrixDriftErrors('same', 'same')).toEqual([]);
    expect(coverageContractErrors({ ...contract, coverage: { provider: 'v8', targets: [] } }, { 'package.json': '4.1.6' }).join()).toContain('coverage:');
    expect(coverageContractErrors(contract, { 'package.json': '2.1.9' })).toContain('vitest-major: package.json declares 2.1.9, expected major 4');
    expect(riskObligationErrors(contract, [{ id: 'new-tool' }])).toEqual(['risks: live product new-tool has no registered test obligation']);
  });

  it('builds Vitest coverage config from contract targets', () => {
    const coverage = vitestCoverage(contract, 'unit-core');
    expect(coverage.include).toContain('app/lib/verifyFirebaseAuth.ts');
    expect(coverage.thresholds['app/tools/trip-cost/utils/ledger.ts'].lines).toBe(95);
    expect(vitestMajor('^4.1.6')).toBe(4);
    expect(vitestMajor('4.1.6')).toBe(4);
  });

  it('keeps CalorieTracker coverage pointed at shared nutrition modules', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync('public/tools/CalorieTracker/vitest.config.js', 'utf8');
    expect(source).toContain('allowExternal: true');
    expect(source).toContain('**/${repoPath.slice(\'public/\'.length)}');
    expect(source).toContain('../../${repoPath.slice(\'public/\'.length)}');
    expect(contract.coverage.targets.some((target) => target.path === 'public/shared/nutrition/calculate.js')).toBe(true);
    expect(contract.coverage.targets.some((target) => target.path === 'public/shared/nutrition/fit.js')).toBe(true);
  });
});
