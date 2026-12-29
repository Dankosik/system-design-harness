# Candidate checks and independent review

## Before dispatch

Use the [package inventory](../../../../docs/handoff.md). Run `make check-package PROJECT="$version" STAGE=inputs` from the harness root. Reuse still-valid results. Record each check's scope, result or gap against the files it covers. Keep reports outside the package.

- Validate the manifest and acceptance files against their linked schemas with format checks. Reject unresolved blockers, duplicate keys or IDs, empty required inputs, unresolved placeholders and dangling references. The only pending reference before trial decomposition is the task index. Resolve index paths within this version except target reuse pointers.
- Check the [contract evidence](../../contract-first-design/SKILL.md#verify-before-r3-review), including examples bound to their declared dialect and outcome. Where applicable, require results for DDL and state fixtures. Parsing alone leaves those checks open.
- Where a decision relies on [external evidence](../../intake-and-grilling/references/ledger-and-conflicts.md#external-evidence), check its scope and freshness. A builder must be able to recover the decision and limits from the frozen inputs alone. Keep unresolved dependencies explicit.
- Resolve encoded IDs and references mechanically against the actual inputs. Before isolating the reviewers, compare the ledger and exclusions with the Owner's decisions. Trace in-scope promises, including limits and exceptions, through the spec to [acceptance predicates](../../../../docs/handoff.md#acceptance-predicates). Fix missing or misattributed decisions at the source.
- Regenerate selected views with `live-whiteboard`, run strict layout checks and inspect the PNGs at delivery size. Check [navigation](../../live-whiteboard/SKILL.md#handoff), named endpoints and explicit operation references. Different views can aggregate, repeat or omit detail.

Use `make snapshot PROJECT="$version" STAGE=inputs`. Confirm its revision matches the input check. Dispatch the returned `dir`, which excludes tasks. Retain the revision and evidence outside the candidate for comparison across fixes and context resets.

## Independent review

Give the critic the frozen inputs including sources, legend and renders. Have it follow real flows across views, contracts and decisions. Check who can write, what commits and how callers recover. Judge semantics from primary sources and legibility from the images. A successful parser or matching ID cannot prove either.

Check the outcome in both directions. Could every check pass while a required journey produces an unusable result? Could a conforming implementation fail a check because it expects a private field, a particular mechanism or a stronger guarantee? Trace the difference to the [actual observer](../../../../docs/handoff.md#acceptance-predicates).

Block on a reachable violation of a required promise or missing evidence needed to decide it. Dismiss invented scope and already mitigated cases with evidence. Use an independent verifier for material disputes when useful. Report lesser issues separately.

Keep the finding ID and failing trace across rounds. Distinguish a proposed correction, an applied change awaiting verification and an independently confirmed resolution in progress reports. Close a blocker only when independent evidence on the current revision defeats the trace or the Owner explicitly changes the promise and the revised design passes review.

## Focused re-review

Compare saved input revisions with `make diff PROJECT="$version" FROM="$previous" TO="$current"`. Include the actual changed renders for binary differences.

Give a fresh reviewer each open finding's ID, violated promise, original failure trace, exact diff, current affected sources **including unchanged dependent contracts**, and changed renders. Reproduce the original failure and check adjacent regressions, including other writers of the changed state. Try a different permitted history that breaks the same promise even if the suggested edit was applied exactly. If the baseline is lost, repeat independent review of the affected scope against current inputs and recover the original traces before claiming closure. Missing evidence keeps the finding open.

## When fixes keep moving the failure

If distinct findings recur around the same mechanism, the Architect reopens the decision that introduced it. Compare the repaired path with removing the mechanism or moving the responsibility. Preserve the same outcome, constraints and failure conditions. Keep the current design when the simpler path fails a real requirement. Reopen any product concession with the Owner.

Retain the original traces as regression cases across redesigns. Recheck affected contracts and obtain independent verification before closure. Keep unrelated work moving. A straightforward local fix needs no new design round.

Escalate a stalled dispute to the Owner with the smallest decision or evidence needed. Never auto-approve a blocked draft.
