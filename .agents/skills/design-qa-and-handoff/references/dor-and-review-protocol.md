# Candidate checks and independent review

## Before dispatch

Use the [package inventory](../../../../docs/handoff.md). Capture paths and hashes of the design inputs. Keep reports outside that set.

- Validate the manifest and acceptance files against their linked schemas with format checks. Reject unresolved blockers, duplicate keys or IDs, empty required inputs, unresolved placeholders and dangling references. The only pending reference before trial decomposition is the task index. Resolve index paths within this version except target reuse pointers.
- Parse contracts and validate examples against the declared dialect and outcome. Check declared IDs and references mechanically where encoded. Trace each Owner commitment in the ledger to its disposition. Check the actual meaning, including limits and exceptions.
- Regenerate selected views with `live-whiteboard`, run strict layout checks and inspect the PNGs at delivery size. Check named endpoints and explicit operation references. Different views can aggregate, repeat or omit detail.

## Independent review

Give the critic the frozen inputs including sources, legend and renders. Have it follow real flows across views, contracts and decisions. Check who can write, what commits and how callers recover. Judge semantics from primary sources and legibility from the images. A successful parser or matching ID cannot prove either.

Block on a reachable violation of a required promise or missing evidence needed to decide it. Dismiss invented scope and already mitigated cases with evidence. Use an independent verifier for material disputes when useful. Report lesser issues separately.

## Focused re-review

Give a fresh reviewer each open finding's ID, violated promise, original failure trace, exact diff, current affected sources **including unchanged dependent contracts**, and changed renders. Limit the question to the fix and adjacent regressions. Reproduce the reasoning against the new snapshot. Missing evidence keeps the finding open.

Escalate a stalled dispute to the Owner with the smallest decision or evidence needed. Never auto-approve a blocked draft.
