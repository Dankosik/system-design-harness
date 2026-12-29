import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { execFileSync, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';
import { hash, root } from './snapshot.mjs';
import { assignFractionalIndices } from '../.agents/skills/live-whiteboard/scripts/shapes.mjs';

const bin = (tool) => path.join(root, 'node_modules', '.bin', tool);
const gap = 160;

function bounds(elements) {
  const box = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
  for (const e of elements) {
    const { x, y, width: w, height: h, angle = 0 } = e;
    if (![x, y, w, h, angle].every(Number.isFinite)) throw Error('Invalid geometry for ' + e.id);
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const points = e.points ?? [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h],
    ];
    for (const [px, py] of points) {
      const u = x + w / 2 + c * (px - w / 2) - s * (py - h / 2);
      const v = y + h / 2 + s * (px - w / 2) + c * (py - h / 2);
      box.l = Math.min(box.l, u);
      box.r = Math.max(box.r, u);
      box.t = Math.min(box.t, v);
      box.b = Math.max(box.b, v);
    }
  }
  return { ...box, width: box.r - box.l, height: box.b - box.t };
}

// Compare the fit of each column count on a landscape viewport. Preserve
// reading order while placing the next frame in the shortest column.
function positions(boxes) {
  let best,
    scale = Infinity;
  for (let count = 1; count <= boxes.length; count++) {
    const columns = Array.from({ length: count }, () => ({ height: 0, width: 0 }));
    const placements = boxes.map((box) => {
      const col = columns.reduce((a, b) => (a.height <= b.height ? a : b));
      const y = col.height;
      col.height += box.height + gap;
      col.width = Math.max(col.width, box.width);
      return { col, y };
    });
    let width = 0;
    for (const col of columns) {
      col.x = width;
      width += col.width + gap;
    }
    const size = Math.max((width * 9) / 16, ...columns.map((c) => c.height));
    if (size < scale) {
      scale = size;
      best = placements.map(({ col, y }) => ({ x: col.x, y }));
    }
  }
  return best;
}

// Translate whole diagrams. Bindings and groups are local to the original scene.
export function overview(views) {
  const boxes = views.map((v) => bounds(v.scene.elements));
  const offsets = positions(boxes);
  const all = [],
    files = Object.create(null),
    layout = [];
  for (const [i, { frame, scene }] of views.entries()) {
    const b = boxes[i];
    const { x, y } = offsets[i];
    const prefix = (id) => (id == null ? id : 'v' + i + '_' + id);
    for (const e of structuredClone(scene.elements)) {
      e.id = prefix(e.id);
      e.x += x - b.l;
      e.y += y - b.t;
      for (const key of ['containerId', 'frameId', 'startElementId', 'endElementId']) {
        if (e[key]) e[key] = prefix(e[key]);
      }
      for (const bind of [e.startBinding, e.endBinding]) if (bind) bind.elementId = prefix(bind.elementId);
      for (const ref of e.boundElements ?? []) ref.id = prefix(ref.id);
      if (e.groupIds) e.groupIds = e.groupIds.map(prefix);
      if (e.link?.startsWith('#') && scene.elements.some((item) => '#' + item.id === e.link)) {
        e.link = '#' + prefix(e.link.slice(1));
      }
      all.push(e);
    }
    for (const [id, file] of Object.entries(scene.files ?? {})) {
      if (Object.hasOwn(files, id) && files[id].dataURL !== file.dataURL)
        throw Error('Conflicting image ' + id);
      files[id] = file;
    }
    layout.push({ frame, x, y, width: b.width, height: b.height });
  }
  return {
    layout,
    scene: {
      type: 'excalidraw',
      version: 2,
      source: 'system-design-harness',
      elements: assignFractionalIndices(all),
      files,
      appState: { viewBackgroundColor: '#ffffff', gridSize: null },
    },
  };
}

function prepare(ctx, frame) {
  const dir = path.join(ctx.dir, '02-architecture');
  if (fs.realpathSync(dir) !== dir) throw Error('Expected local architecture directory');
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.excalidraw'))
    .map((e) => path.parse(e.name).name)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (!entries.length || (frame && !entries.includes(frame)))
    throw Error('Select a frame: ' + entries.join(', '));
  const views = (frame ? [frame] : entries).map((id) => {
    const scene = JSON.parse(fs.readFileSync(path.join(dir, id + '.excalidraw')));
    const ids = new Set(scene.elements.map((e) => e.id));
    if (
      !scene.elements.length ||
      ids.size !== scene.elements.length ||
      ids.has(undefined) ||
      !scene.elements.some((e) => !e.isDeleted && e.text?.includes('[' + id + ']'))
    ) {
      throw Error('Expected unique elements and a visible [' + id + '] title');
    }
    return { frame: id, scene };
  });
  const result = frame ? { scene: views[0].scene } : overview(views);
  const target = path.join(ctx.state, frame ? 'frame.excalidraw' : 'overview.excalidraw');
  const temp = path.join(ctx.state, 'pending.excalidraw');
  fs.writeFileSync(temp, JSON.stringify(result.scene));
  execFileSync(bin('excalidraw'), ['check', temp, '--strict'], { stdio: ['ignore', 'pipe', 'inherit'] });
  fs.renameSync(temp, target);
  return { ...result, frames: views.map((v) => v.frame), target };
}

async function freePort() {
  const probe = net.createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

async function request(url, route, options = {}) {
  const response = await fetch(url + route, {
    ...options,
    headers: { connection: 'close', ...options.headers },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error('Canvas HTTP ' + response.status);
  return response.json();
}

function canvas(ctx, url, ...args) {
  const stdout = execFileSync(bin('mcp-excalidraw-server'), ['--url', url, ...args], {
    cwd: ctx.state,
    encoding: 'utf8',
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      EXCALIDRAW_DATA_DIR: path.join(ctx.state, 'canvas'),
      EXCALIDRAW_NO_AUTOSTART: '1',
      LOG_FILE_PATH: path.join(ctx.state, 'board.log'),
    },
  });
  return JSON.parse(stdout);
}

async function health({ url, pid }) {
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) throw Error('Expected loopback canvas');
  const h = await request(url, '/health');
  if (h.service !== 'mcp-excalidraw-canvas' || h.pid !== pid) throw Error('Foreign board on saved port');
  return h;
}

// Durable canvas storage sorts object keys on reload. Preserve array order.
const fingerprint = (elements) =>
  hash(
    JSON.stringify(elements, (_, v) =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((key) => [key, v[key]]),
          )
        : v,
    ),
  );

export async function board(ctx, command, frame) {
  fs.mkdirSync(ctx.state, { recursive: true, mode: 0o700 });
  const file = path.join(ctx.state, 'board.json');
  const write = (data) => fs.writeFileSync(file, JSON.stringify(data), { mode: 0o600 });
  const saved = fs.existsSync(file) && JSON.parse(fs.readFileSync(file));
  let session = saved;
  if (saved) {
    try {
      await health(saved);
    } catch (error) {
      if (error.cause?.code !== 'ECONNREFUSED') throw error;
      session = null;
    }
  }
  if (command === 'board-stop') {
    if (!session) return { stopped: false, reason: 'No active session' };
    return canvas(ctx, session.url, 'stop');
  }
  if (command === 'board-status' && !session) return { running: false };
  if (command === 'board-show' && !frame) throw Error('Set FRAME to the scene stem');
  const drawing = ['board-show', 'board-overview'].includes(command)
    ? prepare(ctx, command === 'board-show' ? frame : null)
    : null;
  if (!session) {
    const url = 'http://127.0.0.1:' + (await freePort());
    const result = canvas(ctx, url, 'start');
    if (!result.spawned || !result.pid) throw Error('Cannot establish a dedicated canvas');
    session = { url, pid: result.pid, fingerprint: saved?.fingerprint, frames: saved?.frames };
    await health(session);
    write(session);
  }
  const { url } = session;
  const read = async () => (await request(url, '/api/elements')).elements;
  if (drawing) {
    await health(session);
    const current = await read();
    if ((current.length || session.fingerprint) && session.fingerprint !== fingerprint(current)) {
      throw Error('Unrecognized canvas edits. Preserve them and obtain approval before replacing. ' + url);
    }
    canvas(ctx, url, 'import', drawing.target, '--replace');
    const actual = await read();
    const byId = new Map(actual.map((e) => [e.id, e]));
    if (
      actual.length !== drawing.scene.elements.length ||
      drawing.scene.elements.some(
        (e) => !byId.has(e.id) || (e.type === 'text' && byId.get(e.id).text !== e.text),
      )
    ) {
      throw Error('Canvas readback differs from the checked scene. Inspect ' + url);
    }
    session.frames = drawing.frames;
    session.fingerprint = fingerprint(actual);
    write(session);
  }
  let opened = false,
    viewport = 'unchanged';
  let h = await health(session);
  if ((command === 'board' || drawing) && !h.websocket_clients && process.env.OPEN !== '0') {
    opened = spawnSync(process.platform === 'darwin' ? 'open' : 'xdg-open', [url]).status === 0;
    const deadline = Date.now() + 5000;
    while (opened && !h.websocket_clients && Date.now() < deadline) {
      await wait(200);
      h = await health(session);
    }
  }
  if (h.websocket_clients && (drawing || opened) && h.elements_count) {
    try {
      await request(url, '/api/viewport', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ scrollToContent: true, viewportZoomFactor: 0.9 }),
      });
      viewport = 'fit requested';
    } catch (e) {
      viewport = 'Fit failed: ' + e.message;
    }
  }
  const elements = await read();
  const matches = fingerprint(elements) === session.fingerprint;
  return {
    url,
    opened,
    viewport,
    running: true,
    elements: elements.length,
    frames: matches ? session.frames : [],
    changed: !matches && !!elements.length,
    browserClients: h.websocket_clients,
    displayVerified: false,
    scene: drawing?.target,
    layout: drawing?.layout,
  };
}
