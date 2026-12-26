# Design sessions

The Owner should see the design evolve and understand the decisions that matter. Use these labels to find guidance. Combine steps, revisit assumptions and skip work that cannot affect the outcome.

## R0 · Understand the promise

On resume check the manifest, ledger, existing decisions and views. For an existing system use `brownfield-discovery` to trace the relevant behavior before asking for facts. Separately judge risk by the cost of a wrong decision and how easily it can be undone.

Use `intake-and-grilling` to establish the user journey, constraints and meaningful exclusions. Show the outside view on the board. Resolve uncertainty before committing to a choice it could reverse. Ask the Owner only for missing decisions or evidence you cannot get. Continue independent work.

## R1 · Explore and design

Before settling on a topology, consider simpler workflows and existing capabilities. A clear fit needs only the deciding reason. When alternatives or uncertain feasibility matter, use [solution exploration](../.agents/skills/system-design/references/compare.md). Show the smallest path from action to observable result on the board. Identify authority over each effect and what the caller can rely on. Use `contract-first-design` for agreed interfaces and data constraints.

## R2 · Follow the risk

Challenge the promises most likely to break. A reversible local change may need only an example in R1. For a payment even in one process, follow a lost reply through retry and recovery. Plan coexistence and rollback where existing consumers or data are exposed. Draw the views that clarify the risk.

Record decisions as they settle. If evidence overturns an agreement, show the conflict and cost, reopen the affected decision with the Owner and refresh dependent work.

## R3 · Test the draft

Use `design-qa-and-handoff` to freeze [design inputs](handoff.md), check them and obtain both independent review and a fresh builder's task graph. Resolve demonstrated gaps while the version is editable.

## R4 · Owner LOCK

Show the exact candidate, tasks, trade-offs, checks and remaining uncertainty. Only explicit approval of that complete version permits LOCK. Deliver the package and identify any runtime verification left for implementation.
