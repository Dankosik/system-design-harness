/**
 * Schematic Excalidraw shapes for system-design-harness.
 *
 * Pure geometry and style definitions with zero external dependencies.
 * Every schematic graphic is built from native Excalidraw `line` elements
 * grouped with the layout anchor rectangle so:
 *  - All elbow arrow bindings (`startBinding`/`endBinding`) remain intact.
 *  - Bound text stays editable inside the node and passes `@excalidraw/cli check --strict`.
 *  - Shapes invert cleanly in Excalidraw dark mode and render crisply in light PNG exports.
 */

export const KIND_ALIASES = Object.freeze({
  default: 'default',
  service: 'service',
  api: 'service',
  app: 'service',
  worker: 'worker',
  consumer: 'worker',
  job: 'worker',
  cron: 'worker',
  sandbox: 'worker',
  database: 'database',
  db: 'database',
  sql: 'database',
  cache: 'cache',
  kv: 'cache',
  redis: 'cache',
  queue: 'queue',
  broker: 'queue',
  mq: 'queue',
  stream: 'queue',
  topic: 'queue',
  storage: 'storage',
  bucket: 'storage',
  blob: 'storage',
  s3: 'storage',
  object_storage: 'storage',
  cdn: 'cdn',
  edge: 'cdn',
  gateway: 'cdn',
  lb: 'cdn',
  proxy: 'cdn',
  waf: 'cdn',
  router: 'cdn',
  client: 'client',
  browser: 'client',
  web: 'client',
  mobile: 'client',
  actor: 'client',
  user: 'client',
  external: 'external',
  third_party: 'external',
  saas: 'external',
  cloud: 'external',
  decision: 'decision',
  terminal: 'terminal',
  warning: 'warning',
  note: 'note',
});

export const CANONICAL_KINDS = Object.freeze([
  'default',
  'service',
  'worker',
  'database',
  'cache',
  'queue',
  'storage',
  'cdn',
  'client',
  'external',
  'decision',
  'terminal',
  'warning',
  'note',
]);

export const PALETTES = Object.freeze({
  service:  { fill: '#a5d8ff', accent: '#d0ebff', stroke: '#1971c2' },
  worker:   { fill: '#a5d8ff', accent: '#74c0fc', stroke: '#1864ab' },
  database: { fill: '#b2f2bb', accent: '#d3f9d8', stroke: '#2f9e44' },
  cache:    { fill: '#ffd8a8', accent: '#fff4e6', stroke: '#d9480f' },
  queue:    { fill: '#ffec99', accent: '#fff9db', stroke: '#e67700' },
  storage:  { fill: '#c3fae8', accent: '#e6fcf5', stroke: '#099268' },
  cdn:      { fill: '#dbe4ff', accent: '#edf2ff', stroke: '#3b5bdb' },
  client:   { fill: '#99e9f2', accent: '#c5f6fa', stroke: '#0c8599' },
  external: { fill: '#fcc2d7', accent: '#ffdeeb', stroke: '#c2255c' },
  decision: { fill: '#ffec99', accent: '#fff9db', stroke: '#f08c00' },
  terminal: { fill: '#d0bfff', accent: '#e5dbff', stroke: '#7048e8' },
  warning:  { fill: '#ffc9c9', accent: '#ffe3e3', stroke: '#e03131' },
  note:     { fill: '#fff3bf', accent: '#ffe066', stroke: '#e67700' },
});

export const EDGE_COLORS = Object.freeze({
  default: undefined,
  success: '#2f9e44',
  failure: '#e03131',
  warning: '#f08c00',
  info: '#1971c2',
});

/**
 * Normalize a node `kind` string to its canonical kind.
 * Returns `null` when unknown so callers can warn clearly.
 */
export function normalizeKind(raw) {
  if (raw == null || raw === '') return 'default';
  const key = String(raw).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return KIND_ALIASES[key] ?? null;
}

/**
 * Return Mermaid flowchart syntax & Pele layout hint for a canonical kind.
 * Shapes are chosen so Pele allocates proper visual padding before layout:
 *  - `database`: `lin-cyl` + `labelType: "string"` + leading blank line gives generous top cap + bottom arc clearance without Markdown underscore stripping.
 *  - `queue`: `h-cyl` + `labelType: "string"` reserves horizontal padding on both pipe ends.
 *  - `cdn`: `{{...}}` hexagon reserves horizontal padding for angled sides.
 *  - `worker`: `[[...]]` subroutine reserves horizontal padding for side rails.
 *  - `cache`, `storage`, `client`, `external`: leading blank line reserves a clean top header strip.
 */
export function mermaidNodeSpec(mermaidId, rawLabel, canonicalKind) {
  const esc = (s) =>
    `"${String(s)
      .replace(/#/g, '#35;')
      .replace(/"/g, '#quot;')
      .replace(/</g, '#lt;')
      .replace(/\r?\n/g, '<br>')}"`;

  const withTopHeadroom = (s) => ` \n${s}`;

  switch (canonicalKind) {
    case 'database':
      return {
        nodeLine: `${mermaidId}@{ shape: lin-cyl, label: ${esc(withTopHeadroom(rawLabel))}, labelType: "string" }`,
        classLine: `class ${mermaidId} database`,
      };
    case 'storage':
      return {
        nodeLine: `${mermaidId}[${esc(withTopHeadroom(rawLabel))}]:::database`,
        classLine: null,
      };
    case 'queue':
      return {
        nodeLine: `${mermaidId}@{ shape: h-cyl, label: ${esc(rawLabel)}, labelType: "string" }`,
        classLine: `class ${mermaidId} queue`,
      };
    case 'cdn':
      return {
        nodeLine: `${mermaidId}{{${esc(rawLabel)}}}:::service`,
        classLine: null,
      };
    case 'worker':
      return {
        nodeLine: `${mermaidId}[[${esc(rawLabel)}]]:::service`,
        classLine: null,
      };
    case 'cache':
      return {
        nodeLine: `${mermaidId}[${esc(withTopHeadroom(rawLabel))}]:::queue`,
        classLine: null,
      };
    case 'client':
      return {
        nodeLine: `${mermaidId}(${esc(withTopHeadroom(rawLabel))}):::client`,
        classLine: null,
      };
    case 'external':
      return {
        nodeLine: `${mermaidId}(${esc(withTopHeadroom(rawLabel))}):::external`,
        classLine: null,
      };
    case 'note':
      return {
        nodeLine: `${mermaidId}[${esc(rawLabel)}]:::note`,
        classLine: null,
      };
    case 'decision':
      return {
        nodeLine: `${mermaidId}{${esc(rawLabel)}}`,
        classLine: null,
      };
    case 'terminal':
      return {
        nodeLine: `${mermaidId}([${esc(rawLabel)}])`,
        classLine: null,
      };
    case 'warning':
      return {
        nodeLine: `${mermaidId}(${esc(rawLabel)}):::warning`,
        classLine: null,
      };
    case 'service':
      return {
        nodeLine: `${mermaidId}(${esc(rawLabel)}):::service`,
        classLine: null,
      };
    default:
      return {
        nodeLine: `${mermaidId}(${esc(rawLabel)})`,
        classLine: null,
      };
  }
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round2 = (v) => Math.round(v * 100) / 100;

/** Deterministic positive 31-bit hash seed from a string. */
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 2147483646) + 1;
}

/** Sample points along an elliptical arc from angle a0 to a1 (inclusive). */
function arcPoints(cx, cy, rx, ry, a0, a1, steps = 16) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = a0 + ((a1 - a0) * i) / steps;
    pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
  }
  return pts;
}

/** Sample points around a rounded rectangle perimeter (closed). */
function roundedRectPoints(x, y, w, h, r, cornerSteps = 5) {
  const cr = Math.min(r, w / 2, h / 2);
  if (cr <= 0.5) {
    return [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
      [x, y],
    ];
  }
  const pts = [
    ...arcPoints(x + w - cr, y + cr, cr, cr, -Math.PI / 2, 0, cornerSteps),
    ...arcPoints(x + w - cr, y + h - cr, cr, cr, 0, Math.PI / 2, cornerSteps),
    ...arcPoints(x + cr, y + h - cr, cr, cr, Math.PI / 2, Math.PI, cornerSteps),
    ...arcPoints(x + cr, y + cr, cr, cr, Math.PI, (3 * Math.PI) / 2, cornerSteps),
  ];
  pts.push([...pts[0]]);
  return pts;
}

/**
 * Convert absolute canvas points `[[x, y], ...]` into an Excalidraw `line` element.
 * Origin `(x, y)` is placed at `absPoints[0]` so `points[0]` is `[0, 0]`,
 * matching Excalidraw's canonical linear-element representation.
 */
function makeLineElement(id, absPoints, opts) {
  const [x0, y0] = absPoints[0];
  const relPoints = absPoints.map(([px, py]) => [round2(px - x0), round2(py - y0)]);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [px, py] of relPoints) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const isClosed =
    opts.polygon === true ||
    (relPoints.length > 3 &&
      Math.abs(relPoints[0][0] - relPoints[relPoints.length - 1][0]) < 0.01 &&
      Math.abs(relPoints[0][1] - relPoints[relPoints.length - 1][1]) < 0.01);

  return {
    id,
    type: 'line',
    x: round2(x0),
    y: round2(y0),
    width: round2(maxX - minX),
    height: round2(maxY - minY),
    angle: 0,
    strokeColor: opts.strokeColor ?? '#1e1e1e',
    backgroundColor: opts.backgroundColor ?? 'transparent',
    fillStyle: opts.fillStyle ?? 'solid',
    strokeWidth: opts.strokeWidth ?? 2,
    strokeStyle: opts.strokeStyle ?? 'solid',
    roughness: opts.roughness ?? 0,
    opacity: opts.opacity ?? 100,
    groupIds: opts.groupIds ?? [],
    frameId: opts.frameId ?? null,
    index: 'a0',
    roundness: opts.roundness ?? null,
    seed: hashSeed(id),
    version: 1,
    versionNonce: hashSeed(`${id}:v`),
    isDeleted: false,
    boundElements: null,
    updated: opts.updated ?? Date.now(),
    created: opts.created ?? Date.now(),
    link: null,
    locked: false,
    customData: opts.customData ?? undefined,
    points: relPoints,
    startBinding: null,
    endBinding: null,
    startArrowhead: null,
    endArrowhead: null,
    polygon: isClosed,
  };
}

/** Build a small filled circle using a 12-point closed `line`. */
function makeDot(id, cx, cy, r, opts) {
  const pts = arcPoints(cx, cy, r, r, 0, Math.PI * 2, 12);
  pts[pts.length - 1] = [...pts[0]];
  return makeLineElement(id, pts, { ...opts, polygon: true });
}

/* ------------------------------------------------------------------ */
/* Per-kind schematic builders                                         */
/* ------------------------------------------------------------------ */

/**
 * Build schematic geometry for a node rectangle.
 *
 * Returns:
 *  - `underlay`: Excalidraw `line` elements placed BEHIND the anchor rectangle & text
 *  - `overlay`: Excalidraw `line` elements placed ABOVE the anchor (e.g. header marks)
 *  - `anchorPatch`: style overrides for the anchor rectangle itself
 *  - `groupId`: shared group ID applied to underlay, anchor, bound text, and overlay
 *
 * `compact` mode is used for sequence-diagram participant headers (~50–64px tall).
 */
export function buildSchematicNode(anchor, canonicalKind, { compact = false } = {}) {
  const palette = PALETTES[canonicalKind];
  if (!palette) {
    return null;
  }

  const { x, y, width: w, height: h } = anchor;
  const roughness = anchor.roughness ?? 0;
  const diagramId = anchor.customData?.mcpDiagramId;
  const baseCustom = {
    ...(diagramId ? { mcpDiagramId: diagramId } : {}),
    schematicFor: anchor.id,
    schematicKind: canonicalKind,
  };
  const groupId = `sym_${anchor.id}`;
  const groupIds = [...(anchor.groupIds ?? []), groupId];
  const common = {
    roughness,
    groupIds,
    frameId: anchor.frameId ?? null,
    updated: anchor.updated ?? Date.now(),
    created: anchor.created ?? Date.now(),
    customData: baseCustom,
  };

  const transparentAnchor = {
    strokeColor: 'transparent',
    backgroundColor: 'transparent',
    roundness: null,
  };

  const makeId = (part) => `${anchor.id}__${part}`;

  switch (canonicalKind) {
    /* ---- DATABASE: 3D Vertical Cylinder ---- */
    case 'database': {
      const ry = compact
        ? clamp(Math.round(h * 0.14), 6, 9)
        : clamp(Math.round(Math.min(w * 0.075, h * 0.13)), 11, 15);
      const rx = w / 2;
      const cx = x + rx;
      const topCy = y + ry;
      const botCy = y + h - ry;

      const bodyPts = [
        [x, topCy],
        [x, botCy],
        ...arcPoints(cx, botCy, rx, ry, Math.PI, 0, 18).slice(1),
        [x + w, topCy],
        ...arcPoints(cx, topCy, rx, ry, 0, -Math.PI, 18).slice(1),
      ];
      bodyPts[bodyPts.length - 1] = [...bodyPts[0]];

      const lidPts = arcPoints(cx, topCy, rx, ry, 0, Math.PI * 2, 24);
      lidPts[lidPts.length - 1] = [...lidPts[0]];

      const underlay = [
        makeLineElement(makeId('db_body'), bodyPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          polygon: true,
        }),
        makeLineElement(makeId('db_lid'), lidPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.accent,
          strokeWidth: 2,
          polygon: true,
        }),
      ];

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- CACHE: Chamfered Memory Card + Bold Vector Lightning Bolt ---- */
    case 'cache': {
      const cut = compact ? 9 : clamp(Math.round(Math.min(w, h) * 0.11), 12, 18);
      const octPts = [
        [x + cut, y],
        [x + w - cut, y],
        [x + w, y + cut],
        [x + w, y + h - cut],
        [x + w - cut, y + h],
        [x + cut, y + h],
        [x, y + h - cut],
        [x, y + cut],
        [x + cut, y],
      ];

      const underlay = [
        makeLineElement(makeId('cache_body'), octPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          polygon: true,
        }),
      ];

      if (!compact) {
        const barH = 26;
        const topStrip = [
          [x + cut, y],
          [x + w - cut, y],
          [x + w, y + cut],
          [x + w, y + barH],
          [x, y + barH],
          [x, y + cut],
          [x + cut, y],
        ];
        underlay.push(
          makeLineElement(makeId('cache_hdr'), topStrip, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.accent,
            strokeWidth: 1.5,
            polygon: true,
          }),
        );

        const bx = x + w / 2;
        const by = y + 4;
        const bh = 18;
        const boltPts = [
          [bx + 2, by],
          [bx - 6, by + bh * 0.56],
          [bx - 0.5, by + bh * 0.56],
          [bx - 2.5, by + bh],
          [bx + 6, by + bh * 0.42],
          [bx + 0.5, by + bh * 0.42],
          [bx + 2, by],
        ];
        underlay.push(
          makeLineElement(makeId('cache_bolt'), boltPts, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.stroke,
            strokeWidth: 1,
            polygon: true,
          }),
        );

        const tickY = y + barH / 2;
        const span = Math.min(34, Math.max(12, w * 0.18));
        underlay.push(
          makeLineElement(
            makeId('cache_tick_l'),
            [
              [bx - 14 - span, tickY],
              [bx - 14, tickY],
            ],
            { ...common, strokeColor: palette.stroke, strokeWidth: 1, strokeStyle: 'dashed', opacity: 55 },
          ),
          makeLineElement(
            makeId('cache_tick_r'),
            [
              [bx + 14, tickY],
              [bx + 14 + span, tickY],
            ],
            { ...common, strokeColor: palette.stroke, strokeWidth: 1, strokeStyle: 'dashed', opacity: 55 },
          ),
        );
      } else {
        const barH = 15;
        const topStrip = [
          [x + cut, y],
          [x + w - cut, y],
          [x + w, y + cut],
          [x + w, y + barH],
          [x, y + barH],
          [x, y + cut],
          [x + cut, y],
        ];
        const bx = x + w / 2;
        const by = y + 2;
        const boltPts = [
          [bx + 1.5, by],
          [bx - 4, by + 6.5],
          [bx - 0.5, by + 6.5],
          [bx - 1.5, by + 11.5],
          [bx + 4, by + 5],
          [bx + 0.5, by + 5],
          [bx + 1.5, by],
        ];
        underlay.push(
          makeLineElement(makeId('cache_hdr'), topStrip, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.accent,
            strokeWidth: 1,
            polygon: true,
          }),
          makeLineElement(makeId('cache_bolt'), boltPts, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.stroke,
            strokeWidth: 1,
            polygon: true,
          }),
        );
      }

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- QUEUE / BROKER: 3D Horizontal Cylinder (Pipe) with Message Slots ---- */
    case 'queue': {
      const rx = compact
        ? clamp(Math.round(h * 0.14), 6, 9)
        : clamp(Math.round(Math.min(h * 0.14, w * 0.075)), 9, 13);
      const ry = h / 2;
      const cy = y + ry;
      const leftCx = x + rx;
      const rightCx = x + w - rx;

      const bodyPts = [
        [leftCx, y],
        [rightCx, y],
        ...arcPoints(rightCx, cy, rx, ry, -Math.PI / 2, Math.PI / 2, 16).slice(1),
        [leftCx, y + h],
        ...arcPoints(leftCx, cy, rx, ry, Math.PI / 2, (3 * Math.PI) / 2, 16).slice(1),
      ];
      bodyPts[bodyPts.length - 1] = [...bodyPts[0]];

      const mouthPts = arcPoints(rightCx, cy, rx, ry, 0, Math.PI * 2, 22);
      mouthPts[mouthPts.length - 1] = [...mouthPts[0]];

      const underlay = [
        makeLineElement(makeId('q_body'), bodyPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          polygon: true,
        }),
        makeLineElement(makeId('q_mouth'), mouthPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.accent,
          strokeWidth: 2,
          polygon: true,
        }),
      ];

      if (!compact) {
        for (const [idx, offset] of [
          [1, 5],
          [2, 10],
        ]) {
          const ribPts = arcPoints(
            leftCx + offset,
            cy,
            Math.max(5, rx * 0.72),
            ry * 0.9,
            Math.PI * 0.57,
            Math.PI * 1.43,
            12,
          );
          underlay.push(
            makeLineElement(makeId(`q_rib_${idx}`), ribPts, {
              ...common,
              strokeColor: palette.stroke,
              backgroundColor: 'transparent',
              strokeWidth: 1,
              opacity: 55,
              polygon: false,
            }),
          );
        }
      }

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- OBJECT STORAGE / S3: Folder-Tab Storage Box + Mini 3D Bucket Icon ---- */
    case 'storage': {
      const r = compact ? 6 : 10;
      const bodyPts = roundedRectPoints(x, y, w, h, r, 5);
      const underlay = [
        makeLineElement(makeId('s3_body'), bodyPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          polygon: true,
        }),
      ];

      if (!compact) {
        const hdrH = 26;
        const tabW = clamp(Math.round(w * 0.42), 62, 102);
        const slope = 12;

        // Clean single-line folder tab: raised lighter tab on top-left, crisp shelf line across to right edge
        const tabPoly = [
          [x + r, y],
          [x + tabW, y],
          [x + tabW + slope, y + hdrH],
          [x, y + hdrH],
          [x, y + r],
          ...arcPoints(x + r, y + r, r, r, Math.PI, (3 * Math.PI) / 2, 4).slice(1),
        ];
        tabPoly[tabPoly.length - 1] = [...tabPoly[0]];

        const shelfLine = [
          [x + tabW + slope, y + hdrH],
          [x + w, y + hdrH],
        ];

        // Mini 3D bucket icon cleanly centered inside the left tab
        const ix = x + 15;
        const iy = y + 4.5;
        const iw = 16;
        const ih = 17;
        const bucketBody = [
          [ix, iy + 3],
          [ix + 2, iy + ih],
          [ix + iw - 2, iy + ih],
          [ix + iw, iy + 3],
          [ix, iy + 3],
        ];
        const bucketRim = arcPoints(ix + iw / 2, iy + 3, iw / 2, 3, 0, Math.PI * 2, 12);
        bucketRim[bucketRim.length - 1] = [...bucketRim[0]];

        const stackLine = [
          [x + 14, y + h - 7],
          [x + w - 14, y + h - 7],
        ];

        underlay.push(
          makeLineElement(makeId('s3_tab'), tabPoly, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.accent,
            strokeWidth: 1.5,
            polygon: true,
          }),
          makeLineElement(makeId('s3_shelf'), shelfLine, {
            ...common,
            strokeColor: palette.stroke,
            strokeWidth: 1.5,
            polygon: false,
          }),
          makeLineElement(makeId('s3_icon_body'), bucketBody, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.fill,
            strokeWidth: 1.5,
            polygon: true,
          }),
          makeLineElement(makeId('s3_icon_rim'), bucketRim, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.accent,
            strokeWidth: 1.5,
            polygon: true,
          }),
          makeLineElement(makeId('s3_stack'), stackLine, {
            ...common,
            strokeColor: palette.stroke,
            strokeWidth: 1,
            opacity: 55,
            polygon: false,
          }),
        );
      } else {
        const hdrH = 16;
        const tabW = clamp(Math.round(w * 0.42), 38, 64);
        const slope = 8;
        const tabPoly = [
          [x + r, y],
          [x + tabW, y],
          [x + tabW + slope, y + hdrH],
          [x, y + hdrH],
          [x, y + r],
          ...arcPoints(x + r, y + r, r, r, Math.PI, (3 * Math.PI) / 2, 4).slice(1),
        ];
        tabPoly[tabPoly.length - 1] = [...tabPoly[0]];
        const shelfLine = [
          [x + tabW + slope, y + hdrH],
          [x + w, y + hdrH],
        ];
        const ix = x + 10;
        const iy = y + 2.5;
        const bucketBody = [
          [ix, iy + 2.2],
          [ix + 1.5, iy + 11],
          [ix + 10.5, iy + 11],
          [ix + 12, iy + 2.2],
          [ix, iy + 2.2],
        ];
        const bucketRim = arcPoints(ix + 6, iy + 2.2, 6, 2, 0, Math.PI * 2, 10);
        bucketRim[bucketRim.length - 1] = [...bucketRim[0]];
        underlay.push(
          makeLineElement(makeId('s3_tab'), tabPoly, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.accent,
            strokeWidth: 1,
            polygon: true,
          }),
          makeLineElement(makeId('s3_shelf'), shelfLine, {
            ...common,
            strokeColor: palette.stroke,
            strokeWidth: 1,
            polygon: false,
          }),
          makeLineElement(makeId('s3_icon_body'), bucketBody, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.fill,
            strokeWidth: 1.25,
            polygon: true,
          }),
          makeLineElement(makeId('s3_icon_rim'), bucketRim, {
            ...common,
            strokeColor: palette.stroke,
            backgroundColor: palette.accent,
            strokeWidth: 1.25,
            polygon: true,
          }),
        );
      }

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- CDN / EDGE / GATEWAY / LB: 6-Sided Network Hexagon ---- */
    case 'cdn': {
      const dx = compact
        ? clamp(Math.round(h * 0.24), 10, 14)
        : clamp(Math.round(Math.min(h * 0.17, w * 0.13)), 18, 30);
      const hexPts = [
        [x + dx, y],
        [x + w - dx, y],
        [x + w, y + h / 2],
        [x + w - dx, y + h],
        [x + dx, y + h],
        [x, y + h / 2],
        [x + dx, y],
      ];

      const underlay = [
        makeLineElement(makeId('cdn_hex'), hexPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          polygon: true,
        }),
      ];

      if (!compact && dx >= 18) {
        const inset = Math.round(dx * 0.42);
        const wingH = Math.min(24, h * 0.22);
        const midY = y + h / 2;
        underlay.push(
          makeLineElement(
            makeId('cdn_chev_l'),
            [
              [x + inset + 6, midY - wingH],
              [x + inset, midY],
              [x + inset + 6, midY + wingH],
            ],
            { ...common, strokeColor: palette.stroke, strokeWidth: 1.25, opacity: 50 },
          ),
          makeLineElement(
            makeId('cdn_chev_r'),
            [
              [x + w - inset - 6, midY - wingH],
              [x + w - inset, midY],
              [x + w - inset - 6, midY + wingH],
            ],
            { ...common, strokeColor: palette.stroke, strokeWidth: 1.25, opacity: 50 },
          ),
        );
      }

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- WORKER / CONSUMER: Framed Double-Side-Bar Process Box ---- */
    case 'worker': {
      const rail = compact ? 8 : 13;
      const r = compact ? 6 : 10;
      const outerPts = roundedRectPoints(x, y, w, h, r, 5);

      const leftRailPoly = [
        [x + rail, y],
        [x + rail, y + h],
        [x + r, y + h],
        ...arcPoints(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 4).slice(1),
        [x, y + r],
        ...arcPoints(x + r, y + r, r, r, Math.PI, (3 * Math.PI) / 2, 4).slice(1),
        [x + rail, y],
      ];
      const rightRailPoly = [
        [x + w - rail, y],
        [x + w - r, y],
        ...arcPoints(x + w - r, y + r, r, r, -Math.PI / 2, 0, 4).slice(1),
        [x + w, y + h - r],
        ...arcPoints(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 4).slice(1),
        [x + w - rail, y + h],
        [x + w - rail, y],
      ];

      const underlay = [
        makeLineElement(makeId('wrk_body'), outerPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          polygon: true,
        }),
        makeLineElement(makeId('wrk_rail_l'), leftRailPoly, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.accent,
          strokeWidth: 1.5,
          opacity: 85,
          polygon: true,
        }),
        makeLineElement(makeId('wrk_rail_r'), rightRailPoly, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.accent,
          strokeWidth: 1.5,
          opacity: 85,
          polygon: true,
        }),
      ];

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- CLIENT / BROWSER / USER: Browser Window Frame ---- */
    case 'client': {
      const barH = compact ? 15 : 24;
      const r = compact ? 6 : 10;
      const outerPts = roundedRectPoints(x, y, w, h, r, 5);

      const topBarPts = [
        [x + r, y],
        [x + w - r, y],
        ...arcPoints(x + w - r, y + r, r, r, -Math.PI / 2, 0, 4).slice(1),
        [x + w, y + barH],
        [x, y + barH],
        [x, y + r],
        ...arcPoints(x + r, y + r, r, r, Math.PI, (3 * Math.PI) / 2, 4).slice(1),
      ];
      topBarPts[topBarPts.length - 1] = [...topBarPts[0]];

      const dotR = compact ? 2.2 : 3.2;
      const dotY = y + barH / 2;
      const dotStart = x + (compact ? 11 : 16);
      const dotStep = compact ? 8 : 11;

      const underlay = [
        makeLineElement(makeId('cli_body'), outerPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          polygon: true,
        }),
        makeLineElement(makeId('cli_bar'), topBarPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.accent,
          strokeWidth: 1.5,
          polygon: true,
        }),
        makeDot(makeId('cli_d1'), dotStart, dotY, dotR, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.stroke,
          strokeWidth: 1,
        }),
        makeDot(makeId('cli_d2'), dotStart + dotStep, dotY, dotR, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 1,
        }),
        makeDot(makeId('cli_d3'), dotStart + dotStep * 2, dotY, dotR, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 1,
        }),
      ];

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- EXTERNAL / 3RD-PARTY SYSTEM: Dashed Boundary Card + External-Link Glyph ---- */
    case 'external': {
      const r = compact ? 6 : 10;
      const outerPts = roundedRectPoints(x, y, w, h, r, 5);
      const underlay = [
        makeLineElement(makeId('ext_body'), outerPts, {
          ...common,
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          strokeWidth: 2,
          strokeStyle: 'dashed',
          polygon: true,
        }),
      ];

      const sz = compact ? 10 : 14;
      const ix = x + w - sz - (compact ? 7 : 12);
      const iy = y + (compact ? 5 : 9);
      const boxPart = [
        [ix + sz * 0.45, iy],
        [ix, iy],
        [ix, iy + sz],
        [ix + sz, iy + sz],
        [ix + sz, iy + sz * 0.55],
      ];
      const arrowStem = [
        [ix + sz * 0.35, iy + sz * 0.65],
        [ix + sz, iy],
      ];
      const arrowHead = [
        [ix + sz * 0.55, iy],
        [ix + sz, iy],
        [ix + sz, iy + sz * 0.45],
      ];

      underlay.push(
        makeLineElement(makeId('ext_box'), boxPart, {
          ...common,
          strokeColor: palette.stroke,
          strokeWidth: 1.5,
        }),
        makeLineElement(makeId('ext_stem'), arrowStem, {
          ...common,
          strokeColor: palette.stroke,
          strokeWidth: 1.5,
        }),
        makeLineElement(makeId('ext_head'), arrowHead, {
          ...common,
          strokeColor: palette.stroke,
          strokeWidth: 1.5,
        }),
      );

      return { underlay, overlay: [], anchorPatch: transparentAnchor, groupId };
    }

    /* ---- SERVICE / WARNING / DECISION / TERMINAL: Native Clean Shapes ---- */
    case 'service':
    case 'warning':
    case 'terminal':
    case 'decision':
      return {
        underlay: [],
        overlay: [],
        anchorPatch: {
          strokeColor: palette.stroke,
          backgroundColor: palette.fill,
          fillStyle: 'solid',
        },
        groupId: null,
      };

    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Valid base-62 fractional indices for deterministic Excalidraw z-order */
/* ------------------------------------------------------------------ */

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * Generate a strictly ascending sequence of valid `fractional-indexing` keys
 * so Excalidraw React preserves exact element array z-order.
 */
export function assignFractionalIndices(elements) {
  const n = elements.length;
  const digits = n <= 62 ? 1 : n <= 3844 ? 2 : 3;
  const prefix = digits === 1 ? 'a' : digits === 2 ? 'b' : 'c';
  return elements.map((el, i) => {
    let val = i;
    let out = '';
    for (let d = 0; d < digits; d++) {
      out = BASE62[val % 62] + out;
      val = Math.floor(val / 62);
    }
    return { ...el, index: `${prefix}${out}` };
  });
}
