# Compile one editable scene per frame

Run from the active `02-architecture/` with Node.js 22+, npx and a local Chrome, Chromium, Edge or Firefox. Even scene generation and lint measure text in the browser. If detection fails, set `EXCALIDRAW_BROWSER_PATH` to its executable.

These examples use `@excalidraw/cli` 1.4.0. Check the installed subcommand's `--help` when extending them. Substitute the frame stem and the project's actual decisions. The Orders example assumes one partner, token authentication and a stored result per idempotency key.

## JSON topology and state

Use a JSON spec for F1, F2, F3 and optional F5. Put the key on the second title line and repeat each semantic `id` in its visible label. Resolve every `group` against group IDs and every `from` and `to` against node IDs. An unknown endpoint produces a warning on stderr and drops the edge. Compilation and strict lint can both exit zero.

Node `kind` controls both schematic silhouette and color. Always pick the specific infrastructure kind rather than collapsing caches, object stores, workers or edges onto `database` or `service`.

| `kind` | Accepted aliases | Schematic shape & color | Use for |
| --- | --- | --- | --- |
| `database` | `db`, `sql` | 3D vertical cylinder (green) | Relational, analytical or document databases (`[DB-01]`) |
| `cache` | `kv`, `redis` | Chamfered octagon + lightning bolt (orange) | In-memory caches, KV stores, rate-limit state (`[CACHE-01]`) |
| `queue` | `broker`, `mq`, `stream`, `topic` | 3D horizontal pipe + queued slots (yellow) | Message brokers, event streams, job queues (`[MQ-01]`) |
| `storage` | `bucket`, `blob`, `s3`, `object_storage` | Folder-tab box + bucket icon (teal) | Object, blob or file storage (`[S3-01]`) |
| `cdn` | `edge`, `gateway`, `lb`, `proxy`, `waf` | 6-sided hexagon (indigo) | CDN, edge proxy, WAF, load balancer, API/egress gateway (`[CDN-01]`, `[EDGE-01]`) |
| `worker` | `consumer`, `job`, `cron`, `sandbox` | Framed double-rail process box (blue) | Background workers, queue consumers, isolated sandboxes |
| `service` | `api`, `app` | Clean rounded box (sky blue) | Stateless APIs, backend services, modular monoliths (`[APP-01]`) |
| `client` | `browser`, `web`, `mobile`, `actor`, `user` | Browser window frame + titlebar dots (cyan) | Web/mobile clients, human actors, partner callers (`[WEB-01]`) |
| `external` | `third_party`, `saas`, `cloud` | Dashed boundary card + `↗` link icon (pink) | 3rd-party APIs, IdPs, payment gateways, external SaaS (`[EXT-01]`) |
| `decision` / `terminal` / `warning` / `note` / `default` | — | Diamond / pill / red card / sticky note / plain rounded box | Branches, F3 lifecycle states, risks and annotations |

An edge's optional `kind` colors outcomes (`success`, `failure`, `warning`, `info`), and optional `"style": "dashed"` draws a dashed arrow for async or secondary links. Place the agreed operation ID in `label` when known, including for parallel arrows. Endpoints and step numbers alone cannot identify an operation. F1 may show a journey before contracts exist. Use `nodeSpacing` for peers and `layerSpacing` between ranks when labels crowd the route.

### F1 · specs/F1.json

```json
{
  "title": "[F1] Order journeys v001\nKey: dashed box = scope, arrows = partner requests",
  "direction": "RIGHT",
  "groups": [{"id": "scope", "label": "Our trust boundary"}],
  "nodes": [
    {"id": "EXT-01", "kind": "client", "label": "[EXT-01] Partner\nExternal order client"},
    {"id": "SYS", "group": "scope", "label": "[SYS] Orders\nVerifies partner token"}
  ],
  "edges": [
    {"from": "EXT-01", "to": "SYS", "label": "1 [createOrder] Create order\n[HTTPS sync]"},
    {"from": "EXT-01", "to": "SYS", "label": "2 [cancelOrder] Cancel order\n[HTTPS sync]"}
  ]
}
```

### F2 · specs/F2.json

```json
{
  "title": "[F2] Apps and stores - Order creation v001\nKey: dashed box = trust zone, cylinder = DB, window = client, SoR = system of record",
  "direction": "RIGHT",
  "groups": [{"id": "core", "label": "Private zone"}],
  "nodes": [
    {"id": "EXT-01", "kind": "client", "label": "[EXT-01] Partner\nExternal order client"},
    {"id": "APP-01", "kind": "service", "group": "core", "label": "[APP-01] Orders API\nGo app checks token\n[WRITE OWNER]"},
    {"id": "DB-01", "kind": "database", "group": "core", "label": "[DB-01] Orders\nPostgreSQL [SoR]\nSaves orders and keys"}
  ],
  "edges": [
    {"from": "EXT-01", "to": "APP-01", "label": "1 [createOrder] Create order\n[HTTPS sync]"},
    {"from": "APP-01", "to": "DB-01", "label": "2 Save order\n[SQL sync]"}
  ]
}
```

For F5 use the same pattern with one group per failure domain. Give replicas distinct node IDs and retain their logical F2 ID in each label.

### F3 · specs/F3.json

```json
{
  "title": "[F3] Order lifecycle v001\nKey: boxes = states, arrows = local transitions, terminal = final",
  "direction": "RIGHT",
  "groups": [{"id": "order", "label": "Orders | APP-01 writes | DB-01 holds the record"}],
  "nodes": [
    {"id": "Absent", "group": "order", "label": "No order yet"},
    {"id": "Created", "group": "order", "label": "Created"},
    {"id": "Cancelled", "group": "order", "kind": "terminal", "label": "Cancelled [terminal]"}
  ],
  "edges": [
    {"from": "Absent", "to": "Created", "label": "1 [createOrder] Create order\nOrderCreated [sync]"},
    {"from": "Created", "to": "Cancelled", "label": "2 [cancelOrder] Cancel order\nOrderCancelled [sync]"}
  ]
}
```

## Mermaid sequences

Use Mermaid for F4. Aliases shorten the source only. Keep the visible participants and their order fixed across scenarios. Add a `%% kinds:` comment line mapping each participant alias to its F2 `kind` so sequence headers render with the same schematic shapes and colors as F2 while remaining valid standard Mermaid. A spanning note marks the horizontal commit boundary. Put the line where the effect becomes durable, even if the caller never learns the result.

### F4a · specs/F4a.mmd

```mermaid
sequenceDiagram
    %% kinds: E=client, A=service, D=database
    participant E as [EXT-01] Partner
    participant A as [APP-01] Orders API
    participant D as [DB-01] Orders
    Note over E,D: [F4a] Order creation - success v001
    Note over E,D: Solid = request, dashed = reply, K = idempotency key
    E->>A: 1 [createOrder] Create order K [HTTPS sync]
    A->>D: 2 Save order [SQL sync]
    Note over E,D: COMMIT LINE - DB-01 commits order and result for K together
    D-->>A: 3 Confirm [SQL sync]
    A-->>E: 4 Return order [HTTPS sync]
```

### F4b · specs/F4b.mmd

```mermaid
sequenceDiagram
    %% kinds: E=client, A=service, D=database
    participant E as [EXT-01] Partner
    participant A as [APP-01] Orders API
    participant D as [DB-01] Orders
    Note over E,D: [F4b] Order creation - lost reply v001
    Note over E,D: Solid = request, dashed = reply, K = idempotency key, ! = failure
    E->>A: 1 [createOrder] Create order K [HTTPS sync]
    A->>D: 2 Save order [SQL sync]
    Note over E,D: COMMIT LINE - DB-01 commits order and result for K together
    D-->>A: 3 Confirm [SQL sync]
    Note over E,A: [! ACK LOST] Reply lost after commit
    Note over E,A: [! T/O] Partner times out - CommitUnknown
    E->>A: 4 [createOrder] Retry with K [HTTPS sync]
    A->>D: 5 Look up K [SQL sync]
    D-->>A: 6 Return order [SQL sync]
    A-->>E: 7 Replay order [HTTPS sync]
```

The timeout describes the partner's knowledge. Only draw this replay path if the contract guarantees it. A lost reply gets a failure marker instead of an arrow implying delivery.

## Compile and check

Compile with `scripts/compile-frame.mjs` from `02-architecture/` (resolving the harness root path). It compiles the spec through `@excalidraw/cli`, renders schematic node silhouettes as grouped native Excalidraw elements, runs `check --strict` before overwriting the output scene, and optionally renders the light PNG in one pass.

```sh
node ../../../../.agents/skills/live-whiteboard/scripts/compile-frame.mjs specs/F2.json --out F2.excalidraw --render frames/F2.png
```

```sh
node ../../../../.agents/skills/live-whiteboard/scripts/compile-frame.mjs specs/F4b.mmd --out F4b.excalidraw --render frames/F4b.png
```

Omit `--render` during incremental whiteboard iterations when you only need the checked `.excalidraw` scene to push to the browser. The 1.4.0 layout checker has 18 issue types and strict mode fails on warnings too. Fix the source for the named elements, regenerate and check the whole scene again; a failed check preserves the previous scene on disk.
