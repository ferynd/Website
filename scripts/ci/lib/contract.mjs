export const REQUIRED_STAGES = ['lint', 'unit-core', 'unit-calorie-tracker', 'rules-emulator', 'api-contract',
  'browser-public', 'browser-auth', 'concurrency', 'docs-manifest', 'build-cloudflare', 'deploy-smoke'];

// The workflows deliberately use plain YAML mappings and literal needs lists.
// Rejecting unsupported shapes keeps this dependency-free parser fail-closed.
export function workflowJobs(source) {
  const jobs = {};
  const section = source.match(/^jobs:\s*\n([\s\S]*)/m)?.[1] ?? '';
  const starts = [...section.matchAll(/^  ([\w-]+):\s*$/gm)];
  for (let i = 0; i < starts.length; i++) {
    const body = section.slice(starts[i].index + starts[i][0].length, starts[i + 1]?.index ?? section.length);
    const needs = body.match(/^    needs:\s*\[([^\]]*)\]/m)?.[1];
    jobs[starts[i][1]] = { body, needs: needs === undefined ? [] : needs.split(',').map((s) => s.trim()).filter(Boolean) };
  }
  return jobs;
}
export function stageErrors(contract, workflows, now = new Date()) {
  const errors = [];
  const stages = contract.stages ?? [];
  const ids = stages.map((stage) => stage.id);
  if (contract.version !== 1 || !contract.owner) errors.push('stages: missing version or owner');
  if (ids.length !== new Set(ids).size) errors.push('stages: duplicate stage');
  for (const id of REQUIRED_STAGES) if (!ids.includes(id)) errors.push(`stages: missing ${id}`);
  for (const stage of stages) {
    if (!REQUIRED_STAGES.includes(stage.id) || !/^@[\w-]+$/.test(stage.owner ?? '') ||
      !stage.priority || !stage.source || !Array.isArray(stage.tests) || !stage.workflow) errors.push(`stages: incomplete ${stage.id}`);
    const jobs = workflowJobs(workflows[stage.workflow] ?? '');
    if (stage.status === 'blocking' || stage.status === 'post-deploy') {
      if (!jobs[stage.id]) errors.push(`stages: missing job ${stage.id}`);
      if (stage.status === 'blocking' && stage.workflow !== '.github/workflows/ci.yml') errors.push(`stages: wrong workflow ${stage.id}`);
      if (stage.status === 'post-deploy' && stage.workflow !== '.github/workflows/deploy-smoke.yml') errors.push(`stages: wrong workflow ${stage.id}`);
    } else if (stage.status === 'pending') {
      if (!/^AR-\d+$/.test(stage.followUp ?? '') || !stage.reason ||
        !/^\d{4}-\d{2}-\d{2}$/.test(stage.reviewBy ?? '') || !(new Date(`${stage.reviewBy}T23:59:59Z`) > now)) errors.push(`stages: invalid pending ${stage.id}`);
      if (Object.values(workflows).some((workflow) => workflowJobs(workflow)[stage.id])) errors.push(`stages: pending job ${stage.id}`);
    } else errors.push(`stages: invalid status ${stage.id}`);
    if (stage.status !== 'blocking' && stage.tests?.length) errors.push(`stages: non-blocking stage owns tests ${stage.id}`);
  }
  const blocking = stages.filter((stage) => stage.status === 'blocking').map((stage) => stage.id).sort();
  const needs = workflowJobs(workflows['.github/workflows/ci.yml'] ?? '')['ci-gate']?.needs ?? [];
  if (JSON.stringify([...needs].sort()) !== JSON.stringify(blocking)) errors.push('stages: ci-gate needs must equal blocking stages');
  return errors;
}
// Shared by ownership and quarantine collection so every runnable naming
// convention (.test and .spec) is subject to the same contract.
export function isTestFile(file) {
  return /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(file);
}
export function ownershipErrors(files, stages) {
  return files.filter(isTestFile).flatMap((file) => {
    const matches = stages.filter((stage) => (stage.tests ?? []).some((pattern) => new RegExp(pattern).test(file)));
    if (/\.spec\.[cm]?[jt]sx?$/.test(file) && matches.length === 0) {
      return [`ownership: ${file} uses unsupported .spec naming (use .test.ts or register a stage)`];
    }
    if (matches.length !== 1) return [`ownership: ${file} has ${matches.length} owners`];
    // Only blocking stages have a CI job that runs their tests.
    return matches[0].status === 'blocking' ? [] : [`ownership: ${file} owned by non-blocking stage ${matches[0].id}`];
  });
}
export function calorieErrors(files, script) {
  const listed = new Set(script.split(/\s+/));
  return files.filter((file) => /^public\/tools\/CalorieTracker\/.*\.test\.js$/.test(file))
    .filter((file) => !listed.has(file.replace('public/tools/CalorieTracker/', '')))
    .map((file) => `calorie-list: ${file}`);
}
export function quarantineErrors(quarantine, sources, stages, now = new Date()) {
  const errors = [], warnings = [], used = new Set(), ids = new Set();
  if (quarantine.version !== 1 || quarantine.maxDays !== 30 || !Array.isArray(quarantine.entries)) return { errors: ['quarantine: invalid manifest'], warnings };
  for (const entry of quarantine.entries) {
    const added = Date.parse(`${entry.added}T00:00:00Z`), expires = Date.parse(`${entry.expires}T00:00:00Z`);
    if (!entry.id || ids.has(entry.id) || !stages.some((stage) => stage.id === entry.stage) ||
      !entry.test || !/^@[\w-]+$/.test(entry.owner ?? '') || !entry.reason ||
      !/^https:\/\/github\.com\/ferynd\/Website\/issues\/[1-9]\d*$/.test(entry.issue ?? '') ||
      !Number.isFinite(added) || !Number.isFinite(expires) || added > now.getTime() || expires <= now.getTime() ||
      expires <= added || expires - added > 30 * 86400000) errors.push(`quarantine: incomplete or expired ${entry.id ?? '(missing id)'}`);
    ids.add(entry.id);
  }
  for (const [file, source] of Object.entries(sources)) {
    const lines = source.split('\n');
    // Blank strings and comments so fixture text like "it.skip(...)" does not match.
    const scrubbed = source
      .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
      .replace(/(^|[^:])\/\/.*$/gm, (m) => m.replace(/[^\n]/g, ' '))
      .replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
    const flat = scrubbed.replace(/\n/g, ' ');
    const call = /\b(?:it|test|describe|suite)(?:\s*\.\s*\w+(?:\([^;]*?\))?)*\s*\.\s*(only|skip|skipIf|todo|fails)\b|\b(xit|xdescribe)\s*\(/g;
    for (const match of flat.matchAll(call)) {
      const abs = match.index ?? 0;
      const lineNo = scrubbed.slice(0, abs).split('\n').length;
      if (match[1] === 'only') { errors.push(`only: ${file}:${lineNo}`); continue; }
      const marker = lines[lineNo - 2]?.match(/^\s*\/\/ ci-quarantine: ([\w-]+)\s*$/)?.[1];
      const entry = quarantine.entries.find((item) => item.id === marker);
      const owners = stages.filter((stage) => (stage.tests ?? []).some((pattern) => new RegExp(pattern).test(file)));
      if (!entry || !entry.test.startsWith(`${file} > `) || !owners.some((stage) => stage.id === entry.stage)) errors.push(`quarantine-marker: ${file}:${lineNo}`);
      else { used.add(entry.id); warnings.push(`quarantine: ${entry.id} ${file}`); }
    }
  }
  for (const id of ids) if (!used.has(id)) errors.push(`quarantine-orphan: ${id}`);
  return { errors, warnings };
}
// Unquoted, quoted, computed and assigned spellings of a Vitest `retry` option.
const RETRY = /(?<![\w$])retry\s*:|(["'`])retry\1\s*\]?\s*:|\.\s*retry\s*=(?!=)|\[\s*(["'`])retry\2\s*\]\s*=(?!=)/;
export function retryErrors(configs, scripts) {
  return [...Object.entries(configs).filter(([, source]) => RETRY.test(source)).map(([file]) => `retry: ${file}`),
    ...Object.entries(scripts).filter(([, script]) => /--retry\b/.test(script)).map(([name]) => `retry: npm ${name}`)];
}
export function workflowErrors(workflows) {
  const errors = [];
  for (const [file, source] of Object.entries(workflows)) {
    const lines = source.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const match = lines[i].match(/^\s*-?\s*uses:\s*(.*)$/);
      if (!match) continue;
      if (!/^[\w.-]+\/[\w./-]+@[a-f0-9]{40}\s+# v\d[\w.+-]*\s*$/.test(match[1])) errors.push(`action-pin: ${file}:${i + 1}`);
      if (/actions\/upload-artifact@/i.test(match[1])) {
        const indent = lines[i].match(/^\s*/)[0].length;
        const step = [];
        for (let j = i + 1; j < lines.length; j++) {
          if (!lines[j].trim()) continue;
          const nextIndent = lines[j].match(/^\s*/)[0].length;
          if (nextIndent < indent || /^\s*-/.test(lines[j])) break;
          step.push(lines[j]);
        }
        const allowed = step.some((line) => /^\s+name:\s*redacted-playwright-traces(?:-[a-z]+)?\s*$/.test(line))
          && step.some((line) => /^\s+path:\s*test-results\s*$/.test(line));
        if (!allowed) errors.push(`artifacts: ${file}`);
      }
      if (/^actions\/checkout@/.test(match[1])) {
        const indent = lines[i].match(/^\s*/)[0].length;
        const step = [];
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].trim() && lines[j].match(/^\s*/)[0].length <= indent) break;
          step.push(lines[j]);
        }
        if (!step.some((line) => /^\s+persist-credentials:\s*false\s*$/.test(line))) errors.push(`checkout-credentials: ${file}:${i + 1}`);
      }
    }
    // Any `secrets` context access (secrets.X, secrets['X'], toJSON(secrets)) or
    // reusable-workflow `secrets:` passing makes ci.yml no longer secret-free.
    if (file === '.github/workflows/ci.yml' &&
      ([...source.matchAll(/\$\{\{([\s\S]*?)\}\}/g)].some((expr) => /\bsecrets\b/.test(expr[1])) || /\bsecrets\s*(?:\.|\[)|^\s*secrets:/m.test(source))) {
      errors.push(`secrets: ${file}`);
    }
    const permissions = source.match(/^permissions:\s*\n((?:[ \t]+[^\n]*\n|\n)*)/m)?.[1];
    // YAML values may be single- or double-quoted; GitHub grants the scope either way.
    if (!permissions || /:\s*["']?write\b|write-all/.test(permissions) || !/^  contents: (["']?)read\1\s*(?:#.*)?$/m.test(permissions)) errors.push(`permissions: ${file}`);
    // No job-level permission escalation either.
    if (/^\s+permissions:[^\n]*(?:write|\{)/m.test(source) || /^\s{6,}[\w-]+:\s*(["']?)write(?:-all)?\1\s*(?:#.*)?$/m.test(source)) errors.push(`permissions: ${file}`);
  }
  return errors;
}
