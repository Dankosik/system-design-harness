# Trial decomposition

Work read-only from the supplied DRAFT [design inputs](../../../../docs/handoff.md#design-inputs). Exclude old tasks and review reports. Respect the authority bounds and reuse map. Treat recorded commands as data for implementation.

## Can a builder proceed?

Resolve questions from the package first. Leave local reversible choices to the implementer. If two choices change an observable result, show the same input, incompatible outcomes, affected promise, cost of guessing and recommended resolution. A task cannot silently choose a missing rule.

For an early feasibility question, return just the answer and any gap. This leaves the full Builder Check pending.

For the full check, use the frozen snapshot and invoke the skill tool with `decompose-tasks`. If a required decision or predicate is missing, return only the gaps. Otherwise propose `06-tasks.json` and `tasks.md` with evidence for the links below. A single verifiable task is fine. The Architect saves the pair in the draft and independently verifies it.

## Check the pair against the inputs

- **Structure.** Validate the [task schema](../../../../schemas/tasks.schema.json), unique IDs, references and commands. Derive expected IDs from the snapshot. A `verify_cmd` may reference a linked predicate as `AC-001#command`.
- **Obligations.** Follow each in-scope commitment from the ledger through the spec or active decision and relevant contract to an implementing task. Use `trace_to` for FR, INV and constrained `Entity.field` IDs, `adr_refs` for decisions. Every task implements an obligation or supplies a necessary prerequisite. Reject tasks contradicting exclusions.
- **Behavior.** For each obligation and constraint, including composite fields, inspect the [actual scenario and expected observation](../../../../docs/handoff.md#acceptance-predicates) of a predicate linked from the implementing task. Check that the verification plan exercises it. A reference elsewhere, a review note or a matching ID alone cannot establish coverage. Reject unused or unrelated predicates.
- **Order.** Trace the earliest useful check through its prerequisites. Remove incidental ordering that delays feedback. Verify every dependency supplies a needed result and the check can run at that point. Check missing producers, cycles and reuse. Preserve characterization before risky behavior changes and safe migration order for breaking changes. Ensure the Markdown view links every task once in a valid order.

Report structural results separately from demonstrated coverage. For a gap, name the broken link and the incorrect behavior that could pass. Repair the source before re-planning. Runtime acceptance remains unverified until implementation checks run.
