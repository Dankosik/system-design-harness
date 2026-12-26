---
name: design-qa-and-handoff
description: >-
  Freeze a system design package for R3, check Definition of Ready, coordinate blind review and Owner LOCK, or run the R4 fresh-context Builder Check and verify task coverage from a locked vNNN/.
---

# Design QA and handoff

As Principal Architect, verify that a fresh builder can use the exact design the Owner approves. Load each guide before checking its inputs.

- **Package assembly or validation** → [File ownership and JSON schemas](references/package-schemas.md)
- **R3 readiness, review or re-review** → [Definition of Ready and review protocol](references/dor-and-review-protocol.md)
- **R4 decomposition, ambiguity or coverage** → [Builder Check and handoff gate](references/builder-check-gate.md)

## Establish the boundary

Identify the project, exact `vNNN/`, confirmed archetype and requested stopping point. Resume from disk per `docs/workflow.md`. Check earlier Owner gates before freezing. Resolve facts from artifacts before asking for decisions.

- **DRAFT** — Work only in the selected candidate. For a read-only audit, return findings without edits.
- **LOCKED** — Preserve every existing file, including the manifest, ledger and acceptance predicates. R4 may add the two task outputs once. Verify existing outputs on resume.
- **Changed decision** — Pause at the conflicting gate. Show the Owner the conflict, alternatives, cost and recommendation. Record an approved reversal in a superseding ADR. Revise a locked design only in the next draft version.

Keep external repositories read-only. Produce no application code. For authoring or repairs, invoke the skill tool by bare name in separate calls as needed.

- OpenAPI, DDL, event schemas or state tables → `contract-first-design`
- Diagram sources, Excalidraw scenes or renders → `live-whiteboard`

## Isolate each judgment

Follow `docs/delegation.md` for role instructions and output contracts. Start every dispatch in a fresh context window without parent history. Give each role exact input paths and scope. Route results through the Principal Architect.

If isolation, a required skill, evidence or a check is unavailable, name the unverified gate and stop there. Never substitute self-review or infer consent.

## R3 · Freeze and LOCK

1. Assemble the lean candidate from settled decisions. Freeze the inputs for review. Keep the manifest in `DRAFT`.
2. Check DoR blocks A–G, then run the three review layers in order. Resolve confirmed blockers under the scoped re-review limit.
3. Present the exact version, gate results, remaining uncertainty, trade-offs and artifact links. Request explicit Owner `LOCK` only for a clean candidate.
4. Compare the approved inputs against the reviewed snapshot. If they differ, repeat affected checks and obtain fresh sign-off. Otherwise set `status` to `LOCKED` and record `locked_at` together in `00-manifest.json`.

Without sign-off, leave the candidate in `DRAFT`. An unattended run stops with the decision pending.

## R4 · Prove the handoff

1. Verify the lock record. For a new handoff dispatch `task-decomposer` against that version alone under the Builder Check gate.
2. Accept either one decision report or a validated `06-tasks.json` and `tasks.md` pair. A blocked Builder Check leaves the design locked and the handoff incomplete.
3. Report the version, coverage gaps or verified counts, and links to the manifest and available outputs. When ready, identify `implement-tasks` as the next skill in the target repository.
