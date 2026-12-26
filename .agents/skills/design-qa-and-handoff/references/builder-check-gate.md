# R4 · Builder Check and handoff gate

## Fresh-context dispatch

Confirm `LOCKED` and a valid lock timestamp in the selected [manifest](package-schemas.md). If either task file exists, verify the pair and report any missing or invalid output without overwriting it.

For a new handoff, give `task-decomposer` this gate and the output schemas. Instruct it to invoke the skill tool with `decompose-tasks`. Its only design evidence is the locked `vNNN/`. Exclude chat, prior drafts, reviewer and scout logs, outside repositories and the Architect's interpretation. Use the packaged Reuse Map for C.

## Bifurcation Gate

For the same input, state **A vs B**, the incompatible external contract, schema, security boundary or test outcome, and the concrete cost of guessing wrong. An internal choice with identical observable behavior stays with the implementer.

For example, on a repeated key with a different payload, returning the original receipt and rejecting the request imply different client behavior and tests. Guessing replay could make the client believe a different order was accepted. Check the frozen error contract before flagging this fork.

| Bucket | Action |
| --- | --- |
| Answered in Package | Cite the answer through the task's references. Flag missing manifest navigation for the next draft. No Owner question. |
| Local / Reversible (Ruling) | Continue with a safe default. Record the choice, reason and reversal cost in the task view. Carry it into `Reversible Assumptions` in the next editable ledger if still relevant. |
| Blocking (Owner Decision) | Require a demonstrated bifurcation involving irreversible migration or data loss, AuthZ or tenant isolation, incompatible contract change, or genuine guesswork without a safe default. |

Send **at most one batch** of Blocking questions ranked by Impact × Uncertainty. Use the 5–7 question budget as a ceiling, never a minimum. Include the source, A/B consequences, error cost and recommended default for each. Consolidate related decisions. If more than seven independent blockers remain, report the overflow and return the design for revision without guessing or opening another batch.

While blocked, return only the report. If an Owner ruling changes or supplements design inputs, put it in the next `vNNN` draft, repeat R3 and dispatch a fresh builder after its LOCK. A private answer in chat cannot complete the handoff.

## Verify the proposed pair

The decomposer validates the proposed pair before writing `06-tasks.json` and `tasks.md`. The Principal Architect independently verifies the resulting files against the locked inputs. Enforce the [task schema](package-schemas.md) and recompute coverage from the source IDs.

1. **Zero orphan requirements.** Inventory all `FR-###`, `INV-###`, active `ADR-###` and constrained `Entity.field` names from the spec, decisions and parsed contracts. For each, find an implementing task that cites it directly in `trace_to` or `adr_refs` and a predicate in that task's `acceptance_refs` whose `trace_to` also cites it. Check that the predicate exercises the actual constraint. Cover each constraint on a shared field and all fields of composite constraints.
2. **Zero orphan tasks.** Trace every task to a locked obligation or a necessary prerequisite consumed by a traced task. Reject invented scope, dangling references, missing verification commands and tests that no task owns. A schema filename, bare `tenant_id`, or test-only mention cannot cover `Order.tenant_id`.
3. **Dependency order.** Resolve all `depends_on` IDs, topologically sort the graph and reject cycles. Each consumed input must already exist or be produced by a direct or transitive prerequisite. Check reused symbols against the Reuse Map. For C include characterization before behavioral change. For breaking migrations require a dependency path from `migration-expand` through migration work in a `vertical` task to `migration-contract`.
4. **Handoff integrity.** Resolve command references, task links and package pointers. Reject unresolved placeholders. Check that the Markdown view lists every task exactly once in a valid topological order. Compare frozen inputs before and after dispatch.

Correct task-only errors before publication. A missing locked obligation or predicate requires a revised design. Report uncovered IDs, cycles or broken links explicitly. A valid plan establishes coverage only. Runtime acceptance remains unverified until implementation checks run.
