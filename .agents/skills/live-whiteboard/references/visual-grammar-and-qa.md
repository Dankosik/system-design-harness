# Visual grammar

Each frame answers one question at one abstraction level. A reader should be able to follow the numbered path with the colors removed and the chat closed.

## Compose the view

- Split a view when tracing a path requires guessing. Keep a domain overview and link the detail by frame ID, such as `F2.1`.
- Put the frame ID, view, scope and version in the image. Include a short key for the symbols, line styles and abbreviations actually used. Pair shapes, color and strokes with words. Reserve warning emphasis for failures, the commit boundary and open questions.
- Reuse names and IDs verbatim across artifacts, including `APP-01`, `DB-01`, `MQ-01` and `EXT-01` when present. Keep generated Excalidraw element IDs out of contracts.
- Point each arrow from initiator to target. Write a number, intent verb, object and agreed protocol plus `sync` or `async`, e.g. `3 Publish OrderPaid [Kafka async]`. Separate request and reply. For a local transition name the event and timing without inventing a network hop.

| View | What the reader must be able to trace |
| --- | --- |
| F1 | Actors and external systems crossing into `[SYS]` on the primary journeys. Show agreed boundary controls. Leave undecided technology open. |
| F2 | Follow one or two flows left to right. Give each node its semantic `kind` (`database`, `cache`, `queue`, `storage`, `cdn`, `worker`, `service`, `client`, `external`) so its schematic shape and color match its role, and label it with technology and one-line responsibility. Name trust zones and enforcement at crossings. Identify the writer, system of record `[SoR]`, and derived `[CACHE]` or read projection. |
| F3 | Follow allowed transitions to explicit terminal states. Name the sole writer and authoritative store per entity, pivotal events and unresolved Hotspots. Keep schema columns and transport details in the contracts. |
| F4 | Read one scenario top to bottom using consistent participants. Show the local transaction boundary and horizontal `COMMIT LINE`. Pair a success path with a separate failure trace. Mark `[! ACK LOST]` at the lost acknowledgement and `[! T/O]` at the observed timeout when applicable. Show what the caller knows and the agreed recovery. |
| F5 | Map F2 components to failure domains. Show replication direction and mode, failover target, single points of failure and affected scope. |

## Browser check

From a fresh, permitted scratch directory, run `npx -y mcp-excalidraw-server --url "$board_url" screenshot --renderer browser --out preview.png` with the verified loopback URL. Inspect the title and changed elements. This verifies a connected browser's rendering. The Owner's current zoom and viewport remain unknown. If no browser can confirm the change, report the import result and leave display unverified. Keep previews out of the review set.

## Milestones and review images

Before showing a milestone, require a successful full-scene `check --strict` and verify the drawing against its source. At R3 regenerate every candidate scene from the current specs and repeat the check on each. Check explicit IDs and references against their definitions. Review directions, ownership and sequence order against the applicable spec, contracts and decisions. Report conflicts to the responsible skill. Geometry lint cannot detect an omitted call or a reversed promise.

Render one opaque white PNG per clean scene from `02-architecture/`. Pass `--render frames/F2.png` to `compile-frame.mjs`, or render an existing checked scene directly. Bound both axes because a sequence can be taller than it is wide.

```sh
npx -y @excalidraw/cli render F2.excalidraw --out frames/F2.png --scale 2 --max-width 1536 --max-height 1536 --theme light
```

Verify the saved image has a long side **≤ 1568 px**. Inspect it at delivery size, including localized glyphs, arrowheads, label wrapping and boundary padding. Prefer a compact aspect ratio and readable labels over shrinking a crowded frame. Keep the editable scene and PNG paired with the same source revision.

## Reject ambiguous output

| Visible symptom | Repair in the source |
| --- | --- |
| Boxes connected by “uses”, a double-ended arrow or an unlabeled line | Name the initiating action and mode. Move branching or response timing to F4. |
| A line runs behind a box, crosses a label or appears to end at a zone border | Reorder peers, shorten labels or increase spacing. Split paths that still cross ambiguously. |
| A badge, faint dash or color is the only clue to authority or failure | Put the role or fault in text at the affected node or step and explain the mark in the key. |
| A marker appears only in the browser, a participant is missing from F2, or the PNG names an older version | Reconcile the approved source first. Regenerate, lint and inspect the affected outputs again. |

Pass verified file paths and outstanding gaps to the handoff owner. Limit image inspection here to legibility and fidelity.
