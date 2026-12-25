export function coverageTargets(contract, suite) {
  return (contract.coverage?.targets ?? []).filter((target) => target.suite === suite);
}

export function vitestCoverage(contract, suite, { rootPrefix = '' } = {}) {
  const targets = coverageTargets(contract, suite);
  const include = targets.map((target) => `${rootPrefix}${target.path}`);
  const thresholds = Object.fromEntries(targets.map((target) => [
    `${rootPrefix}${target.path}`,
    {
      statements: target.statements,
      branches: target.branches,
      functions: target.functions,
      lines: target.lines,
      perFile: true,
    },
  ]));
  return {
    provider: contract.coverage?.provider ?? 'v8',
    reporter: ['text'],
    include,
    allowExternal: Boolean(rootPrefix),
    thresholds,
  };
}

export function vitestMajor(range) {
  const match = String(range ?? '').match(/(\d+)/);
  return match ? Number(match[1]) : NaN;
}
