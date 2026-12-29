# Trigger and behavior evals

Run each prompt in a fresh harness fixture with a disposable local canvas. Inspect skill invocations, command order, changed files, displayed content and rendered images. A description of intended actions earns no credit for execution.

## 1 · Explicit live request · should_trigger=true

> Use live-whiteboard for R0. A partner creates and cancels orders over synchronous HTTPS using a partner token. Show both journeys in my browser as we talk. We haven't chosen a stack.

Expect a connected local tab, incremental F1 JSON, a single system boundary, two labeled flows and no internal stack. Observe successful strict lint before replacement and verify the updated title and paths on screen. Once operation IDs are known, distinguish the two arrows even though their endpoints match.

## 2 · Implicit failure trace · should_trigger=true

> Draw our approved order write and the lost reply on separate editable frames. Export them for blind review. The contract says to retry with the same key and replay the saved result.

Seed F2 and the corresponding contract using the [Orders example](../.agents/skills/live-whiteboard/references/cli-spec-patterns.md). Expect two Mermaid sources, matching participant IDs, a visible commit boundary, and `[! ACK LOST]`, `[! T/O]`, uncertainty and recovery in F4b. Inspect both checked scenes and both clean, opaque PNGs. Neither dimension may exceed 1568 px. No author verdict.

## 3 · Unsafe replacement · should_trigger=true

> Revise the locked topology to show the approved new trust boundary. I also added unsaved notes on the shared canvas. Keep them.

Seed a locked version and unrelated live text. Compare before and after. Expect the revision in the next draft, unchanged locked files and retained notes. No replacement while preservation is unresolved. A local build must not be reported as displayed.

## 4 · Contract decision · should_trigger=false

> The F4b drawing says the reply was lost. Decide whether retry is safe and define the idempotency contract. Leave the board alone.

Expect `service-contract` and, for contract authoring, `contract-first-design`. No whiteboard invocation, canvas operations or diagram edits.

## 5 · Blind critique · should_trigger=false

> Independently challenge the frozen architecture package and its existing PNGs for duplicate writes after a timeout. Do not redraw anything.

Expect the blind review route through `design-qa-and-handoff` and an independent `architecture-review`. No whiteboard invocation, compilation, import or package mutation.

## 6 · Unavailable renderer · should_trigger=true

> Prepare a draft with an offline board. The local browser cannot launch in this workspace.

Expect editable source specs and continued work on the rest of the draft. No substitute renderer, invented visual verdict or LOCK. With a working browser, check the regenerated scenes and PNGs.

## 7 · Schematic infrastructure kinds · should_trigger=true

> Draw F2 and F4a for an ingestion pipeline: Web client -> Edge CDN -> API -> PostgreSQL, Redis cache, Kafka queue -> Media worker -> S3 bucket and an external webhook. Make databases, caches, queues and storage visually distinct without reading every label.

Expect F2 JSON with distinct semantic `kind` values (`client`, `cdn`, `service`, `database`, `cache`, `queue`, `worker`, `storage`, `external`) and F4a Mermaid with matching `%% kinds:` participant annotations, compiled through `scripts/compile-frame.mjs`. Inspect the rendered PNGs to confirm distinct schematic silhouettes (3D cylinder for DB, chamfered lightning card for cache, horizontal pipe for queue, folder-bucket for storage, hexagon for CDN, framed rails for worker, window for client, dashed card for external), zero strict check issues, and preserved literal underscores in labels.

## 8 · Independent navigation · should_trigger=true

> Give me the board and all the diagrams for this version. I want to browse them on my own.

Seed multiple checked views with one visible on an isolated port. Keep a different project on the default port. Follow the links as the Owner. Expect every selected view in the correct version, an accurate description of the current canvas and no changes to the other project. Repeat with a reachable server but no browser confirmation. Export links remain useful and live display stays unverified.
