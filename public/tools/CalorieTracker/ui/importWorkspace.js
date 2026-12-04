import { createCuratedCatalogSource } from '../../../shared/nutrition/ingredientCatalog.js';
import { openProfileCache } from '../../../shared/nutrition/profileCache.js';
import { clearWorkspaceDraft, readWorkspaceDraft, writeWorkspaceDraft } from '../../../shared/nutrition/importWorkspaceDraft.js';
import { getIngredientStore } from '../services/ingredientStore.js';
import { getMealStore } from '../services/mealStore.js';
import { IMPORT_WORKSPACE_ENABLED } from '../../../shared/nutrition/capabilities.js';
import {
    applyResearchResponse, calculateWorkspace, cancelWorkspace, confirmWorkspace, createWorkspace, fitWorkspace, importWorkspaceInput, instructionsWorkspace,
    lookupWorkspace, matchWorkspace, packetCopy, packetWorkspace, reviewWorkspace, saveWorkspace, workspaceSavePorts, WORKSPACE_STAGES, WORKSPACE_UNCHANGED_NOTICE,
} from '../../../shared/nutrition/importWorkspace.js';
import { activateTab } from './dashboard.js';

const text = (node, value) => { if (node) node.textContent = value == null ? '' : String(value); };

// Display-only formatting: round to at most two decimals so raw float artifacts
// (3.5300000000000002) never reach the screen. Stored values are untouched.
const fmtValue = value => typeof value === 'number' ? String(Math.round(value * 100) / 100) : String(value);

// Plain-English labels for the review rows; the underlying codes stay in the data.
const ORIGIN_LABELS = { assistant: 'matched' };
const KIND_LABELS = { missing_fields: 'some fields missing' };

function show(workspace, onConfirmCandidate = null) {
    const stage = document.getElementById('import-stage');
    const output = document.getElementById('import-output');
    const caps = workspace?.capabilities;
    text(document.getElementById('import-capability'), caps
        ? `Import workspace on · fit ${caps.fit ? 'on' : 'off'} · save ${caps.save ? 'on' : 'off'} · photo/OCR off · offline match and copy`
        : 'Sign in to resume an import draft.');
    // The export control commits the meal when save is on; label it for what it does.
    text(document.getElementById('import-export'), caps?.save ? 'Save meal' : 'Copy export');
    text(stage, workspace ? `Stage: ${workspace.stage}${workspace.cancelled ? ' · cancelled' : ''}` : '');
    if (!output) return;
    output.replaceChildren();
    if (!workspace?.draft) return;
    for (const line of workspace.review?.rows || workspace.resolution?.items || workspace.origins || []) {
        const row = document.createElement('p');
        const name = line.name || line.lineId;
        const origin = ORIGIN_LABELS[line.origin] || line.origin || '';
        const rawKind = line.kind || line.sourceKind || '';
        const kind = KIND_LABELS[rawKind] || rawKind;
        row.textContent = [name, origin, kind, line.basis || ''].filter(Boolean).join(' · ');
        output.append(row);
    }
    if (workspace.calculation?.nutrients) {
        const known = Object.entries(workspace.calculation.nutrients).filter(([, item]) => item?.value != null);
        const unknown = Object.values(workspace.calculation.nutrients).filter(item => item?.value == null).length;
        const totals = document.createElement('p');
        totals.textContent = `Calculated: ${known.map(([key, item]) => `${key} ${fmtValue(item.value)} (${item.status || 'unknown'})`).join('; ')}${unknown ? `; ${unknown} unknown` : ''}`;
        output.append(totals);
    }
    for (const comparison of workspace.review?.comparisons || []) {
        for (const row of comparison.rows || []) {
            const fact = document.createElement('p');
            fact.textContent = `${comparison.factId} ${row.key}: known ${row.known ?? 'n/a'}, calculated ${row.calculated ?? 'n/a'}${row.note ? `, ${row.note}` : ''}`;
            output.append(fact);
        }
    }
    for (const line of workspace.match?.lines || []) {
        if (!line.needsConfirmation) continue;
        for (const candidate of line.candidates || []) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-secondary btn-sm';
            const label = `${candidate.canonicalName || candidate.variantId}${line.state ? `, ${line.state}` : ''}${candidate.viaOverride ? ' (your override)' : ''}`;
            button.textContent = candidate.compatibility === 'conflict' ? `Confirm conflict: ${label}` : `Use ${label}`;
            button.addEventListener('click', () => onConfirmCandidate?.(line, candidate));
            output.append(button);
        }
    }
    if (workspace.fit?.flags || workspace.fit?.reason) {
        const fit = document.createElement('p');
        const flags = workspace.fit.flags;
        fit.textContent = workspace.fit.reason || `Fit ${flags?.infeasible ? 'infeasible' : 'feasible'}${flags?.nonUnique ? ', more than one quantity set fits' : ''}`;
        output.append(fit);
    }
    for (const quantity of workspace.fit?.quantities || []) {
        if (!quantity.changed) continue;
        const row = document.createElement('p');
        row.textContent = `${quantity.lineId}: ${quantity.grams} g estimated`;
        output.append(row);
    }
    if (workspace.save?.reason) {
        const save = document.createElement('p');
        save.textContent = workspace.save.reason;
        output.append(save);
    }
    if (workspace.preserved?.length) {
        const kept = document.createElement('p');
        kept.textContent = `Preserved research jobs: ${workspace.preserved.map(job => job.jobId).join(', ')}`;
        output.append(kept);
    }
}

async function copyText(value) {
    const box = document.getElementById('import-copy');
    if (box) box.value = value || '';
    try { await navigator.clipboard?.writeText(value || ''); } catch { /* The textarea remains the copy source. */ }
}

async function matchPorts(ownerUid) {
    const empty = async () => ({ items: [] });
    let privateSearch = empty;
    let curatedSearch = empty;
    let loadRevision = async () => null;
    let store = null;
    try {
        store = await getIngredientStore();
        privateSearch = async name => {
            try { return await store.searchPrivate(name); }
            catch { return { items: [] }; }
        };
        loadRevision = async ref => {
            const got = await store.resolveRef(ref);
            return got?.revision ? { revision: got.revision } : null;
        };
    } catch { /* Offline or signed-out search does not invent a match. */ }
    try {
        const cache = await openProfileCache({ ownerUid });
        const fromStore = loadRevision;
        loadRevision = async ref => {
            const loaded = await fromStore(ref);
            if (loaded?.revision) return loaded;
            const got = await cache.getRevision(ref);
            return got?.status === 'fresh' || got?.status === 'stale' ? { revision: got.revision } : null;
        };
    } catch { /* A missing cache leaves the line unresolved rather than zero. */ }
    try {
        const catalog = createCuratedCatalogSource();
        await catalog.open();
        const searchCatalog = name => catalog.search(name).catch(() => ({ items: [] }));
        curatedSearch = async name => {
            const result = await searchCatalog(name);
            if (!store) return result;
            // A curated candidate the user has overridden resolves to the override: the
            // candidate carries the override's ref, so confirming it pins the override
            // revision and loadRevision loads the override's nutrients.
            const items = await Promise.all((result.items || []).map(async item => {
                if (item?.ref?.scope !== 'curated') return item;
                try {
                    const effective = await store.resolveEffectiveProfile(item.ref);
                    // Substitute only a successfully resolved override revision. A missing or
                    // corrupt result can still carry the override ref; pinning it would load
                    // no revision, so the usable curated candidate stays in that case.
                    if (effective?.revision && effective.ref && effective.ref.variantId !== item.ref.variantId)
                        return { ...item, ref: effective.ref, variantId: effective.ref.variantId, viaOverride: true };
                } catch { /* A failed override lookup leaves the curated candidate as-is. */ }
                return item;
            }));
            return { ...result, items };
        };
    } catch { /* The curated catalog can be absent offline. */ }
    return { privateSearch, curatedSearch, loadRevision };
}

/** Tracker Ingredient Import (Beta) tab. Values are text, saving stays gated, and nothing here logs to the diary. */
export function wireImportWorkspace(getUid) {
    if (!IMPORT_WORKSPACE_ENABLED) {
        document.getElementById('tab-btn-import')?.classList.add('hidden');
        document.getElementById('tab-import')?.classList.add('hidden');
        return;
    }
    let workspace = null;
    const owner = () => {
        const uid = getUid();
        return typeof uid === 'string' && uid ? uid : null;
    };
    const persist = () => { const uid = owner(); if (uid && workspace?.ownerUid === uid) writeWorkspaceDraft(workspace); };
    const resume = () => {
        const uid = owner();
        workspace = uid ? readWorkspaceDraft(uid) || createWorkspace(uid).workspace : null;
        show(workspace, confirmCandidate);
    };
    // Import actions never write foods or diary entries, so a failure or cancel always leaves them unchanged.
    const run = async (action, { abandon = false } = {}) => {
        const uid = owner();
        if (!uid) {
            text(document.getElementById('import-message'), 'Sign in to import. Drafts stay on your account.');
            show(null);
            return;
        }
        if (!workspace || workspace.ownerUid !== uid) workspace = createWorkspace(uid).workspace;
        let result;
        try { result = await action(workspace); }
        catch { result = { ok: false, error: 'import failed' }; }
        if (result?.workspace) workspace = result.workspace;
        const message = document.getElementById('import-message');
        if (result?.ok === false) text(message, `Import failed: ${result.error || 'import failed'}. ${WORKSPACE_UNCHANGED_NOTICE}`);
        else if (abandon) text(message, `Import cancelled. ${result?.workspace?.notice || WORKSPACE_UNCHANGED_NOTICE}`);
        else text(message, '');
        show(workspace, confirmCandidate);
        persist();
    };
    // Candidate buttons are rendered by the module-level show(), which cannot see run;
    // the confirmation action is passed in as a callback instead.
    const confirmCandidate = (line, candidate) => run(async current => confirmWorkspace(current, line.lineId, candidate.variantId ?? candidate.ref?.variantId, await matchPorts(current.ownerUid), { acknowledgeConflict: candidate.compatibility === 'conflict' }));
    document.getElementById('import-run')?.addEventListener('click', () => run(current => importWorkspaceInput(current, document.getElementById('import-text')?.value || '', { kind: document.getElementById('import-kind')?.value || 'ingredient_list' })));
    document.getElementById('import-instructions')?.addEventListener('click', () => copyText(instructionsWorkspace().text));
    document.getElementById('import-match')?.addEventListener('click', () => run(async current => matchWorkspace(current, await matchPorts(current.ownerUid))));
    document.getElementById('import-lookup')?.addEventListener('click', () => run(current => lookupWorkspace(current, (current.resolution?.items || []).filter(item => !item.resolved).map(item => item.lineId))));
    document.getElementById('import-packet')?.addEventListener('click', () => run(async current => {
        const ids = (current.resolution?.items || []).filter(item => !item.resolved).map(item => item.lineId);
        const result = await packetWorkspace(current, ids);
        if (result.ok) await copyText(packetCopy(result.workspace.packet));
        return result;
    }));
    document.getElementById('import-review')?.addEventListener('click', () => run(current => {
        const calculated = calculateWorkspace(current);
        if (!calculated.ok) return calculated;
        const fitted = fitWorkspace(calculated.workspace);
        if (!fitted.ok) return fitted;
        return reviewWorkspace(fitted.workspace);
    }));
    document.getElementById('import-export')?.addEventListener('click', () => run(async current => {
        const result = await saveWorkspace(current, await workspaceSavePorts(getMealStore));
        // Even if saving failed (including store_unavailable), the reviewed export stays copyable.
        const fallback = result.workspace?.exportCopy?.text ?? result.exportCopy?.text;
        if (!result.committed && !result.workspace?.committed && typeof fallback === 'string') await copyText(fallback);
        return result;
    }));
    document.getElementById('import-cancel')?.addEventListener('click', () => run(current => cancelWorkspace(current), { abandon: true }));
    document.getElementById('import-return-today')?.addEventListener('click', () => activateTab('today'));
    document.getElementById('import-apply')?.addEventListener('click', () => run(current => applyResearchResponse(current, document.getElementById('import-response')?.value || '')));
    document.getElementById('tab-btn-import')?.addEventListener('click', resume);
    window.__clearImportWorkspace = () => { workspace = null; clearWorkspaceDraft(); show(null); };
    window.__resumeImportWorkspace = resume;
    resume();
    text(document.getElementById('import-stages'), WORKSPACE_STAGES.join(' → '));
}
