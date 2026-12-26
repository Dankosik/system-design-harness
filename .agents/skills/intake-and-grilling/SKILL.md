---
name: intake-and-grilling
description: >-
  Lead R0 requirements interviews for real system design sessions. Use when an
  owner needs help scoping v1, grilling assumptions about critical user flows,
  resolving conflicting requirements or clearing Gate 1 blockers.
---

# Intake and grilling

What can the user count on when the system says “done”? Lead the interview in the Owner's language. The Owner decides what to give up.

Load the relevant guide before the first matching decision.

- **Drafting or revising a journey?** [Walking Skeleton and critical flow audit](references/domain-discovery.md)
- **Unclear operating limits or failure outcomes?** [Eight ASR probes](references/asr-probes.md)
- **First ledger entry or conflicting claims?** [Ledger and conflicts](references/ledger-and-conflicts.md)

## Where do we start?

For a new design use `projects/<YYYY-MM-DD>-<slug>/v001/`. On resume, read `ledger.md`, `00-manifest.json` if present, `04-adr/` and the latest frames before asking anything. Preserve settled decisions. Revise a `LOCKED` version only in the next `vNNN`.

Propose the first matching archetype, explain why and get the Owner's confirmation.

- **C — Brownfield.** Changing an existing codebase, live traffic or shared schema? Before grilling, invoke the skill tool with `brownfield-discovery`. Wait for the read-only `codebase-scout` report (As-Is and Reuse Map). Ask what must change or survive. Never ask the Owner to supply facts the scout can establish.
- **B — Distributed/High-Stakes.** Money, contested writes, tenant isolation, strict service guarantees or distributed work? Focus on the failure with the largest irreversible cost.
- **A — Compact.** Low impact and easy reversal? Keep the interview to the smallest useful journey and the limits that could rule it out.

## Which answer changes the plan?

Draft the Walking Skeleton from the brief. Ground v1 in today's workflow, the last costly failure, the desired outcome and the available time, budget and team.

Use measured or Owner-supplied load with units and a time window. Treat roughly 10× that baseline as a sensitivity check only where growth changes a decision.

Secure agreement on **at least three plausible Non-Goals**. Propose nearby variations of the journey to exclude from v1. Say what each cut saves and who loses an option.

Ask about a missing requirement only if two plausible answers change a hard-to-reverse decision. Bundle cheap defaults as reversible assumptions. Prioritize the most consequential choice the Owner can settle now.

Ask **one primary question on one axis per turn**. For trade-offs, describe a concrete failure in everyday terms, recommend the leanest viable response and price both A and B in time, work, access or risk. Make “yes” accept your recommendation. Wait for the answer.

Check each reply against the evidence and prior commitments. After every round, update the active version's four-bucket `ledger.md` on disk and show only the 2–4 line ledger delta in chat.

As journeys settle, invoke the skill tool with `live-whiteboard` to keep Excalidraw F1 current. Supply actors, external parties, trust boundaries and journeys through one black box.

## Can the Owner close Gate 1?

**No proposed stack, schemas or internal HLD boxes before Gate 1 passes.** While any Blocking Unknown remains, name the decision it holds up and seek the missing evidence or ruling.

Stop probing once the goals, required Non-Goals, audited primary flows and quantified limits per flow are clear and `Blocking Unknowns` is empty. Require a passing strict check for the current F1. Present that scope briefly and ask the Owner to confirm it and zero open blockers. A correction reopens the affected choice.

Record explicit approval in the ledger before handing off to R1. For unresolved design work, invoke the skill tool separately for each applicable branch.

- Distributed architecture → `system-design`
- Delivery contracts and retries → `service-contract`
- Threat modeling, row-level security or tenancy oracles → `security-and-tenancy`
