# Design package

A new builder should understand the promise, settled decisions and verification plan without the conversation. Give each rule one authoritative definition. Use stable IDs to refer to it in views, tasks and checks. Keep secrets, review logs and superseded drafts out of the handoff.

## Design inputs

| Artifact | Owns |
| --- | --- |
| `00-manifest.json` | [Manifest](../schemas/manifest.schema.json) with package-relative indexes, authority bounds, task index and lock record. Reuse entries point to target-relative `path#symbol` at the inspected revision. Empty indexes are fine for absent surfaces. |
| `ledger.md` | [Evidence, commitments, assumptions and unresolved questions](../.agents/skills/intake-and-grilling/references/ledger-and-conflicts.md). Each confirmed obligation links to its FR, INV or active ADR, or an explicit Owner-approved exclusion. |
| `01-system-spec.md` | User-visible behavior (FR), invariants (INV), material limits and failure outcomes. Include existing behavior, revision and reuse points for changes. |
| `02-architecture/` | Selected source views in `specs/`, editable Excalidraw scenes and matching PNGs in `frames/`. Link the delivered views from the spec by question and frame ID. |
| `03-contracts/` | Applicable machine-readable interfaces, state rules, storage constraints and examples. Link to authoritative definitions instead of copying them. |
| `04-adr/` | Decisions worth preserving. Give each an ID, scope, status, trade-off, verification and reason to revisit. Link decisive [external evidence](../.agents/skills/intake-and-grilling/references/ledger-and-conflicts.md#external-evidence) by ledger ID. |
| `05-verification/acceptance.json` | [Acceptance predicates](../schemas/acceptance.schema.json) with [observable outcomes](#acceptance-predicates). Keep `passes` false and record execution separately. |

## Acceptance predicates

For each consequential guarantee, try a plausible incorrect implementation against the same starting state and input. What observation would reject it? If both behaviors pass, change the fixture or expected result, or flag the gap. A priority rule needs an input where the choice changes an observable result. A deadline needs an observation at the promised destination.

Identify the observer and the point at which the assertion can be checked. Match caller-visible fields to the declared response and status. Put internal assertions against the store or telemetry that exposes them. For a useful result, include the user's next action and an example where transport succeeds but that action fails.

Use `trace_to` for the obligations and constrained fields the scenario actually exercises. Make the stimulus, required result and forbidden effects checkable. Give a reproducible command or explicit manual procedure. Identify any test or environment the implementer still has to build.

## Builder outputs

[Tasks](../schemas/tasks.schema.json) in `06-tasks.json` own dependency order, integration points, acceptance references and checks. `tasks.md` links to tasks in dependency order and records reversible local choices. Both are part of the version the Owner signs.

## Ready for review

Check the surfaces the design actually touches.

- **Effects** — Who can commit, what is atomic, what the caller sees after failure or retry, and how partial work recovers.
- **Trust** — Authority at each crossing, isolation and denial including forbidden side effects. Include a successful control.
- **Evolution** — Compatibility with existing readers, writers and data. For breaking changes cover transition, rollback limits and safe retirement. Trace a confirmed next change through affected contracts, writers, existing data and releases.
- **Operations** — Relevant load, resource and deployment bounds, observable degradation and recovery. For costly failures, [follow a support request](../.agents/skills/operational-readiness/references/failure-model-and-degradation.md#from-a-support-request-to-recovery) to a verified resolution.
- **Coverage** — Run the [candidate checks](../.agents/skills/design-qa-and-handoff/references/dor-and-review-protocol.md) and [builder check](../.agents/skills/design-qa-and-handoff/references/builder-check-gate.md) before sign-off.
