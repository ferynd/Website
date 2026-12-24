/**
 * #63 Gemini research bundle CLI. Review-only: it reads the manifest, the
 * reviewed match table, and the two pinned FDC bulk files, and writes a bundle
 * plus the filled-in prompt to --out. It never edits the match table, the
 * catalog, or any capability flag.
 *
 *   npx --yes tsx scripts/nutrition/geminiBundleCli.ts build --out <dir> [--count 200]
 *       [--data-dir <dir>] [--foundation-file <file>] [--sr-legacy-file <file>]
 *       [--prior-bundle <bundle.json> ...] [--chunked]
 *
 * Dataset files: the pins (release, file name, sha256) come from
 * RESEARCH_CONFIG. Each file is --<dataset>-file, else <data-dir>/<pin fileName>,
 * where --data-dir falls back to the FDC_DATA_DIR environment variable. The
 * files stay operator-local and are checksum-verified against their pins.
 */
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readManifest } from './manifestReader';
import { readMatchTable } from './matchTable';
import { assertLocalPath } from './fileResearchStore';
import { RESEARCH_CONFIG } from './researchConfig';
import { buildGeminiBundle, chunkFileName, chunkGeminiBundle, renderPrompt, DEFAULT_COUNT, type BundleDataset, type BundleDatasetId, type GeminiBundle, type PriorBundleRef } from './geminiBundle';

export const PROMPT_TEMPLATE = 'docs/nutrition/gemini-research-prompt.md';
const COMMANDS: readonly string[] = ['build'];

export async function geminiBundleCli(args: string[], { output = (v: unknown) => process.stdout.write(typeof v === 'string' ? v + '\n' : JSON.stringify(v, null, 2) + '\n'), env = process.env, now }: {
    output?: (v: unknown) => void;
    env?: Record<string, string | undefined>;
    now?: Date;
} = {}) {
    const argv = args[0] === '--' ? args.slice(1) : args;
    const command = argv[0];
    if (!COMMANDS.includes(command))
        throw new Error('Expected build');
    const flags: Record<string, string | boolean> = {};
    const booleanFlags = ['chunked'];
    const valueFlags = ['out', 'count', 'data-dir', 'foundation-file', 'sr-legacy-file', 'prior-bundle'];
    const priorBundleFiles: string[] = [];
    for (let i = 1; i < argv.length; i++) {
        const flag = argv[i].replace(/^--/, '');
        if (!argv[i].startsWith('--') || (!booleanFlags.includes(flag) && !valueFlags.includes(flag)))
            throw new Error('Unknown flag');
        if (booleanFlags.includes(flag)) {
            flags[flag] = true;
            continue;
        }
        if (!argv[i + 1] || argv[i + 1].startsWith('--'))
            throw new Error('Flag requires a value: ' + flag);
        const value = argv[++i];
        if (flag === 'prior-bundle')
            priorBundleFiles.push(value);
        else
            flags[flag] = value;
    }
    if (typeof flags.out !== 'string')
        throw new Error('--out required');
    const count = flags.count === undefined ? DEFAULT_COUNT : Number(flags.count);
    if (!Number.isSafeInteger(count) || count < 1)
        throw new Error('--count must be a positive integer');
    const dataDir = typeof flags['data-dir'] === 'string' ? flags['data-dir'] : env.FDC_DATA_DIR;
    const datasets: BundleDataset[] = RESEARCH_CONFIG.datasets.filter(pin => pin.id === 'foundation' || pin.id === 'sr-legacy').map(pin => {
        const named = flags[`${pin.id}-file`];
        const file = typeof named === 'string' ? named : (dataDir ? path.join(dataDir, pin.fileName) : undefined);
        if (!file)
            throw new Error(`No file for dataset ${pin.id}: pass --${pin.id}-file or --data-dir (or set FDC_DATA_DIR)`);
        return { pin: { ...pin, id: pin.id as BundleDatasetId }, file };
    });
    const out = await assertLocalPath(flags.out);
    const entries = await readManifest(), matchTable = await readMatchTable();
    const priorBundles: PriorBundleRef[] = [];
    for (const file of priorBundleFiles)
        priorBundles.push(JSON.parse(await readFile(file, 'utf8')) as PriorBundleRef);
    const { bundle, eligibleCount, candidateTotals, skippedRecords } = await buildGeminiBundle({ entries, matchTable, datasets, count, now, priorBundles });
    const prompt = renderPrompt(await readFile(PROMPT_TEMPLATE, 'utf8'), bundle);
    const files = await writeGeminiBundleFiles(out, bundle, prompt, { chunked: flags.chunked === true });
    const result = {
        bundleId: bundle.bundleId,
        inputDigest: bundle.inputDigest,
        targetCount: bundle.targets.length,
        candidateTotals,
        selection: { eligibleCount, ...bundle.selection },
        skippedRecords,
        files,
    };
    output(result);
    return result;
}

/** Writes the prompt plus either the canonical bundle or the 25-target chunk files and manifest. */
export async function writeGeminiBundleFiles(out: string, bundle: GeminiBundle, prompt: string, { chunked = false } = {}) {
    await mkdir(out, { recursive: true });
    const promptFile = path.join(out, 'gemini-prompt.md');
    await writeFile(promptFile, prompt, { mode: 0o600 });
    if (!chunked) {
        const bundleFile = path.join(out, `gemini-bundle-${bundle.bundleId}.json`);
        await writeFile(bundleFile, JSON.stringify(bundle, null, 2) + '\n', { mode: 0o600 });
        return { bundle: bundleFile, prompt: promptFile };
    }
    const { chunks, manifest } = chunkGeminiBundle(bundle);
    const written: string[] = [];
    for (const chunk of chunks) {
        const file = path.join(out, chunkFileName(bundle.bundleId, chunk.chunk.part, chunk.chunk.parts));
        await writeFile(file, JSON.stringify(chunk, null, 2) + '\n', { mode: 0o600 });
        written.push(file);
    }
    const manifestFile = path.join(out, `gemini-bundle-${bundle.bundleId}-manifest.json`);
    await writeFile(manifestFile, JSON.stringify(manifest, null, 2) + '\n', { mode: 0o600 });
    return { prompt: promptFile, chunks: written, manifest: manifestFile };
}

export function isGeminiBundleCliEntry(argv: readonly string[], scriptFilePath: string) {
    const launcher = argv[1];
    if (!launcher)
        return false;
    const real = (p: string) => { try { return realpathSync(p); } catch { return path.resolve(p); } };
    return real(launcher) === real(scriptFilePath);
}
if (isGeminiBundleCliEntry(process.argv, fileURLToPath(import.meta.url))) {
    geminiBundleCli(process.argv.slice(2)).catch(error => { process.stderr.write(String(error.message) + '\n'); process.exitCode = 1; });
}
