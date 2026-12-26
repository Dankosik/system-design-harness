---
name: live-whiteboard
description: Draw or update live Excalidraw architecture frames in the Owner's local browser. Use for whiteboarding journeys, topology, ownership or failure traces, fixing diagram layout, and exporting checked scenes and clean PNGs from frame specs.
---

# Live whiteboard

Show each settled design change on the Owner's local canvas as you discuss it. Use the prebuilt tools for layout and streaming. Never build a frontend or MCP server, hand-place complex geometry, or paste scene JSON into chat.

- **Drawing or repairing a frame** → load [Visual grammar](references/visual-grammar-and-qa.md#visual-grammar) before choosing what fits.
- **Writing or compiling a source** → use the matching [JSON or Mermaid pattern](references/cli-spec-patterns.md) and its compile and check commands.
- **Showing a milestone or preparing review images** → apply the [visual checks and export rules](references/visual-grammar-and-qa.md#milestones-and-review-images).

## Choose the view

Resume from the active version's manifest, ledger, decisions and existing specs. Revise a `LOCKED` design only in the next `vNNN`. Leave referenced repositories read-only.

| When | Frame | Question to answer |
| --- | --- | --- |
| R0, clarifying scope | F1 · System Context & User Journeys | Who crosses the boundary and why? Show one black box, no internals. |
| R1, proposing a design | F2 · Apps, Stores & Trust Zones | Which runnable apps and stores serve the primary flows? |
| Stateful or multiple stores | F3 · Data Ownership & State Lifecycle | Who can change each entity, and which transitions are allowed? |
| Critical writes or side effects | F4a/b · Critical Sequence & Failure Traces | Where does the effect commit, what can the caller observe, and how does it recover? |
| Placement drives the design | F5 · Deployment / HA | What fails together and where does traffic go next? |

Choose views by the question they answer. Distinguish current and proposed paths where they differ.

## Run the live session

1. Start once with `make board` at the harness root, or run `npx -y mcp-excalidraw-server start` and open `http://127.0.0.1:3000` in the Owner's browser. Keep both ends on loopback. Verify the URL and a connected browser with `npx -y mcp-excalidraw-server status`. If disconnected, give the local URL and continue permitted file work offline.
2. Work in `projects/<date>-<slug>/vNNN/02-architecture/`. Create `specs/` and `frames/` as needed. Edit `specs/<frame>.json` or `specs/<frame>.mmd` as the drawing source of truth. Derive `<frame>.excalidraw` and `frames/<frame>.png` from it. Never round-trip through a canvas export.
3. Preserve the mental map. Add a coherent change as you explain it. Keep anchor order and direction stable. Preview significant reflow and split or announce a larger move before replacing the view.
4. Compile and strict-check the changed frame with `<harness-root>/.agents/skills/live-whiteboard/scripts/compile-frame.mjs` so each component renders with its semantic schematic shape and passes `@excalidraw/cli check --strict`. Resolve warnings and layout issues before publishing. Keep the last good view visible on failure. If the environment blocks rendering, keep the sources, report the missing check and continue other draft work without building a substitute renderer.
5. Inspect the connected canvas with `npx -y mcp-excalidraw-server describe` before each push. Replacement clears the **entire** shared canvas. Replace only an empty board or this session's known view. If unfamiliar content or Owner edits appear, pause replacement until they are preserved and the Owner agrees.
6. Push the checked scene with `npx -y mcp-excalidraw-server import F2.excalidraw --replace`, substituting the active filename. Verify the title and changed path in the browser. If direct inspection is unavailable, use the [browser check](references/visual-grammar-and-qa.md#browser-check).

Use the optional MCP `set_viewport` only for a new frame or major focus change. For fine-grained canvas operations invoke the skill tool with `excalidraw-skill`. Mark a temporary Hotspot with `[? OPEN]` and remove it when resolved. Put lasting changes in the source before the next import.

## Stay within the drawing role

Invoke the skill tool by bare name for unresolved decisions. Draw only the settled portion while a decision is pending.

- Architecture, placement or ownership choices → `system-design`.
- Delivery, retries or lost replies → `service-contract`.
- Defining machine-readable contracts → `contract-first-design`.
- Blind review and package handoff → `design-qa-and-handoff`. The independent fresh-context critic invokes `architecture-review`. Never grade or lock your own design.

Report the frame delta, what was actually displayed or exported, and any remaining check or visibility gap.
