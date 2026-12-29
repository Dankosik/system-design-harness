import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';
import { parse } from 'yaml';

export const root = path.resolve(import.meta.dirname, '..');
export const manifest = '00-manifest.json';
export const acceptance = '05-verification/acceptance.json';
const base = [manifest, 'ledger.md', '01-system-spec.md', acceptance];
const pair = ['06-tasks.json', 'tasks.md'];
const directories = ['02-architecture', '03-contracts', '04-adr', '05-verification'];
export const hash = (data) => createHash('sha256').update(data).digest('hex');

export function project(name) {
  if (!name) throw Error('Set PROJECT to the version directory');
  const dir = fs.realpathSync(name);
  if (!fs.statSync(dir).isDirectory()) throw Error('PROJECT must be a directory');
  const state = path.join(root, 'projects', '.harness', hash(dir));
  if (state.startsWith(dir + path.sep)) throw Error('Choose a single project version');
  return { dir, state };
}

export function parseData(file, content) {
  try {
    if (/\.ya?ml$/i.test(file)) return parse(content, { uniqueKeys: true, maxAliasCount: 100 });
    const data = JSON.parse(content);
    // JSON.parse alone silently keeps the last value for duplicate keys.
    parse(content, { schema: 'json', uniqueKeys: true, strict: true });
    return data;
  } catch (e) {
    throw Error(file + ': ' + e.message);
  }
}

export function inventory(dir, stage) {
  if (!['inputs', 'candidate'].includes(stage)) throw Error('STAGE must be inputs or candidate');
  const files = [];
  function walk(rel) {
    for (const entry of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const file = path.join(rel, entry.name);
      if (entry.name === '.DS_Store') continue;
      if (!rel && stage === 'inputs' && pair.includes(file)) continue;
      if (
        entry.name.startsWith('.') ||
        (!rel && !(entry.isDirectory() ? directories.includes(file) : [...base, ...pair].includes(file)))
      ) {
        throw Error('Unexpected package entry: ' + file);
      }
      if (entry.isDirectory()) walk(file);
      else if (entry.isFile()) files.push(file);
      else throw Error('Refusing link or special file: ' + file);
    }
  }
  walk('');
  for (const file of stage === 'candidate' ? [...base, ...pair] : base) {
    if (!files.includes(file)) throw Error('Missing ' + file);
  }
  const hashes = {};
  for (const file of files.sort()) {
    const data = fs.readFileSync(path.join(dir, file));
    if (!data.length) throw Error('Empty file: ' + file);
    hashes[file] = hash(data);
  }
  return { stage, hashes, revision: hash(JSON.stringify([stage, hashes])) };
}

function snapshotPath(ctx, revision) {
  if (!/^[0-9a-f]{64}$/.test(revision ?? '')) throw Error('Expected a full snapshot revision');
  return path.join(ctx.state, 'snapshots', revision);
}

export function readSnapshot(ctx, revision) {
  const saved = snapshotPath(ctx, revision);
  const meta = JSON.parse(fs.readFileSync(path.join(saved, 'inventory.json'), 'utf8'));
  const dir = path.join(saved, 'files');
  const actual = inventory(dir, meta.stage);
  if (
    actual.revision !== revision ||
    !isDeepStrictEqual(meta, actual) ||
    (meta.stage === 'inputs' && pair.some((file) => fs.existsSync(path.join(dir, file))))
  ) {
    throw Error('Snapshot contents changed: ' + revision);
  }
  return { ...actual, dir };
}

export function snapshot(ctx, stage = 'inputs') {
  const meta = inventory(ctx.dir, stage);
  const dest = snapshotPath(ctx, meta.revision);
  if (!fs.existsSync(dest)) {
    const parent = path.dirname(dest);
    fs.mkdirSync(parent, { recursive: true, mode: 0o700 });
    const temp = fs.mkdtempSync(path.join(parent, '.new-'));
    try {
      const dir = path.join(temp, 'files');
      for (const file of Object.keys(meta.hashes)) {
        const to = path.join(dir, file);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(path.join(ctx.dir, file), to);
        fs.chmodSync(to, 0o400);
      }
      if (inventory(dir, stage).revision !== meta.revision) throw Error('Inputs changed during copy');
      fs.writeFileSync(path.join(temp, 'inventory.json'), JSON.stringify(meta), { mode: 0o400 });
      fs.renameSync(temp, dest);
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  }
  return verify(ctx, meta.revision);
}

export function verify(ctx, revision, afterLock = false) {
  const saved = readSnapshot(ctx, revision);
  const current = inventory(ctx.dir, saved.stage);
  const changed = [...new Set([...Object.keys(saved.hashes), ...Object.keys(current.hashes)])].filter(
    (f) => saved.hashes[f] !== current.hashes[f],
  );
  if (afterLock) {
    const read = (dir) => parseData(manifest, fs.readFileSync(path.join(dir, manifest), 'utf8'));
    const before = read(saved.dir),
      after = read(ctx.dir);
    if (
      saved.stage !== 'candidate' ||
      before.status !== 'DRAFT' ||
      before.locked_at !== null ||
      after.status !== 'LOCKED' ||
      !after.locked_at ||
      !isDeepStrictEqual({ ...before, status: 'LOCKED', locked_at: after.locked_at }, after)
    ) {
      throw Error('Expected only the DRAFT to LOCKED manifest transition');
    }
    if (changed.includes(manifest)) changed.splice(changed.indexOf(manifest), 1);
  }
  if (changed.length) throw Error('Revision drift: ' + changed.join(', '));
  return saved;
}

export function builderBrief(ctx, revision) {
  const saved = verify(ctx, revision);
  if (
    saved.stage !== 'inputs' ||
    parseData(manifest, fs.readFileSync(path.join(saved.dir, manifest), 'utf8')).status !== 'DRAFT'
  ) {
    throw Error('Builder requires a DRAFT inputs snapshot');
  }
  return [
    'Start a fresh context without parent history. Work read-only as task-decomposer.',
    'Role: ' + path.join(root, '.codex/agents/task-decomposer.toml'),
    'Frozen design inputs: ' + JSON.stringify(saved.dir),
    'Revision: ' + revision,
    'Run the full Builder Check. Can the agreed outcomes be implemented from these inputs alone?',
    'Return blocking decisions or the proposed task pair with coverage evidence and any gaps.',
  ].join('\n');
}

export function diff(ctx, from, to) {
  const a = readSnapshot(ctx, from),
    b = readSnapshot(ctx, to);
  const result = spawnSync(
    'git',
    ['diff', '--no-index', '--no-ext-diff', '--no-textconv', '--', a.dir, b.dir],
    { stdio: 'inherit' },
  );
  if (result.error || ![0, 1].includes(result.status))
    throw result.error ?? Error('Snapshot comparison failed');
}
