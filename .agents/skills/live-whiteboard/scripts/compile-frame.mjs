#!/usr/bin/env node
/**
 * Compile a JSON diagram spec (`specs/*.json`) or Mermaid file (`specs/*.mmd`)
 * into a checked `.excalidraw` scene with schematic architecture shapes
 * (databases as 3D cylinders, caches as chamfered lightning nodes, queues as
 * 3D horizontal pipes, object storage as bucket/folder cards, CDN/gateways as
 * hexagons, workers as framed boxes, clients as browser windows, external
 * systems as dashed cards with external-link marks).
 *
 * Usage:
 *   node compile-frame.mjs <input.json|input.mmd> --out <output.excalidraw> [options]
 *
 * Options:
 *   --out <file>          Output .excalidraw path (default: <stem>.excalidraw)
 *   --style <style>       clean (default) or excalidraw
 *   --render <file.png>   Also render PNG via @excalidraw/cli render
 *   --theme <light|dark>  Theme for --render (default: light)
 *   --scale <n>           PNG scale multiplier (default: 2)
 *   --max-width <px>      Max PNG width (default: 1536)
 *   --max-height <px>     Max PNG height (default: 1536)
 *   --no-check            Skip @excalidraw/cli check --strict
 *   -h, --help            Show help
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  EDGE_COLORS,
  assignFractionalIndices,
  buildSchematicNode,
  mermaidNodeSpec,
  normalizeKind,
} from './shapes.mjs';

function printHelp() {
  console.log(`Usage:
  node compile-frame.mjs <spec.json|diagram.mmd> --out <frame.excalidraw> [options]

Options:
  --out <file>          Output .excalidraw file (default: <input-stem>.excalidraw)
  --style <style>       clean (default) or excalidraw
  --render <file.png>   Render a PNG preview from the checked scene
  --theme <light|dark>  Theme for --render (default: light)
  --scale <n>           Scale for --render (default: 2)
  --max-width <px>      Max PNG width (default: 1536)
  --max-height <px>     Max PNG height (default: 1536)
  --no-check            Skip @excalidraw/cli check --strict
  -h, --help            Show this help

Supported node kinds (aliases normalized automatically):
  database (db, sql)            3D vertical cylinder (green)
  cache (kv, redis)             Chamfered memory card + lightning bolt (orange)
  queue (broker, mq, stream)    3D horizontal pipe + queued slots (yellow)
  storage (bucket, blob, s3)    Object storage folder-tab + bucket icon (teal)
  cdn (edge, gateway, lb, waf)  6-sided network hexagon (indigo)
  worker (consumer, job, cron)  Framed double-rail process box (deep blue)
  service (api, app)            Clean rounded box (sky blue)
  client (browser, web, user)   Browser window frame with titlebar dots (cyan)
  external (saas, cloud)        Dashed external boundary card + link icon (pink)
  decision                      Diamond (yellow)
  terminal                      Stadium / pill (violet)
  warning                       Warning card (red)
  note                          Sticky note (cream)
  default                       Plain rounded box

Mermaid sequence diagrams:
  Add a standard comment anywhere in the .mmd file to style participants:
    %% kinds: W=client, A=service, D=database, C=cache, Q=queue, S=storage, E=cdn, K=worker, P=external`);
}

export function parseArgs(argv) {
  const args = {
    input: null,
    out: null,
    style: null,
    render: null,
    theme: 'light',
    scale: '2',
    maxWidth: '1536',
    maxHeight: '1536',
    check: true,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') {
      args.help = true;
    } else if (a === '--out') {
      args.out = argv[++i];
    } else if (a === '--style') {
      args.style = argv[++i];
    } else if (a === '--render') {
      args.render = argv[++i];
    } else if (a === '--theme') {
      args.theme = argv[++i];
    } else if (a === '--scale') {
      args.scale = argv[++i];
    } else if (a === '--max-width') {
      args.maxWidth = argv[++i];
    } else if (a === '--max-height') {
      args.maxHeight = argv[++i];
    } else if (a === '--no-check') {
      args.check = false;
    } else if (a.startsWith('-')) {
      throw new Error(`Unknown option: ${a}`);
    } else if (!args.input) {
      args.input = a;
    } else {
      throw new Error(`Unexpected positional argument: ${a}`);
    }
  }
  return args;
}

function escapeMermaidLabel(str) {
  return `"${String(str)
    .replace(/#/g, '#35;')
    .replace(/"/g, '#quot;')
    .replace(/</g, '#lt;')
    .replace(/\r?\n/g, '<br>')}"`;
}

/**
 * Translate a JSON diagram spec into a Mermaid flowchart plus lookup tables.
 */
export function buildMermaidFromSpec(spec) {
  if (!spec || typeof spec !== 'object' || !Array.isArray(spec.nodes)) {
    throw new Error('Diagram spec must be a JSON object with a "nodes" array.');
  }

  const warnings = [];
  const mermaidIdByNodeId = new Map();
  const nodeIdByMermaidId = new Map();
  const kindByNodeId = new Map();

  for (let i = 0; i < spec.nodes.length; i++) {
    const node = spec.nodes[i];
    if (!node || typeof node.id !== 'string' || !node.id) {
      throw new Error(`nodes[${i}] must have a non-empty string "id".`);
    }
    if (mermaidIdByNodeId.has(node.id)) {
      warnings.push(`Duplicate node id "${node.id}"; later entry overwrites lookup.`);
    }
    const mid = `n${i}`;
    mermaidIdByNodeId.set(node.id, mid);
    nodeIdByMermaidId.set(mid, node.id);

    const kind = normalizeKind(node.kind);
    if (!kind) {
      warnings.push(
        `Node "${node.id}" has unknown kind "${node.kind}"; falling back to "default".`,
      );
      kindByNodeId.set(node.id, 'default');
    } else {
      kindByNodeId.set(node.id, kind);
    }
  }

  const groups = Array.isArray(spec.groups) ? spec.groups : [];
  const mermaidIdByGroupId = new Map();
  const groupIdByMermaidId = new Map();
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const gid = `g${i}`;
    mermaidIdByGroupId.set(g.id, gid);
    groupIdByMermaidId.set(gid, g.id);
  }

  const lines = [];
  if (spec.title && String(spec.title).trim()) {
    const titleLines = String(spec.title).split(/\r?\n/);
    lines.push('---');
    lines.push('title: |-');
    for (const tl of titleLines) {
      lines.push(`  ${tl}`);
    }
    lines.push('---');
  }
  lines.push(`flowchart ${spec.direction === 'RIGHT' ? 'LR' : 'TD'}`);
  const trailingClassLines = [];

  const emitNode = (node, indent = '') => {
    const mid = mermaidIdByNodeId.get(node.id);
    const kind = kindByNodeId.get(node.id) ?? 'default';
    const { nodeLine, classLine } = mermaidNodeSpec(mid, node.label ?? node.id, kind);
    lines.push(`${indent}${nodeLine}`);
    if (classLine) trailingClassLines.push(classLine);
  };

  for (const g of groups) {
    const members = spec.nodes.filter((n) => n.group === g.id);
    if (!members.length) {
      warnings.push(`Skipped group "${g.id}" because no node references it.`);
      continue;
    }
    lines.push(`subgraph ${mermaidIdByGroupId.get(g.id)}[${escapeMermaidLabel(g.label || ' ')}]`);
    for (const m of members) emitNode(m, '  ');
    lines.push('end');
  }

  for (const node of spec.nodes) {
    if (node.group && mermaidIdByGroupId.has(node.group)) continue;
    if (node.group) {
      warnings.push(
        `Node "${node.id}" references unknown group "${node.group}"; placed outside any group.`,
      );
    }
    emitNode(node);
  }

  for (const cl of trailingClassLines) {
    lines.push(cl);
  }

  const edges = [];
  for (const edge of spec.edges ?? []) {
    const fromMid = mermaidIdByNodeId.get(edge.from);
    const toMid = mermaidIdByNodeId.get(edge.to);
    if (!fromMid || !toMid) {
      warnings.push(
        `Skipped edge ${edge.from}->${edge.to} because it references an unknown node id.`,
      );
      continue;
    }
    const dashed = edge.dashed === true || edge.style === 'dashed' || edge.strokeStyle === 'dashed';
    const arrow = dashed ? '-.->' : '-->';
    const lbl = edge.label ? `|${escapeMermaidLabel(edge.label)}|` : '';
    lines.push(`${fromMid} ${arrow}${lbl} ${toMid}`);
    edges.push({ fromMid, toMid, edge });
  }

  return {
    definition: lines.join('\n') + '\n',
    nodeIdByMermaidId,
    groupIdByMermaidId,
    kindByNodeId,
    edges,
    warnings,
  };
}

/**
 * Parse `%% kinds: A=service, D=database, C=cache` directives from a Mermaid file.
 */
export function parseMermaidKindDirectives(mmdText) {
  const map = new Map();
  const warnings = [];
  for (const line of mmdText.split(/\r?\n/)) {
    const match = line.match(/^\s*%%\s*kinds?\s*:\s*(.+)$/i);
    if (!match) continue;
    for (const pair of match[1].split(/[,;]+/)) {
      const trimmed = pair.trim();
      if (!trimmed) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const alias = trimmed.slice(0, eqIdx).trim();
      const rawKind = trimmed.slice(eqIdx + 1).trim();
      if (!alias || !rawKind) continue;
      const kind = normalizeKind(rawKind);
      if (!kind) {
        warnings.push(`Unknown kind "${rawKind}" for Mermaid participant/node "${alias}"; ignored.`);
      } else {
        map.set(alias, kind);
      }
    }
  }
  return { kindByAlias: map, warnings };
}

/**
 * Apply schematic node geometry, restore semantic IDs/metadata, and apply edge styling.
 */
export function enhanceFlowchartScene(scene, spec, compiled) {
  const elements = scene.elements.map((el) => ({ ...el }));
  const byId = new Map(elements.map((el) => [el.id, el]));

  // Map internal Mermaid ID (`n0`) -> Excalidraw element ID for edge lookup
  const excalIdByMermaidId = new Map();
  for (const el of elements) {
    const mid = el.customData?.mcpNodeId;
    if (mid && compiled.nodeIdByMermaidId.has(mid)) {
      excalIdByMermaidId.set(mid, el.id);
    }
  }

  // Restore original semantic node/group IDs and diagram source metadata
  for (const el of elements) {
    if (el.customData?.mcpNodeId) {
      const mid = el.customData.mcpNodeId;
      if (compiled.nodeIdByMermaidId.has(mid)) {
        el.customData = { ...el.customData, mcpNodeId: compiled.nodeIdByMermaidId.get(mid) };
      } else if (compiled.groupIdByMermaidId.has(mid)) {
        el.customData = { ...el.customData, mcpNodeId: compiled.groupIdByMermaidId.get(mid) };
      }
    }
    if (el.customData?.mcpDiagram) {
      el.customData = {
        ...el.customData,
        mcpDiagram: {
          ...el.customData.mcpDiagram,
          tool: 'create_diagram',
          input: spec,
        },
      };
    }
  }

  // Apply edge kind colors and arrowheads
  const usedArrowIds = new Set();
  for (const { fromMid, toMid, edge } of compiled.edges) {
    const fromExcalId = excalIdByMermaidId.get(fromMid);
    const toExcalId = excalIdByMermaidId.get(toMid);
    if (!fromExcalId || !toExcalId) continue;

    const arrow = elements.find(
      (el) =>
        el.type === 'arrow' &&
        !usedArrowIds.has(el.id) &&
        el.startBinding?.elementId === fromExcalId &&
        el.endBinding?.elementId === toExcalId,
    );
    if (!arrow) continue;
    usedArrowIds.add(arrow.id);

    if (edge.startArrowhead !== undefined) {
      arrow.startArrowhead = edge.startArrowhead === 'none' ? null : edge.startArrowhead;
    }
    if (edge.endArrowhead !== undefined) {
      arrow.endArrowhead = edge.endArrowhead === 'none' ? null : edge.endArrowhead;
    }
    const color = EDGE_COLORS[edge.kind ?? 'default'];
    if (color) {
      arrow.strokeColor = color;
      const lblRef = arrow.boundElements?.find((b) => b.type === 'text');
      const lblEl = lblRef && byId.get(lblRef.id);
      if (lblEl) {
        lblEl.strokeColor = color;
      }
    }
  }

  // Transform nodes into schematic geometry
  const textByContainerId = new Map();
  for (const el of elements) {
    if (el.type === 'text' && el.containerId) {
      textByContainerId.set(el.containerId, el);
    }
  }

  const outElements = [];
  const overlayByTextId = new Map();

  for (const el of elements) {
    const nodeId = el.customData?.mcpNodeId;
    const isGroup = nodeId && !compiled.kindByNodeId.has(nodeId);
    const kind = nodeId && !isGroup ? compiled.kindByNodeId.get(nodeId) : null;

    if (kind && (el.type === 'rectangle' || el.type === 'diamond' || el.type === 'ellipse')) {
      const built = buildSchematicNode(el, kind, { compact: false });
      if (built) {
        for (const u of built.underlay) outElements.push(u);
        Object.assign(el, built.anchorPatch);
        if (built.groupId) {
          el.groupIds = [...(el.groupIds ?? []), built.groupId];
          const boundText = textByContainerId.get(el.id);
          if (boundText) {
            boundText.groupIds = [...(boundText.groupIds ?? []), built.groupId];
            if (built.overlay.length) {
              overlayByTextId.set(boundText.id, built.overlay);
            }
          }
        }
        outElements.push(el);
        if (!textByContainerId.has(el.id) && built.overlay.length) {
          for (const o of built.overlay) outElements.push(o);
        }
        continue;
      }
    }

    outElements.push(el);
    const pendingOverlay = overlayByTextId.get(el.id);
    if (pendingOverlay) {
      for (const o of pendingOverlay) outElements.push(o);
    }
  }

  return {
    ...scene,
    elements: assignFractionalIndices(outElements),
  };
}

/**
 * Apply schematic styling to a Mermaid sequence or flowchart scene when `%% kinds:` is present.
 */
export function enhanceMermaidScene(scene, kindByAlias) {
  if (!kindByAlias.size) return scene;

  const elements = scene.elements.map((el) => ({ ...el }));
  const textByContainerId = new Map();
  for (const el of elements) {
    if (el.type === 'text' && el.containerId) {
      textByContainerId.set(el.containerId, el);
    }
  }

  const outElements = [];
  for (const el of elements) {
    const rawId = el.customData?.mcpNodeId;
    if (!rawId || (el.type !== 'rectangle' && el.type !== 'diamond' && el.type !== 'ellipse')) {
      outElements.push(el);
      continue;
    }

    // Match sequence participant `<alias>-top` / `<alias>-bottom` or flowchart `<alias>`
    let alias = rawId;
    let seqPos = null;
    if (rawId.endsWith('-top')) {
      alias = rawId.slice(0, -4);
      seqPos = 'top';
    } else if (rawId.endsWith('-bottom')) {
      alias = rawId.slice(0, -7);
      seqPos = 'bottom';
    }

    const kind = kindByAlias.get(alias);
    if (!kind) {
      outElements.push(el);
      continue;
    }

    const compact = seqPos !== null;
    if (compact) {
      // Give sequence participant boxes breathing room away from lifelines (never shifts lifeline anchors)
      const hasTopHeader =
        kind === 'database' || kind === 'cache' || kind === 'storage' || kind === 'client';
      const extraH = hasTopHeader ? 14 : 6;
      const extraW = kind === 'cdn' || kind === 'queue' ? 18 : kind === 'worker' ? 12 : 0;
      if (seqPos === 'top') {
        el.y -= extraH;
        el.height += extraH;
      } else {
        el.height += extraH;
      }
      if (extraW > 0) {
        el.x -= extraW / 2;
        el.width += extraW;
      }
      const boundText = textByContainerId.get(el.id);
      if (boundText) {
        const topBias = hasTopHeader ? 5 : 0;
        boundText.y = el.y + (el.height - boundText.height) / 2 + topBias;
        if (extraW > 0) {
          boundText.x = el.x + (el.width - boundText.width) / 2;
        }
      }
    }

    const built = buildSchematicNode(el, kind, { compact });
    if (!built) {
      outElements.push(el);
      continue;
    }

    for (const u of built.underlay) outElements.push(u);
    Object.assign(el, built.anchorPatch);
    if (built.groupId) {
      el.groupIds = [...(el.groupIds ?? []), built.groupId];
      const boundText = textByContainerId.get(el.id);
      if (boundText) {
        boundText.groupIds = [...(boundText.groupIds ?? []), built.groupId];
      }
    }
    outElements.push(el);
    for (const o of built.overlay) outElements.push(o);
  }

  return {
    ...scene,
    elements: assignFractionalIndices(outElements),
  };
}

function runExcalidrawCli(cliArgs) {
  try {
    return execFileSync('npx', ['-y', '@excalidraw/cli', ...cliArgs], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (err) {
    const stderr = err.stderr ? String(err.stderr).trim() : '';
    const stdout = err.stdout ? String(err.stdout).trim() : '';
    const detail = [stderr, stdout].filter(Boolean).join('\n');
    throw new Error(`@excalidraw/cli ${cliArgs[0]} failed (exit ${err.status ?? 1}):\n${detail}`);
  }
}

export function compileFrame(args) {
  if (!args.input) {
    throw new Error('Missing input file. Pass a .json diagram spec or .mmd Mermaid file.');
  }
  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const ext = path.extname(inputPath).toLowerCase();
  const stem = path.basename(inputPath, ext);
  const outPath = path.resolve(args.out ?? `${stem}.excalidraw`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sdh-whiteboard-'));
  const warnings = [];

  try {
    const rawScenePath = path.join(tmpDir, 'raw.excalidraw');
    let enhanced;

    if (ext === '.json') {
      const spec = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
      const compiled = buildMermaidFromSpec(spec);
      warnings.push(...compiled.warnings);

      const mmdPath = path.join(tmpDir, 'spec.mmd');
      fs.writeFileSync(mmdPath, compiled.definition, 'utf8');

      const style = args.style ?? spec.style ?? 'clean';
      const cliArgs = ['mermaid', mmdPath, '--out', rawScenePath, '--style', style];
      if (typeof spec.nodeSpacing === 'number') {
        cliArgs.push('--node-spacing', String(spec.nodeSpacing));
      }
      if (typeof spec.layerSpacing === 'number') {
        cliArgs.push('--rank-spacing', String(spec.layerSpacing));
      }

      runExcalidrawCli(cliArgs);
      const rawScene = JSON.parse(fs.readFileSync(rawScenePath, 'utf8'));
      enhanced = enhanceFlowchartScene(rawScene, spec, compiled);
    } else if (ext === '.mmd' || ext === '.mermaid') {
      const mmdText = fs.readFileSync(inputPath, 'utf8');
      const { kindByAlias, warnings: dirWarnings } = parseMermaidKindDirectives(mmdText);
      warnings.push(...dirWarnings);

      const style = args.style ?? 'clean';
      runExcalidrawCli(['mermaid', inputPath, '--out', rawScenePath, '--style', style]);
      const rawScene = JSON.parse(fs.readFileSync(rawScenePath, 'utf8'));
      enhanced = enhanceMermaidScene(rawScene, kindByAlias);
    } else {
      throw new Error(`Unsupported input extension "${ext}". Expected .json or .mmd.`);
    }

    // Write to temp file first so failed strict check never clobbers a last-good scene
    const candidatePath = path.join(tmpDir, 'candidate.excalidraw');
    fs.writeFileSync(candidatePath, JSON.stringify(enhanced, null, 2) + '\n', 'utf8');

    let checkResult = null;
    if (args.check) {
      const checkStdout = runExcalidrawCli(['check', candidatePath, '--strict']);
      try {
        checkResult = JSON.parse(checkStdout);
      } catch {
        checkResult = { raw: checkStdout.trim() };
      }
    }

    fs.copyFileSync(candidatePath, outPath);

    let renderPath = null;
    if (args.render) {
      renderPath = path.resolve(args.render);
      fs.mkdirSync(path.dirname(renderPath), { recursive: true });
      runExcalidrawCli([
        'render',
        outPath,
        '--out',
        renderPath,
        '--scale',
        String(args.scale),
        '--max-width',
        String(args.maxWidth),
        '--max-height',
        String(args.maxHeight),
        '--theme',
        args.theme,
      ]);
    }

    for (const w of warnings) {
      process.stderr.write(`Warning: ${w}\n`);
    }

    return {
      input: inputPath,
      out: outPath,
      elements: enhanced.elements.length,
      checked: args.check,
      layoutIssues: checkResult?.issues ?? [],
      rendered: renderPath,
      warnings,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      printHelp();
      process.exit(0);
    }
    const result = compileFrame(args);
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    process.stderr.write(`${err.message}\n`);
    process.exit(1);
  }
}
