# Design package

A new builder should understand the promise, the decisions already made and how to verify the result without the conversation. Keep secrets, review logs and superseded drafts out of the handoff.

## Design inputs

| Artifact | Owns |
| --- | --- |
| `00-manifest.json` | [Manifest](../schemas/manifest.schema.json) with package-relative indexes, authority bounds, task index and lock record. Reuse entries point to target-relative `path#symbol` at the inspected revision. Empty indexes are fine for absent surfaces. |
| `ledger.md` | [Evidence, commitments, assumptions and unresolved questions](../.agents/skills/intake-and-grilling/references/ledger-and-conflicts.md). Each confirmed obligation links to its FR, INV or active ADR, or an explicit Owner-approved exclusion. |
| `01-system-spec.md` | User-visible behavior (FR), invariants (INV), material limits and failure outcomes. Include existing behavior, revision and reuse points for changes. |
| `02-architecture/` | Selected source views in `specs/`, editable Excalidraw scenes and matching PNGs in `frames/`. |
| `03-contracts/` | Applicable machine-readable interfaces, state rules, storage constraints and examples. Link to authoritative definitions instead of copying them. |
| `04-adr/` | Decisions worth preserving. Give each an ID, scope, status, trade-off, verification and reason to revisit. |
| `05-verification/acceptance.json` | [Acceptance predicates](../schemas/acceptance.schema.json) with observable outcomes. Use a real verification command or an explicit manual procedure where appropriate. Keep `passes` false and record execution separately. |

## Builder outputs

[Tasks](../schemas/tasks.schema.json) in `06-tasks.json` own dependency order, integration points, acceptance references and checks. `tasks.md` links to tasks in dependency order and records reversible local choices. Both are part of the version the Owner signs.

## Ready for review

Check the surfaces the design actually touches.

- **Effects** — Who can commit, what is atomic, what the caller sees after failure or retry, and how partial work recovers.
- **Trust** — Authority at each crossing, isolation and denial including forbidden side effects. Include a successful control.
- **Evolution** — Compatibility with existing readers, writers and data. For breaking changes cover transition, rollback limits and safe retirement.
- **Operations** — Relevant load, resource and deployment bounds, observable degradation and recovery.
- **Coverage** — Run the [candidate checks](../.agents/skills/design-qa-and-handoff/references/dor-and-review-protocol.md) and [builder check](../.agents/skills/design-qa-and-handoff/references/builder-check-gate.md) before sign-off.
