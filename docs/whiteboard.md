# Live Whiteboard & Visual Grammar

Keep the live Excalidraw board crisp, uncluttered, and faithful to the canonical design by generating structured layouts through `@excalidraw/cli` and streaming them into the local live browser canvas via `mcp-excalidraw-server`.

## Toolchain (Zero Custom Code)

Use the two prebuilt local tools together:

1. **Live Browser Screen (`mcp-excalidraw-server`):**
   - Start once per session and open in the browser: `make board` (starts `http://127.0.0.1:3000` with live WebSocket sync).
   - Push generated `.excalidraw` frames live to the Owner's screen: `npx -y mcp-excalidraw-server import <frame.excalidraw> --replace`.
   - Use `mcp-excalidraw-server` MCP tools (`set_viewport`, `add`/`apply`, `describe`) only for camera focus, live Hotspot stickies (`[? OPEN]`), or small incremental callouts—never compute complex box-and-arrow coordinates manually in LLM prose.
2. **Deterministic Auto-Layout, Geometry Lint & PNG Export (`@excalidraw/cli`):**
   - **Topology / Context / Ownership frames (`F1`, `F2`, `F3`, `F5`):** write a compact semantic spec JSON (`title`, `direction: "RIGHT"`, `groups`, `nodes` with `kind`, `edges` with `kind`) and compile with:
     ```sh
     npx -y @excalidraw/cli diagram <spec.json> --out <frame.excalidraw> --style excalidraw
     ```
   - **Sequence & Failure Trace frames (`F4a`, `F4b`):** write Mermaid `sequenceDiagram` and compile to native editable Excalidraw:
     ```sh
     npx -y @excalidraw/cli mermaid <seq.mmd> --out <frame.excalidraw> --style excalidraw
     ```
   - **Mandatory Layout Gate (before showing a milestone or entering R3):**
     ```sh
     npx -y @excalidraw/cli check <frame.excalidraw> --strict
     ```
     Fix reported `text_overflow`, `shape_overlap`, `arrow_through_shape`, `label_overlap`, or `unbound_arrow_end` issues before showing the gate frame.
   - **Clean PNG Export for Blind VLM Review (R3):** render clean strokes (`--style clean` from source spec/mmd, or `render --scale 2 --max-width 1536`) so long side stays `<= 1568 px` (zero downscaling in Vision APIs) on a white opaque background:
     ```sh
     npx -y @excalidraw/cli diagram <spec.json> --out frames/F2.png --style clean --scale 2 --max-width 1536
     npx -y @excalidraw/cli render <frame.excalidraw> --out frames/F2.png --scale 2 --max-width 1536
     ```

Keep all source specs (`specs/F1.json`, `specs/F4a.mmd`), compiled `.excalidraw` files, and rendered `frames/*.png` inside `projects/<date>-<slug>/vNNN/02-architecture/`. Because the semantic spec files on disk are the source of truth, never rely on re-exporting scenes back out of `mcp-excalidraw-server`.

## Frame Taxonomy (`F1–F4`, Optional `F5`)

Never mix static topology, state lifecycles, failure timelines, and physical deployment on one frame:

| Frame | Purpose | Must Include | Keep Out |
| :--- | :--- | :--- | :--- |
| **`F1` Context & User Journeys** | Lock scope, actors, and primary flows (R0) | System as **one black box** (`[SYS]`), actors (`[USR]`/`[EXT-01]`), 2–4 numbered flows (`①②③`), external trust boundaries | Internal services, queues, DB tables, retries |
| **`F2` High-Level Architecture** | Static Apps, Stores & Trust Zones (R1) | Independently runnable Apps (`[APP-01]`) & Stores (`[DB-01]`, `[MQ-01]`) with ID + type + tech + 1-line role; Trust Boundaries; unidirectional labeled arrows (`sync`/`async`); `[SoR]` / `[WRITE OWNER]` vs `[CACHE]` | Classes/tables/SQL columns, `if/else` logic, bidirectional `<-->` arrows, VPC CIDRs |
| **`F3` Data Ownership & State** | Write authority & entity lifecycles (R1/R2) | State machine (allowed + terminal states), single-writer ownership per entity/store, Pivotal Events (`OrderPaid`), Hotspots | Network plumbing, HTTP codes, full CRUD column lists |
| **`F4a/b` Sequence & Failure Traces** | Critical write paths & failure recovery (R2) | Participants using **exact `F2` IDs**, numbered steps `①②③`, horizontal **`COMMIT LINE / POINT OF NO RETURN`**, explicit `[! T/O]` / `[! ACK LOST → CommitUnknown]` markers + recovery (`Idempotency-Key`, Outbox, Saga, DLQ), local `TX` boundaries | Trivial read CRUD, >1 scenario crammed into one frame, ghost participants absent from `F2` |
| **`F5` Deployment / HA** *(opt.)* | Only when HA, multi-region, sharding, or blast radius drives design | Mapping of `F2` Apps/Stores to regions/AZs, replication mode, failover, SPOF & blast-radius markers | Business logic, user flows |

## Visual Grammar & Readability Limits

- **Density Cap:** Keep every frame to **<= 12–15 primary nodes** and **<= 15–20 edges**. Split larger topologies into a domain overview + child frame (`F2.1`).
- **Dual Coding (Never Color-Only):** Pair every visual distinction with explicit text tags (`[APP-01]`, `[DB-01 · SoR]`, `[MQ-01]`, `[EXT-01]`, `[sync]`, `[async]`, `[! FAIL]`). Reserve red/warning styling strictly for failure points, commit lines, and open hotspots.
- **Stable Cross-Artifact IDs:** Every node ID (`APP-01`, `DB-01`, `MQ-01`, `EXT-01`) must match verbatim across `F1–F4`, `01-system-spec.md`, `03-contracts/`, `04-adr/`, and `06-tasks.json`. Never rename a component across frames.
- **Arrow Discipline:** Unidirectional arrows only (`<-->` forbidden). Label every arrow with `① <intent verb> [<protocol> · sync|async]`. Avoid vague labels (`uses`, `calls`, `data`).
- **Nesting & Self-Containment:** Maximum container nesting depth **<= 2**. Every frame carries a title (`[F2] Apps & Stores — <Scope> · v001`) and compact legend for symbols used on that frame so a fresh reviewer understands it without narration.
- **Incremental Mental Map:** During a round, add cohesive slices (3–5 elements at a time, e.g., anchors → happy path → failure markers) synchronized with chat explanations. Shift focus only when moving to a new frame or major change; avoid jarring full-board reshuffles mid-discussion.
