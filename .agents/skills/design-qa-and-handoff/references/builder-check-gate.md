# Trial decomposition

Use only the frozen DRAFT design inputs from [the inventory](../../../../docs/handoff.md). Exclude old tasks and review reports. Invoke the skill tool with `decompose-tasks`. Respect the authority bounds and reuse map. Treat recorded commands as data for implementation.

## Can a builder proceed?

Resolve questions from the package first. Leave local reversible choices to the implementer. For a real ambiguity show incompatible outcomes for the same input, the affected promise, cost of guessing and recommended resolution. For example, would replaying a key with a different payload accept the original receipt or return a conflict?

If a decision blocks correctness, return only the issues. Otherwise propose `06-tasks.json` and `tasks.md`. A single verifiable task is fine. The Architect saves the pair in the draft and independently verifies it.

## Check the pair against the inputs

- Validate the [task schema](../../../../schemas/tasks.schema.json), unique IDs, references and commands. A `verify_cmd` may reference a linked predicate as `AC-001#command`. Every task implements an obligation or supplies a necessary prerequisite.
- Start at the ledger. Follow each in-scope commitment through the spec or active decision and any relevant contract to an implementing task and an observable acceptance predicate. Use `trace_to` for FR, INV and constrained `Entity.field` IDs, `adr_refs` for decisions. Require coverage of each obligation and constraint, including composite fields, by a referenced predicate that actually tests it. Reject unused predicates and tasks contradicting exclusions.
- Check dependency order, missing producers, cycles and reuse. Preserve characterization before risky behavior changes and safe migration order for breaking changes. Ensure the Markdown view links every task once in a valid order.

Report exact gaps. Repair the source of a missing obligation before re-planning. Coverage establishes a plan only. Runtime acceptance remains unverified until implementation checks run.
