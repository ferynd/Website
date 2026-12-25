import fs from 'node:fs';
import { riskMatrixMarkdown } from './lib/risk-matrix.mjs';

const contract = JSON.parse(fs.readFileSync('.github/ci/contract.json', 'utf8'));
const markdown = riskMatrixMarkdown(contract);
if (process.argv.includes('--check')) {
  const actual = fs.existsSync('docs/risk-to-suite-matrix.md') ? fs.readFileSync('docs/risk-to-suite-matrix.md', 'utf8') : '';
  if (actual !== markdown) {
    console.error('FAIL risk-matrix: docs/risk-to-suite-matrix.md is stale');
    process.exit(1);
  }
  console.log('MATRIX PASS');
} else {
  fs.writeFileSync('docs/risk-to-suite-matrix.md', markdown);
  console.log('MATRIX WROTE docs/risk-to-suite-matrix.md');
}
