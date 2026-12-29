import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { checkPackage } from './package.mjs';
import {
  acceptance,
  builderBrief,
  inventory,
  manifest,
  parseData,
  project,
  root,
  snapshot,
  verify,
} from './snapshot.mjs';
import { board, overview } from './board.mjs';
import { checkSql, planFile } from './postgres.mjs';

function fixture(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-test-'));
  const dir = path.join(temp, 'with spaces', 'v001');
  fs.mkdirSync(dir, { recursive: true });
  const ctx = { ...project(dir), state: path.join(temp, 'state') };
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const write = (file, value) => {
    const name = path.join(dir, file);
    fs.mkdirSync(path.dirname(name), { recursive: true });
    fs.writeFileSync(name, typeof value === 'string' ? value : JSON.stringify(value));
  };
  const meta = {
    status: 'DRAFT',
    locked_at: null,
    components: {},
    contracts: {},
    adrs: {},
    reuse_map: {},
    bounds: { Always: [], Ask: [], Never: [] },
    task_index: '06-tasks.json',
  };
  const ac = ['FR-91', 'INV-04'].map((ref, i) => ({
    id: 'AC-00' + (i + 1),
    trace_to: [ref],
    oracle_type: 'contract',
    passes: false,
    command: 'Inspect the saved result',
    scenario: { given: 'a hold', when: i ? 'retry' : 'create', then: 'one hold' },
  }));
  const tasks = ac.map((a, i) => ({
    id: 'T-00' + (i + 1),
    goal: a.scenario.when,
    slice_type: 'vertical',
    depends_on: i ? ['T-001'] : [],
    consumes: i ? ['receipt'] : [],
    produces: [i ? 'replay' : 'receipt'],
    trace_to: [...a.trace_to],
    acceptance_refs: [a.id],
    reuse: [],
    adr_refs: [],
    contract_refs: [],
    verify_cmd: a.id + '#command',
    review_focus: 'lost reply',
  }));
  write(manifest, meta);
  write('ledger.md', '- **C-01** Recover the receipt via FR-91 and INV-04.');
  write('01-system-spec.md', '# Holds\n\n## FR-91 Create\n\n- **INV-04** Retry');
  write(acceptance, ac);
  write('06-tasks.json', tasks);
  write('tasks.md', '- [ ] **T-001** Create\n- [ ] **T-002** Retry');
  return { ctx, write, meta, tasks, ac };
}

test('revisions survive resume, isolate tasks and reject tampered inputs', (t) => {
  const { ctx, write } = fixture(t);
  const a = snapshot(ctx);
  assert.equal(snapshot(ctx).revision, a.revision);
  assert.equal(fs.existsSync(path.join(a.dir, 'tasks.md')), false);
  assert.equal(fs.existsSync(path.join(a.dir, '06-tasks.json')), false);
  const brief = builderBrief(ctx, a.revision);
  assert.match(brief, /fresh context/);
  assert.doesNotMatch(brief, /FR-91|hold|AC-001|100%|receipt/i);
  const b = snapshot(ctx, 'candidate');
  assert.throws(() => builderBrief(ctx, b.revision), /DRAFT inputs/);
  write('tasks.md', 'changed');
  assert.throws(() => verify(ctx, b.revision), /tasks.md/);
  verify(ctx, a.revision);
  write('ledger.md', 'new decision');
  assert.throws(() => builderBrief(ctx, a.revision), /drift/);
  fs.unlinkSync(path.join(a.dir, 'ledger.md'));
  assert.throws(() => verify(ctx, a.revision), /Missing/);
});

test('only the two lock fields may change after approval', (t) => {
  const { ctx, write, meta } = fixture(t);
  const { revision } = snapshot(ctx, 'candidate');
  write(manifest, { ...meta, status: 'LOCKED', locked_at: '2026-03-20T10:00:00Z' });
  assert.throws(() => verify(ctx, revision), /drift/);
  verify(ctx, revision, true);
  write('04-adr/added.md', 'late change');
  assert.throws(() => verify(ctx, revision, true), /added.md/);
  write(manifest, {
    ...meta,
    components: { new: 'ledger.md' },
    status: 'LOCKED',
    locked_at: '2026-03-20T10:00:00Z',
  });
  assert.throws(() => verify(ctx, revision, true), /manifest transition/);
});

test('CLI reports exact changes even for ignored files, invalid revisions fail', (t) => {
  const { ctx, write } = fixture(t);
  const state = project(ctx.dir).state;
  t.after(() => fs.rmSync(state, { recursive: true, force: true }));
  const cli = (cmd, flags = {}) =>
    spawnSync(process.execPath, ['tools/harness.mjs', cmd], {
      cwd: root,
      env: { ...process.env, PROJECT: ctx.dir, STAGE: 'inputs', ...flags },
      encoding: 'utf8',
    });
  const FROM = JSON.parse(cli('snapshot').stdout).revision;
  write('ledger.md', 'new choice');
  const TO = JSON.parse(cli('snapshot').stdout).revision;
  const result = cli('diff', { FROM, TO });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\+new choice/);
  assert.notEqual(cli('verify-snapshot', { REV: '../bad' }).status, 0);
  assert.notEqual(cli('builder-brief', { REV: FROM }).status, 0);
});

test('reject links, duplicate keys and partial candidates', async (t) => {
  const { ctx } = fixture(t);
  assert.throws(() => parseData('data.json', '{"x":1,"x":2}'), /unique|duplicate/i);
  assert.throws(() => parseData('data.yaml', 'x: 1\nx: 2'), /unique|duplicate/i);
  fs.unlinkSync(path.join(ctx.dir, 'tasks.md'));
  assert.deepEqual((await checkPackage(ctx, 'inputs')).errors, []);
  await assert.rejects(checkPackage(ctx), /Missing tasks.md/);
  fs.symlinkSync('ledger.md', path.join(ctx.dir, 'tasks.md'));
  assert.throws(() => inventory(ctx.dir, 'candidate'), /link/);
});

test('swapping predicates preserves totals but breaks the actual task links', async (t) => {
  const { ctx, tasks, ac, write } = fixture(t);
  const good = await checkPackage(ctx);
  assert.deepEqual(good.errors, []);
  assert.deepEqual(good.obligations, ['FR-91', 'INV-04']);
  assert.ok(good.manual.length);
  tasks[0].acceptance_refs = [ac[1].id];
  tasks[1].acceptance_refs = [ac[0].id];
  write('06-tasks.json', tasks);
  const result = await checkPackage(ctx);
  assert.ok(result.errors.some((x) => x.includes('trace for INV-04')));
  assert.ok(result.errors.some((x) => x.includes('unlinked command AC-001')));
});

test('composite constraint needs a linked predicate, even if other obligations match', async (t) => {
  const { ctx, tasks, ac, write } = fixture(t);
  const ref = 'Order.(tenant_id,number)';
  tasks[0].trace_to.push(ref);
  write('06-tasks.json', tasks);
  assert.ok((await checkPackage(ctx)).errors.some((x) => x.includes(ref)));
  ac[0].trace_to.push(ref);
  write(acceptance, ac);
  assert.deepEqual((await checkPackage(ctx)).errors, []);
});

test('report a copied scenario for inspection and a missing ledger disposition as an error', async (t) => {
  const { ctx, ac, write } = fixture(t);
  ac[1].scenario = ac[0].scenario;
  write(acceptance, ac);
  write('ledger.md', 'C-01 Launch\nC-02 Recovery INV-04');
  const result = await checkPackage(ctx);
  assert.match(result.errors.join(), /missing disposition for C-01/);
  assert.match(result.manual.join(), /AC-002 repeats the scenario of AC-001/);
});

test('reject cycles, task order, missing producers, invalid paths, stale links and unused predicates', async (t) => {
  const { ctx, tasks, meta, ac, write } = fixture(t);
  tasks[0].depends_on = ['T-002'];
  tasks[1].consumes = ['ghost'];
  tasks[0].reuse = ['missing'];
  tasks[1].acceptance_refs = ['AC-001'];
  meta.contracts.a = '../outside';
  write(manifest, meta);
  write('06-tasks.json', tasks);
  write('tasks.md', '- T-001 [Bad](x.md)\n- T-002 Retry');
  const errors = (await checkPackage(ctx)).errors.join('\n');
  for (const token of [
    'cycle',
    'must precede',
    'missing producer',
    'invalid package path',
    'unresolved link',
    'Unused predicate',
    'unknown reuse',
  ])
    assert.ok(errors.includes(token), errors);
  write(acceptance, [...ac, ac[0]]);
  assert.ok((await checkPackage(ctx)).errors.some((x) => x.includes('duplicate AC-001')));
  write(manifest, { ...meta, status: 'LOCKED', locked_at: 'invalid date' });
  await assert.rejects(checkPackage(ctx), /date-time/);
});

test('operation, version, status and media type bind each OpenAPI example', async (t) => {
  const { ctx, write } = fixture(t);
  const api = {
    openapi: '3.1.0',
    info: { title: 'Holds', version: '1.0' },
    paths: {
      '/hold': {
        post: {
          operationId: 'hold',
          responses: {
            201: {
              description: 'Created',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Hold' },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        Hold: {
          type: 'object',
          properties: { qty: { type: 'integer', maximum: 2 } },
          required: ['qty'],
        },
      },
    },
  };
  write('03-contracts/api.json', api);
  const meta = {
    contract: '../api.json',
    version: '1.0',
    operationId: 'hold',
    direction: 'response',
    status: 201,
    schema: 'Hold',
  };
  const probe = async (delta = {}, qty = 2) => {
    write('03-contracts/examples/create.json', { _meta: { ...meta, ...delta }, payload: { qty } });
    return (await checkPackage(ctx)).errors;
  };
  assert.deepEqual(await probe(), []);
  assert.match((await probe({}, 3)).join(), /<= 2/);
  for (const d of [
    { status: 200 },
    { mediaType: 'text/plain' },
    { version: '2.0' },
    { operationId: 'missing' },
    { schema: 'Other' },
  ]) {
    assert.ok((await probe(d)).length);
  }
  api.paths['/hold'].post.responses[201].content['application/json'].schema.$ref =
    '#/components/schemas/Missing';
  write('03-contracts/api.json', api);
  assert.ok((await probe()).length);
  api.paths['/hold'].post.responses[201].content['application/json'].schema.$ref = 'other.json';
  write('03-contracts/api.json', api);
  assert.match((await probe()).join(), /Only local/);
});

test('forbidden transitions cannot update stored state', async (t) => {
  const { ctx, write } = fixture(t);
  const row = {
    id: 'H1',
    entity: 'Hold',
    command: 'cancel',
    from: 'done',
    target: 'cancelled',
    verdict: 'forbidden',
    result: 'conflict',
    after: 'done',
    revision_delta: 0,
  };
  write('03-contracts/state-transitions.json', [row]);
  assert.deepEqual((await checkPackage(ctx)).errors, []);
  write('03-contracts/state-transitions.json', [{ ...row, after: 'cancelled' }]);
  assert.ok((await checkPackage(ctx)).errors.some((x) => x.includes('forbidden transition')));
});

test('evaluate competing guards and distinguish denial from a successful no-op', async (t) => {
  const { ctx, write } = fixture(t);
  const action = {
    entity: 'Order',
    from: 'confirmed',
    command: 'retry',
    target: 'confirmed',
    after: 'confirmed',
    revision_delta: 0,
  };
  const yes = { ...action, id: 'R1', verdict: 'allowed', result: 'replay' };
  const no = { ...action, id: 'R2', verdict: 'forbidden', result: 'conflict' };
  const table = {
    transitions: [
      { ...yes, guard: { const: true } },
      { ...no, guard: { const: false } },
    ],
    cases: [
      { ...yes, input: true },
      { ...no, input: false },
    ],
  };
  const check = () => {
    write('03-contracts/state-transitions.json', table);
    return checkPackage(ctx);
  };
  assert.equal((await check()).contracts.transitionCases, 2);
  table.transitions[1].verdict = 'allowed';
  assert.match((await check()).errors.join(), /unexpected verdict/);
  table.transitions[1].guard = true;
  assert.match((await check()).errors.join(), /matched 2/);
});

test('overview keeps scene geometry, references, group membership and ID isolation', () => {
  const scene = {
    elements: [
      {
        id: 'box',
        x: -35,
        y: 15,
        width: 150,
        height: 90,
        groupIds: ['group'],
        boundElements: [{ id: 'label', type: 'text' }],
      },
      { id: 'label', x: 0, y: 20, width: 40, height: 30, groupIds: ['group'], containerId: 'box' },
      {
        id: 'arrow',
        x: 0,
        y: 45,
        width: 120,
        height: 10,
        startBinding: { elementId: 'box' },
        points: [
          [0, 0],
          [120, 10],
        ],
      },
    ],
  };
  const { scene: merged, layout } = overview(['F1', 'F2'].map((frame) => ({ frame, scene })));
  assert.equal(new Set(merged.elements.map((e) => e.id)).size, 6);
  assert.equal(merged.elements[0].boundElements[0].id, merged.elements[1].id);
  assert.equal(merged.elements[5].startBinding.elementId, merged.elements[3].id);
  assert.equal(merged.elements[4].containerId, merged.elements[3].id);
  assert.notDeepEqual(merged.elements[0].groupIds, merged.elements[3].groupIds);
  assert.ok(layout[1].x >= layout[0].width || layout[1].y >= layout[0].height);
  assert.equal(scene.elements[0].x, -35);
});

test(
  'PostgreSQL role, constraint and actual remaining balance',
  { skip: !process.env.TEST_PG_IMAGE },
  async (t) => {
    const { ctx, write } = fixture(t);
    const file = '03-contracts/ledger.sql';
    const sql =
      'CREATE ROLE writer; CREATE TABLE ledger(kind text, delta integer CHECK (RULE)); GRANT INSERT,SELECT ON ledger TO writer;';
    write(planFile, {
      files: [file],
      cases: [
        {
          id: 'confirm',
          role: 'writer',
          before: "INSERT INTO ledger VALUES ('hold',-2)",
          sql: "INSERT INTO ledger VALUES ('confirm',0)",
          expect: '(SELECT sum(delta) FROM ledger)=-2',
        },
        {
          id: 'bad',
          role: 'writer',
          sql: "INSERT INTO ledger VALUES ('hold',0)",
          sqlstate: '23514',
          expect: 'NOT EXISTS (SELECT FROM ledger)',
        },
      ],
    });
    write(file, sql.replace('RULE', 'delta<>0'));
    await assert.rejects(checkSql(ctx, process.env.TEST_PG_IMAGE), /confirm: .*violates check constraint/s);
    write(file, sql.replace('RULE', "(kind='confirm')=(delta=0)"));
    const result = await checkSql(ctx, process.env.TEST_PG_IMAGE);
    assert.deepEqual(result.cases, ['confirm', 'bad']);
    assert.deepEqual((await checkPackage(ctx)).postgres, result);
    write('ledger.md', 'changed');
    assert.equal((await checkPackage(ctx)).postgres, undefined);
  },
);

test(
  'project canvas survives restart, refuses owner edits and leaves source files alone',
  { skip: process.env.TEST_BOARD !== '1' },
  async (t) => {
    const { ctx, write } = fixture(t);
    const scene = {
      type: 'excalidraw',
      version: 2,
      files: {},
      elements: [
        {
          type: 'text',
          id: 'title',
          text: '[F1] Test',
          width: 110,
          height: 25,
          x: 0,
          y: 0,
          fontSize: 18,
          angle: 0,
          groupIds: [],
          index: 'a0',
        },
      ],
    };
    write('02-architecture/F1.excalidraw', scene);
    const start = inventory(ctx.dir, 'inputs');
    try {
      const shown = await board(ctx, 'board-show', 'F1');
      assert.deepEqual(shown.frames, ['F1']);
      await board(ctx, 'board-stop');
      const live = await board(ctx, 'board');
      assert.deepEqual(live.frames, ['F1']);
      await board(ctx, 'board-overview');
      const res = await fetch(live.url + '/api/elements', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'text', text: 'Owner note', x: 12, y: 12 }),
      });
      assert.ok(res.ok);
      await assert.rejects(board(ctx, 'board-show', 'F1'), /Unrecognized canvas edits/);
      assert.equal((await board(ctx, 'board-status')).elements, 2);
      assert.deepEqual(inventory(ctx.dir, 'inputs'), start);
    } finally {
      await board(ctx, 'board-stop');
    }
  },
);
