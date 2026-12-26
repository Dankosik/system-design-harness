import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMermaidFromSpec,
  enhanceFlowchartScene,
  enhanceMermaidScene,
  parseMermaidKindDirectives,
} from './compile-frame.mjs';
import {
  CANONICAL_KINDS,
  PALETTES,
  assignFractionalIndices,
  buildSchematicNode,
  mermaidNodeSpec,
  normalizeKind,
} from './shapes.mjs';

test('normalizeKind resolves canonical kinds and common aliases', () => {
  assert.equal(normalizeKind(undefined), 'default');
  assert.equal(normalizeKind(''), 'default');
  for (const kind of CANONICAL_KINDS) {
    assert.equal(normalizeKind(kind), kind);
  }
  assert.equal(normalizeKind('DB'), 'database');
  assert.equal(normalizeKind('redis'), 'cache');
  assert.equal(normalizeKind('KV'), 'cache');
  assert.equal(normalizeKind('broker'), 'queue');
  assert.equal(normalizeKind('stream'), 'queue');
  assert.equal(normalizeKind('s3'), 'storage');
  assert.equal(normalizeKind('object-storage'), 'storage');
  assert.equal(normalizeKind('gateway'), 'cdn');
  assert.equal(normalizeKind('LB'), 'cdn');
  assert.equal(normalizeKind('consumer'), 'worker');
  assert.equal(normalizeKind('browser'), 'client');
  assert.equal(normalizeKind('third-party'), 'external');
  assert.equal(normalizeKind('nonexistent_kind'), null);
});

test('mermaidNodeSpec sets labelType string for database and queue to preserve underscores', () => {
  const db = mermaidNodeSpec('n0', 'transcode_jobs\nnotification_outbox', 'database');
  assert.match(db.nodeLine, /shape:\s*lin-cyl/);
  assert.match(db.nodeLine, /labelType:\s*"string"/);
  assert.equal(db.classLine, 'class n0 database');

  const q = mermaidNodeSpec('n1', 'order_events_v1', 'queue');
  assert.match(q.nodeLine, /shape:\s*h-cyl/);
  assert.match(q.nodeLine, /labelType:\s*"string"/);
  assert.equal(q.classLine, 'class n1 queue');

  const cdn = mermaidNodeSpec('n2', 'Edge CDN', 'cdn');
  assert.ok(cdn.nodeLine.startsWith('n2{{'));

  const worker = mermaidNodeSpec('n3', 'Media Worker', 'worker');
  assert.ok(worker.nodeLine.startsWith('n3[['));
});

test('buildMermaidFromSpec handles long multi-line titles, dashed edges, and validation warnings', () => {
  const longTitle =
    '[F2] Very long diagram title exceeding the 120-character CLI flag limit so it must be emitted in YAML frontmatter\n' +
    'Key: cylinder=DB, octagon+bolt=Cache, pipe=Queue, bucket=Storage';
  assert.ok(longTitle.length > 120);

  const spec = {
    title: longTitle,
    direction: 'RIGHT',
    groups: [
      { id: 'core', label: 'Core' },
      { id: 'empty_grp', label: 'Unused' },
    ],
    nodes: [
      { id: 'APP-01', kind: 'service', group: 'core', label: 'API' },
      { id: 'DB-01', kind: 'db', group: 'core', label: 'Postgres\norder_items' },
      { id: 'ODD-01', kind: 'mystery', group: 'missing_grp', label: 'Fallback' },
    ],
    edges: [
      { from: 'APP-01', to: 'DB-01', label: '1 SQL', style: 'dashed' },
      { from: 'APP-01', to: 'GHOST', label: '2 Missing' },
    ],
  };

  const compiled = buildMermaidFromSpec(spec);
  assert.match(compiled.definition, /^---\ntitle: \|-\n/);
  assert.match(compiled.definition, /flowchart LR/);
  assert.match(compiled.definition, /n0 -\.->\|"1 SQL"\| n1/);
  assert.equal(compiled.kindByNodeId.get('DB-01'), 'database');
  assert.equal(compiled.kindByNodeId.get('ODD-01'), 'default');
  assert.equal(compiled.edges.length, 1);
  assert.equal(compiled.warnings.length, 4);
});

test('parseMermaidKindDirectives parses multiple directives and warns on unknown kinds', () => {
  const mmd = `sequenceDiagram
    %% kinds: W=client, A=api, D=db, C=redis
    %% kind: Q=broker; S=s3; BAD=unknown_type
    participant W as Client
`;
  const { kindByAlias, warnings } = parseMermaidKindDirectives(mmd);
  assert.equal(kindByAlias.get('W'), 'client');
  assert.equal(kindByAlias.get('A'), 'service');
  assert.equal(kindByAlias.get('D'), 'database');
  assert.equal(kindByAlias.get('C'), 'cache');
  assert.equal(kindByAlias.get('Q'), 'queue');
  assert.equal(kindByAlias.get('S'), 'storage');
  assert.equal(kindByAlias.has('BAD'), false);
  assert.equal(warnings.length, 1);
});

test('buildSchematicNode emits valid closed polygons and collision-free IDs for every schematic kind', () => {
  const schematicKinds = [
    'database',
    'cache',
    'queue',
    'storage',
    'cdn',
    'worker',
    'client',
    'external',
  ];

  for (const compact of [false, true]) {
    for (const kind of schematicKinds) {
      const anchor = {
        id: `el_${kind}_${compact ? 'c' : 'f'}`,
        type: 'rectangle',
        x: 100,
        y: 200,
        width: compact ? 160 : 220,
        height: compact ? 64 : 150,
        roughness: 0,
        groupIds: [],
        frameId: null,
        customData: { mcpDiagramId: 'diag1', mcpNodeId: 'N1' },
      };

      const built = buildSchematicNode(anchor, kind, { compact });
      assert.ok(built, `expected geometry for ${kind} (compact=${compact})`);
      assert.ok(built.underlay.length >= 1, `expected underlay shapes for ${kind}`);
      assert.equal(built.anchorPatch.strokeColor, 'transparent');
      assert.equal(built.anchorPatch.backgroundColor, 'transparent');
      assert.equal(built.groupId, `sym_${anchor.id}`);

      const ids = new Set();
      for (const el of built.underlay) {
        assert.equal(el.type, 'line');
        assert.ok(!ids.has(el.id), `duplicate schematic id ${el.id}`);
        ids.add(el.id);
        assert.ok(el.id.startsWith(`${anchor.id}__`));
        assert.ok(el.groupIds.includes(built.groupId));
        assert.equal(el.customData.mcpDiagramId, 'diag1');
        assert.deepEqual(el.points[0], [0, 0]);
        if (el.polygon) {
          const last = el.points[el.points.length - 1];
          assert.ok(Math.abs(last[0]) < 0.01 && Math.abs(last[1]) < 0.01, `${el.id} must close`);
        }
        // All vertices must stay inside anchor bounds (tolerance 1px for rounding)
        for (const [px, py] of el.points) {
          const ax = el.x + px;
          const ay = el.y + py;
          assert.ok(ax >= anchor.x - 1 && ax <= anchor.x + anchor.width + 1, `${el.id} x out of bounds`);
          assert.ok(ay >= anchor.y - 1 && ay <= anchor.y + anchor.height + 1, `${el.id} y out of bounds`);
        }
      }
    }
  }
});

test('enhanceFlowchartScene restores semantic IDs, binds groups, colors edges, and orders indices', () => {
  const spec = {
    title: 'Orders',
    direction: 'RIGHT',
    nodes: [
      { id: 'APP-01', kind: 'service', label: 'API' },
      { id: 'DB-01', kind: 'database', label: 'Postgres' },
    ],
    edges: [
      { from: 'APP-01', to: 'DB-01', label: '1 Save', kind: 'success', endArrowhead: 'bar' },
    ],
  };
  const compiled = buildMermaidFromSpec(spec);

  const rawScene = {
    type: 'excalidraw',
    version: 2,
    elements: [
      {
        id: 'rect_api',
        type: 'rectangle',
        x: 0,
        y: 0,
        width: 180,
        height: 90,
        roughness: 0,
        groupIds: [],
        boundElements: [{ id: 'txt_api', type: 'text' }, { id: 'arr_1', type: 'arrow' }],
        customData: { mcpDiagramId: 'd1', mcpNodeId: 'n0', mcpDiagram: { tool: 'create_mermaid_diagram' } },
      },
      {
        id: 'txt_api',
        type: 'text',
        containerId: 'rect_api',
        text: 'API',
        groupIds: [],
      },
      {
        id: 'rect_db',
        type: 'rectangle',
        x: 300,
        y: 0,
        width: 200,
        height: 140,
        roughness: 0,
        groupIds: [],
        boundElements: [{ id: 'txt_db', type: 'text' }, { id: 'arr_1', type: 'arrow' }],
        customData: { mcpDiagramId: 'd1', mcpNodeId: 'n1' },
      },
      {
        id: 'txt_db',
        type: 'text',
        containerId: 'rect_db',
        text: ' \nPostgres',
        groupIds: [],
      },
      {
        id: 'arr_1',
        type: 'arrow',
        strokeColor: '#1e1e1e',
        startBinding: { elementId: 'rect_api' },
        endBinding: { elementId: 'rect_db' },
        boundElements: [{ id: 'arr_lbl', type: 'text' }],
      },
      {
        id: 'arr_lbl',
        type: 'text',
        containerId: 'arr_1',
        strokeColor: '#1e1e1e',
        text: '1 Save',
      },
    ],
  };

  const enhanced = enhanceFlowchartScene(rawScene, spec, compiled);
  const byId = new Map(enhanced.elements.map((e) => [e.id, e]));

  assert.equal(byId.get('rect_api').customData.mcpNodeId, 'APP-01');
  assert.equal(byId.get('rect_api').customData.mcpDiagram.tool, 'create_diagram');
  assert.equal(byId.get('rect_db').customData.mcpNodeId, 'DB-01');
  assert.equal(byId.get('rect_db').strokeColor, 'transparent');
  assert.ok(byId.get('rect_db').groupIds.includes('sym_rect_db'));
  assert.ok(byId.get('txt_db').groupIds.includes('sym_rect_db'));
  assert.ok(byId.has('rect_db__db_body'));
  assert.ok(byId.has('rect_db__db_lid'));

  // Underlay must precede anchor and bound text in array and fractional index order
  const bodyIdx = enhanced.elements.findIndex((e) => e.id === 'rect_db__db_body');
  const anchorIdx = enhanced.elements.findIndex((e) => e.id === 'rect_db');
  const txtIdx = enhanced.elements.findIndex((e) => e.id === 'txt_db');
  assert.ok(bodyIdx < anchorIdx && anchorIdx < txtIdx);

  // Arrow retains exact bindings and gets edge.kind color + arrowhead
  assert.equal(byId.get('arr_1').startBinding.elementId, 'rect_api');
  assert.equal(byId.get('arr_1').endBinding.elementId, 'rect_db');
  assert.equal(byId.get('arr_1').strokeColor, PALETTES.database.stroke);
  assert.equal(byId.get('arr_1').endArrowhead, 'bar');
  assert.equal(byId.get('arr_lbl').strokeColor, PALETTES.database.stroke);

  // Indices strictly ascending
  for (let i = 1; i < enhanced.elements.length; i++) {
    assert.ok(enhanced.elements[i - 1].index < enhanced.elements[i].index);
  }
});

test('enhanceMermaidScene keeps sequence lifeline edges anchored while styling top & bottom headers', () => {
  const rawScene = {
    type: 'excalidraw',
    version: 2,
    elements: [
      {
        id: 'd_top',
        type: 'rectangle',
        x: 200,
        y: 0,
        width: 160,
        height: 50,
        groupIds: [],
        boundElements: [{ id: 'd_top_t', type: 'text' }],
        customData: { mcpDiagramId: 's1', mcpNodeId: 'D-top' },
      },
      {
        id: 'd_top_t',
        type: 'text',
        containerId: 'd_top',
        x: 210,
        y: 12,
        width: 140,
        height: 25,
        groupIds: [],
      },
      {
        id: 'd_bot',
        type: 'rectangle',
        x: 200,
        y: 400,
        width: 160,
        height: 50,
        groupIds: [],
        boundElements: [{ id: 'd_bot_t', type: 'text' }],
        customData: { mcpDiagramId: 's1', mcpNodeId: 'D-bottom' },
      },
      {
        id: 'd_bot_t',
        type: 'text',
        containerId: 'd_bot',
        x: 210,
        y: 412,
        width: 140,
        height: 25,
        groupIds: [],
      },
    ],
  };

  const enhanced = enhanceMermaidScene(rawScene, new Map([['D', 'database']]));
  const byId = new Map(enhanced.elements.map((e) => [e.id, e]));

  // Top box grows upward so bottom edge stays fixed at lifeline start y=50
  assert.equal(byId.get('d_top').y + byId.get('d_top').height, 50);
  // Bottom box grows downward so top edge stays fixed at lifeline end y=400
  assert.equal(byId.get('d_bot').y, 400);
  assert.ok(byId.has('d_top__db_lid'));
  assert.ok(byId.has('d_bot__db_lid'));
});

test('assignFractionalIndices produces strictly ascending keys across bucket sizes', () => {
  for (const count of [5, 70]) {
    const els = Array.from({ length: count }, (_, i) => ({ id: `e${i}` }));
    const out = assignFractionalIndices(els);
    for (let i = 1; i < out.length; i++) {
      assert.ok(out[i - 1].index < out[i].index, `${out[i - 1].index} < ${out[i].index}`);
    }
  }
});
