# Design sessions

The Owner should see the design evolve and understand the decisions that matter. Use these labels to find guidance. Combine steps, revisit assumptions and skip work that cannot affect the outcome.

## R0 · Understand the promise

On resume check the manifest, ledger, existing decisions and views. For an existing system use `brownfield-discovery` to trace the relevant behavior before asking for facts. Separately judge risk by the cost of a wrong decision and how easily it can be undone.

Use `intake-and-grilling` to establish [what the user can accomplish](../.agents/skills/intake-and-grilling/references/domain-discovery.md#walking-skeleton), constraints and meaningful exclusions. Show the outside view on the board. Record [who decided what](../.agents/skills/intake-and-grilling/references/ledger-and-conflicts.md) while the exchange is available. Ask the Owner only for missing decisions or evidence you cannot get. Keep dependent choices open and continue independent work.

If comparable products could reveal a simpler journey or a consequential choice, use `system-research` on that question. Treat differences as options for the Owner. Skip the search when the supplied facts settle the flow.

## R1 · Explore and design

Show the smallest path from action to observable result on the board. Identify who can commit each effect and what the caller can rely on. Check simpler workflows and existing capabilities first. A clear fit needs only the deciding reason. For a costly unresolved fork, consider an [independent alternative](delegation.md#independent-alternative) before committing to a proposal.

Before committing to substantial custom work, use `system-research` to look for existing solutions and transferable patterns unless the evidence already settles the choice. Use [solution exploration](../.agents/skills/system-design/references/compare.md) to compare credible alternatives and test the need for extra variants, providers or recovery paths. If simplification would drop a promised outcome, take that trade-off back to the Owner.

## R2 · Follow the risk

Challenge consequential decisions before other artifacts depend on them. Choose [evidence by the promise at risk](../.agents/skills/system-design/references/guarantees.md). A reversible local change may need only an example in R1.

- Where model output can be valid but unusable, use `ai-system-architecture` to define representative evaluation cases and the decision they inform.
- For a payment or other consequential write, use `service-contract` to follow a lost reply through retry and recovery. Check overlapping attempts and what each recipient actually guarantees.
- When facts can change between display, acceptance and completion, [test the intervening change](../.agents/skills/system-design/references/state.md#what-can-change-while-work-is-in-flight).
- When the decision depends on scale, deadlines or manual recovery, use `operational-readiness` to check the numbers and the responder's next safe action.
- When a guarantee depends on external behavior or a disputed failure mode, use `system-research` to check the relevant contract, implementation or incident. Translate transferable failures into [acceptance predicates](handoff.md#acceptance-predicates).
- For exposed consumers or data, plan coexistence and rollback.
- For an expensive unresolved choice, use `architecture-review` on just that proposal. An early critique cannot stand in for review of the complete draft.

Record decisions as they settle. Use `contract-first-design` for agreed interfaces and data constraints. Draw the views that clarify the risk. If evidence overturns an agreement, show the conflict and cost, reopen the affected decision with the Owner and refresh dependent work.

## R3 · Test the draft

Use `design-qa-and-handoff` to check and freeze [design inputs](handoff.md), resolve independent review findings and test whether a fresh builder can plan implementation from the same revision alone. If fixes keep creating new failures around one mechanism, [revisit the decision](../.agents/skills/design-qa-and-handoff/references/dor-and-review-protocol.md#when-fixes-keep-moving-the-failure).

## R4 · Owner LOCK

Lead with the decision facing the Owner. Link the exact candidate, tasks and [view index](../.agents/skills/live-whiteboard/SKILL.md#handoff). Summarize trade-offs, verified scope and remaining uncertainty. Only explicit approval of that complete version permits LOCK. Identify any runtime verification left for implementation.

## After handoff

If implementation uncovers a costly gap, retain the affected version, decision, observed outcome and a safe reproduction for an Owner-requested [design-retro](../.agents/skills/design-retro/SKILL.md#after-implementation). Keep the signed package unchanged. A retrospective leaves any revision or harness edit for a separate decision.
