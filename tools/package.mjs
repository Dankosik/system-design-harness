import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import { acceptance, inventory, manifest, parseData } from './snapshot.mjs';
import { contracts, draft7, schema, validate } from './contracts.mjs';
import { buildMermaidFromSpec } from '../.agents/skills/live-whiteboard/scripts/compile-frame.mjs';

const markdown = new MarkdownIt();
const obligations = /^(?:FR|INV)-\d+\b/;
const field = /^[\w-]+\.(?:[\w-]+|\([\w,-]+\))$/;

function unique(ids, label, errors) {
  const set = new Set();
  for (const id of ids) {
    if (set.has(id)) errors.push(label + ': duplicate ' + id);
    set.add(id);
  }
  return set;
}

function readMarkdown(file, text, hashes, errors) {
  const links = new Set(),
    lines = [];
  for (const node of markdown.parse(text, {})) {
    if (node.type !== 'inline') continue;
    const tokens = node.children;
    lines.push(
      ...tokens
        .map((t) => (t.type === 'softbreak' || t.type === 'hardbreak' ? '\n' : t.content))
        .join('')
        .split('\n')
        .map((line) => line.trim()),
    );
    for (const t of tokens) {
      const url = t.attrGet('href') ?? t.attrGet('src');
      if (!url || /^(?:https?:|mailto:|#)/i.test(url)) continue;
      const link = decodeURIComponent(url.split(/[?#]/)[0]);
      const target = path.normalize(path.join(path.dirname(file), link));
      if (path.isAbsolute(link) || !Object.hasOwn(hashes, target))
        errors.push(file + ': unresolved link ' + link);
      else links.add(target);
    }
  }
  return { lines, links };
}

function checkTasks(tasks, taskText, checks, definitions, m, report) {
  const errors = report.errors;
  const byId = new Map(tasks.map((t) => [t.id, t]));
  unique(
    tasks.map((t) => t.id),
    'tasks',
    errors,
  );
  const order = taskText.lines
    .map((line) => line.replace(/^\[[ xX]\]\s*/, '').match(/^T-\d{3}\b/)?.[0])
    .filter(Boolean);
  const shown = unique(order, 'tasks.md', errors);
  for (const id of shown) if (!byId.has(id)) errors.push('tasks.md: unknown ' + id);
  const visiting = new Set(),
    ancestors = new Map();
  function parents(id) {
    if (visiting.has(id)) {
      errors.push('Dependency cycle at ' + id);
      return [];
    }
    if (ancestors.has(id)) return ancestors.get(id);
    visiting.add(id);
    const all = new Set();
    for (const dep of byId.get(id).depends_on) {
      if (!byId.has(dep)) {
        errors.push(id + ': missing dependency ' + dep);
        continue;
      }
      if (order.indexOf(dep) >= order.indexOf(id)) errors.push('tasks.md: ' + dep + ' must precede ' + id);
      all.add(dep);
      for (const prev of parents(dep)) all.add(prev);
    }
    visiting.delete(id);
    ancestors.set(id, all);
    return all;
  }
  const used = new Set(),
    traced = new Set(),
    usedAdrs = new Set();
  const usedContracts = new Set(),
    usedReuse = new Set();
  for (const task of tasks) {
    const id = task.id;
    if (!shown.has(id)) errors.push('tasks.md: missing ' + id);
    const produced = new Set([...parents(id)].flatMap((dep) => byId.get(dep).produces));
    for (const item of task.consumes)
      if (!produced.has(item)) errors.push(id + ': missing producer for ' + item);
    for (const [k, index] of [
      ['contract_refs', m.contracts],
      ['reuse', m.reuse_map],
      ['adr_refs', m.adrs],
    ]) {
      for (const ref of task[k])
        if (!Object.hasOwn(index, ref)) errors.push(id + ': unknown ' + k + ' ' + ref);
    }
    for (const ref of task.adr_refs) usedAdrs.add(ref);
    for (const ref of task.contract_refs) usedContracts.add(ref);
    for (const ref of task.reuse) usedReuse.add(ref);
    for (const match of task.verify_cmd.matchAll(/\b(AC-\d+)#command\b/g)) {
      if (!task.acceptance_refs.includes(match[1])) errors.push(id + ': unlinked command ' + match[1]);
    }
    const refs = new Set(
      task.acceptance_refs.flatMap((ref) => {
        used.add(ref);
        if (!checks.has(ref)) errors.push(id + ': unknown predicate ' + ref);
        return checks.get(ref)?.trace_to ?? [];
      }),
    );
    for (const key of task.trace_to) {
      if (!definitions.has(key) && !field.test(key)) errors.push(id + ': unknown trace ' + key);
      if (refs.has(key)) traced.add(key);
    }
    report.trace.push({
      task: id,
      predicates: task.acceptance_refs,
      matched: task.trace_to.filter((k) => refs.has(k)),
      inspect: task.trace_to.filter((k) => !refs.has(k)),
    });
  }
  for (const id of checks.keys()) if (!used.has(id)) errors.push('Unused predicate ' + id);
  for (const [index, refs] of [
    [m.adrs, usedAdrs],
    [m.contracts, usedContracts],
    [m.reuse_map, usedReuse],
  ]) {
    for (const id of Object.keys(index))
      if (!refs.has(id)) report.manual.push('Check unreferenced manifest entry ' + id);
  }
  const expected = new Set([
    ...definitions,
    ...tasks.flatMap((t) => t.trace_to),
    ...[...checks.values()].flatMap((c) => c.trace_to.filter((k) => field.test(k))),
  ]);
  for (const key of expected) if (!traced.has(key)) errors.push('Missing task → predicate trace for ' + key);
}

function checkFrames(names, fileData, links, operations, report) {
  const prefix = '02-architecture/';
  const stems = new Set();
  for (const file of names.filter((f) => f.startsWith(prefix + 'specs/'))) {
    const stem = path.parse(file).name;
    if (stems.has(stem)) report.errors.push('Duplicate frame ' + stem);
    stems.add(stem);
    const png = prefix + 'frames/' + stem + '.png';
    const scene = prefix + stem + '.excalidraw';
    if (!links.has(png)) report.errors.push('Missing view link in 01-system-spec.md: ' + png);
    if (!names.includes(scene) || !names.includes(png))
      report.errors.push('Missing scene or PNG for ' + stem);
    else {
      const drawing = fileData(scene);
      if (!drawing.elements?.length) report.errors.push('Empty scene ' + scene);
    }
    if (file.endsWith('.json')) {
      const spec = fileData(file);
      for (const warning of buildMermaidFromSpec(spec).warnings) report.errors.push(file + ': ' + warning);
      for (const edge of spec.edges ?? []) {
        if (edge.operationId && !operations.has(edge.operationId)) {
          report.errors.push(file + ': unknown operationId ' + edge.operationId);
        }
      }
    }
  }
  for (const f of names.filter((f) => f.startsWith(prefix) && /\.(png|excalidraw)$/.test(f))) {
    if (!stems.has(path.parse(f).name)) report.errors.push('Unpaired view ' + f);
  }
  report.frames = [...stems];
  if (stems.size)
    report.manual.push('Check layout, rendered paths, operation labels and browser visibility.');
}

export async function checkPackage(ctx, stage = 'candidate') {
  const { dir } = ctx;
  const { hashes, revision } = inventory(dir, stage);
  const report = {
    stage,
    revision,
    errors: [],
    trace: [],
    manual: [
      'Confirm Owner authority, scope, exclusions and unresolved questions against the original decisions.',
      'Try plausible wrong outcomes against linked scenarios. ID matches establish structural links only.',
      'Independent review, Builder Check, Owner approval and runtime acceptance are separate.',
    ],
  };
  const names = Object.keys(hashes);
  const text = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const data = (f) => parseData(f, text(f));
  const checked = (file, type) => {
    const value = data(file);
    validate(draft7, schema(type), value, file);
    return value;
  };
  const m = checked(manifest, 'manifest');
  const predicates = checked(acceptance, 'acceptance');
  const checks = new Map(predicates.map((c) => [c.id, c]));
  const { errors } = report;
  unique(
    predicates.map((c) => c.id),
    acceptance,
    errors,
  );
  for (const index of [m.components, m.contracts, m.adrs]) {
    for (const [id, file] of Object.entries(index)) {
      if (!Object.hasOwn(hashes, file.split('#')[0])) errors.push(id + ': invalid package path ' + file);
    }
  }
  const docs = new Map();
  for (const file of names.filter((f) => f.endsWith('.md'))) {
    if (!text(file).trim()) errors.push('Empty document: ' + file);
    docs.set(file, readMarkdown(file, text(file), hashes, errors));
  }
  for (const file of names.filter(
    (f) => f.startsWith('05-verification/') && f !== acceptance && /\.(?:json|ya?ml)$/.test(f),
  ))
    data(file);
  const spec = docs.get('01-system-spec.md');
  const defs = unique(spec.lines.map((line) => line.match(obligations)?.[0]).filter(Boolean), 'spec', errors);
  if (!defs.size)
    report.manual.push('No machine-readable FR or INV declarations found. Check the spec and its IDs.');
  const ledger = docs.get('ledger.md').lines;
  const entry = /^(?:C|NG|F|U|A)-\d+\b/;
  unique(ledger.map((line) => line.match(entry)?.[0]).filter(Boolean), 'ledger', errors);
  const commitments = new Map();
  let active;
  for (const line of ledger) {
    const key = line.match(entry)?.[0];
    if (key) {
      active = key.startsWith('C-') ? [] : null;
      if (active) commitments.set(key, active);
      if (key.startsWith('U-')) report.manual.push('Check disposition of ' + key + ' before review');
    }
    for (const [id] of line.matchAll(/\b(?:FR|INV|ADR)-\d+\b/g)) {
      if (!defs.has(id) && !Object.hasOwn(m.adrs, id)) errors.push('ledger.md: unknown ' + id);
      active?.push(id);
    }
  }
  for (const [key, refs] of commitments)
    if (!refs.length) errors.push('ledger.md: missing disposition for ' + key);
  report.commitments = Object.fromEntries(commitments);
  if (!commitments.size)
    report.manual.push('No explicit C entries found. Verify the ledger against the brief.');
  const predicateRefs = new Set();
  const scenarios = new Map();
  for (const c of predicates) {
    const scenario = JSON.stringify(c.scenario);
    if (scenarios.has(scenario))
      report.manual.push(c.id + ' repeats the scenario of ' + scenarios.get(scenario));
    scenarios.set(scenario, c.id);
    for (const ref of c.trace_to) {
      if (!defs.has(ref) && !field.test(ref) && !Object.hasOwn(m.adrs, ref))
        errors.push(c.id + ': unknown trace ' + ref);
      predicateRefs.add(ref);
    }
  }
  for (const ref of defs) if (!predicateRefs.has(ref)) errors.push('No predicate for ' + ref);
  report.obligations = [...defs];
  report.predicates = checks.size;
  if (stage === 'candidate')
    checkTasks(checked(m.task_index, 'tasks'), docs.get('tasks.md'), checks, defs, m, report);
  const operations = await contracts(dir, names, report);
  checkFrames(names, data, spec.links, operations, report);
  if (names.some((f) => f.endsWith('.sql'))) {
    const receipt = path.join(ctx.state, 'postgres.json');
    const evidence = fs.existsSync(receipt) && JSON.parse(fs.readFileSync(receipt));
    if (evidence && evidence.revision === inventory(dir, 'inputs').revision) report.postgres = evidence;
    else
      report.manual.push(
        'Missing current SQL fixture results. Run check-sql for PostgreSQL or verify the target engine separately.',
      );
  }
  if (inventory(dir, stage).revision !== revision) errors.push('Package changed during checks');
  return report;
}
