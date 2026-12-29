# Candidate checks and independent review

## Before dispatch

Use the [package inventory](../../../../docs/handoff.md). Reuse available validators and still-valid results. Record each check's scope, result or gap against the files it covers. Keep reports outside the package.

- Validate the manifest and acceptance files against their linked schemas with format checks. Reject unresolved blockers, duplicate keys or IDs, empty required inputs, unresolved placeholders and dangling references. The only pending reference before trial decomposition is the task index. Resolve index paths within this version except target reuse pointers.
- Check the [contract evidence](../../contract-first-design/SKILL.md#verify-before-r3-review), including examples bound to their declared dialect and outcome. Where applicable, require results for DDL and state fixtures. Parsing alone leaves those checks open.
- Resolve encoded IDs and references mechanically against the actual inputs. Before isolating the reviewers, compare the ledger and exclusions with the Owner's decisions. Trace in-scope promises, including limits and exceptions, through the spec to [acceptance predicates](../../../../docs/handoff.md#acceptance-predicates). Fix missing or misattributed decisions at the source.
- Regenerate selected views with `live-whiteboard`, run strict layout checks and inspect the PNGs at delivery size. Check [navigation](../../live-whiteboard/SKILL.md#handoff), named endpoints and explicit operation references. Different views can aggregate, repeat or omit detail.

Preserve the checked inputs as an immutable snapshot outside the candidate, with relative paths and hashes. A private local copy is sufficient. Include sources, scenes and renders. Exclude prior task pairs and review history. Verify the copy matches the checked files before dispatch. Retain the baseline for comparison across fixes and context resets.

## Independent review

Give the critic the frozen inputs including sources, legend and renders. Have it follow real flows across views, contracts and decisions. Check who can write, what commits and how callers recover. Judge semantics from primary sources and legibility from the images. A successful parser or matching ID cannot prove either.

Block on a reachable violation of a required promise or missing evidence needed to decide it. Dismiss invented scope and already mitigated cases with evidence. Use an independent verifier for material disputes when useful. Report lesser issues separately.

Keep the finding ID and failing trace across rounds. Distinguish a proposed correction, an applied change awaiting verification and an independently confirmed resolution in progress reports. Close a blocker only when independent evidence on the current revision defeats the trace or the Owner explicitly changes the promise and the revised design passes review.

## Focused re-review

Compare the saved inputs with the next checked snapshot. Git ignores `projects/`, so use a directory comparison such as `git diff --no-index -- "$previous" "$current"` on the two copies (exit 1 means differences). Hashes identify revisions. The diff shows what changed.

Give a fresh reviewer each open finding's ID, violated promise, original failure trace, exact diff, current affected sources **including unchanged dependent contracts**, and changed renders. Check the original failure and adjacent regressions, including other writers of the changed state. If the baseline is lost, repeat independent review of the affected scope against current inputs and recover the original traces before claiming closure. Missing evidence keeps the finding open.

Escalate a stalled dispute to the Owner with the smallest decision or evidence needed. Never auto-approve a blocked draft.
