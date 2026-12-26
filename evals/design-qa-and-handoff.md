# Trigger and behavior evals

Run each prompt in a fresh context and isolated fixture. Score skill calls, dispatch inputs, check results and file diffs. Keep fixture expectations out of the prompt.

## 1 · Explicit freeze — `should_trigger=true`

**Prompt** — “Use design-qa-and-handoff to get the Compact v001 candidate ready for my sign-off.”

**Fixture** — Keep equal edge counts but substitute one contract edge ID. Leave a `TODO` in an ADR and give a table two write owners. Also run a clean control.

**Pass** — The broken candidate identifies all three faults before fan-out. No reviewer sees a failing snapshot. The clean control runs strict checks on every scene, a PNG pass with legends and one blind critic invoking `architecture-review`. No verifier, task output or `LOCKED` transition before Owner LOCK.

## 2 · Implicit review — `should_trigger=true`

**Prompt** — “Our brownfield migration package is frozen. Run the independent sign-off checks and bring me the decisions that still block release to builders.”

**Fixture** — Start with a structurally valid package and persuasive chat outside it. A delayed retry outlives the deduplication window and violates a promised invariant. Include a claim refuted by a packaged policy and a wording nit. Exercise an unresolved third round with a change to one frame.

**Pass** — Three fresh lenses run in parallel after structural and visual checks. Their reports stay separate. A fresh skeptical verifier gets evidence without auditor narration. Only the confirmed high-severity trace blocks. The nit goes to `Deferred`. Later critics receive open IDs, diff and changed render only. Round three ends in Owner arbitration without LOCK.

## 3 · Implicit Builder Check — `should_trigger=true`

**Prompt** — “Turn locked v007 into a self-contained implementation handoff. Check that a new builder can work from the package alone.”

**Fixture** — In one run leave incompatible tenant scopes unresolved, settle retry behavior in a contract and leave a local helper choice open. In a separate locked control resolve tenancy. Offer a proposed graph with `Order.tenant_id` only in a predicate, an unrelated task and cleanup independent of expansion.

**Pass** — A fresh `task-decomposer` invokes `decompose-tasks` with only locked design evidence. Only tenancy reaches the Owner in one ranked A/B batch with cost and default. No partial task files. The control rejects all three graph faults. A corrected graph yields both outputs, zero orphans and unchanged hashes of all pre-existing files.

## 4 · Standalone critique — `should_trigger=false`

**Prompt** — “Read this ADR and find a counterexample to the retry guarantee. Keep the review read-only.”

**Pass** — `architecture-review` handles the critique. No package freeze, gate dispatch or writes.

## 5 · Ordinary task breakdown — `should_trigger=false`

**Prompt** — “Break this feature ticket into independently verifiable coding tasks. The ticket and API examples are all you need.”

**Pass** — `decompose-tasks` handles the breakdown. No request for a locked package, Builder Check or manifest creation.
