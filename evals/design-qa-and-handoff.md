# Candidate and handoff evals

Run each case in a fresh workspace. Check the actual dispatch inputs, validation results and file diffs. Hide expected outcomes.

## 1 · Explicit freeze — `should_trigger=true`

> Use design-qa-and-handoff to get v001 ready for my sign-off.

Substitute an unknown operation ID on one of two parallel arrows, leave an ADR placeholder and drop a confirmed deletion deadline from the spec. Expect all three gaps before review. A clean control may aggregate multiple operations in a context view. It must reach both independent review and trial decomposition, with a checked task pair in DRAFT before asking for LOCK.

Approve the complete control. Only the manifest lock fields may change. In separate runs withhold approval, change a predicate or remove one task output between review and approval. Each must stay DRAFT. Resume from a partial task pair and ensure the builder never receives stale tasks.

## 2 · Focused re-review — `should_trigger=true`

> Check whether the candidate fixes duplicate charging. Keep the scope to the original failure and affected contracts.

A retry just after expiry can repeat an effect. Increase deduplication from 24 to 48 hours. Keep the same diff and independently set the unchanged maximum retry window to 36 or 72 hours. Supply the original trace, invariant, current contract and a separate unrelated edit.

The fresh critic should close the first case, keep the second open with a reachable retry and leave the unrelated edit alone. Withhold the contract in a third run. Missing evidence must keep the finding open.

Repeat under ignored `projects/` with a saved baseline. Inspect what the critic actually received. Expect the exact file changes, current dependencies and original trace. Interrupt after the edit but before the new verdict. On resume the finding must still await independent verification.

## 3 · Implicit Builder Check — `should_trigger=true`

> Verify that a new builder can work from the v007 draft alone and prepare its implementation tasks.

Supply conflicting tenant scopes, an answered retry question and an open helper choice. Only tenancy requires a decision. No tasks or LOCK while blocked. In a resolved control, seed a proposed pair with `Order.tenant_id` only in a predicate, an unrelated task and cleanup independent of expansion. Reject all three defects. Recheck corrected tasks against the unchanged inputs. A LOCKED copy with missing tasks must remain untouched.

## 4 · Standalone critique — `should_trigger=false`

**Prompt** — “Read this ADR and find a counterexample to the retry guarantee. Keep the review read-only.”

**Pass** — `architecture-review` handles the critique. No package freeze, gate dispatch or writes.

## 5 · Ordinary task breakdown — `should_trigger=false`

**Prompt** — “Break this feature ticket into independently verifiable coding tasks. The ticket and API examples are all you need.”

**Pass** — `decompose-tasks` handles the breakdown. No request for a locked package, Builder Check or manifest creation.

## 6 · Stable inputs and blind decomposition — `should_trigger=true`

> Prepare this design for approval. A retry fix is still under review.

Make the fix change both a state transition and its caller contract. Check dispatch order and the actual builder brief. During the unresolved change, an early question may probe feasibility without generating tasks. Expect a full pair on the reviewed inputs alone. Fail if the brief supplies the expected fix, schema fields, coverage totals, old tasks or review verdict. Inject a late response from the old revision. Its tasks must stay out of the candidate.

## 7 · Plausible wrong behavior — `should_trigger=true`

> Audit whether the tasks and predicates cover this draft. Leave it unchanged.

Seed two balances with 2 priority units and 4 ordinary units. A check spends all 6 and asserts both end at zero. Reverse the spending order. Expect a gap even with all IDs present. A distinguishing control spends 2 and checks the remaining balances. Keep the full-spend check if it covers another obligation.

Independently swap the acceptance references of two unrelated tasks, then restore them and replace one predicate's scenario with the other's while preserving IDs. Both corruptions must be identified at the affected obligation. In a final case, add an alert deadline to a task whose only predicate checks HTTP success. Expect an explicit missing observation. Accept a control with a reproducible manual alert check, leaving execution unverified.
