---
name: design-retro
disable-model-invocation: true
description: "Review a finished design or implementation and propose the smallest change that would prevent a repeat failure."
argument-hint: "<project/vNNN> [review, Builder Check, or implementation evidence]"
---

# Design retro

Return a concise proposal in chat only. Keep the harness, locked packages and external repositories read-only.

## Establish what happened

Identify the exact `projects/<date>-<slug>/vNNN/` and check `00-manifest.json` for status and lock time.
Match reports to the revision each reviewer or builder saw. Check the actual dispatch for inherited answers. Separate fixes awaiting verification, independently closed findings and gaps that survived `LOCK`.
If evidence is missing, mark affected conclusions unverified. Ask only for sources that would change the decision.

Check the decisions at risk against `docs/workflow.md` and `docs/handoff.md`.
Pair each package path and ID or section with a cited observation and its cost.

- **Decision** — Compare the recorded obligation or exclusion with the original choice and scope of delegation. Trace any added requirement to the work it caused.
- **Review** — Check the critic’s failure trace against the candidate and any verifier ruling.
  For a false positive, cite the fact that defeats the trace and any rework it caused.
- **Excalidraw** — Inspect the rendered PNG and legend against the frame spec. For a visibility complaint, check which frames the Owner could actually reach from the board or linked views.
- **Decomposition or implementation** — Trace the invariant through its contract, task and acceptance predicate
  to the Builder Check, diff or failing test. For ambiguity, show two incompatible observable outcomes the package permits.
  Check whether the predicate distinguishes those outcomes. Separate missing decisions from buried answers, implementation drift and later changes in scope.

## After implementation

Compare the signed intent with the actual change and its observed outcome. Look for consequential decisions the builder had to guess, unworkable contracts, discarded components, changes to task boundaries, invalidated estimates and checks that passed despite a defect. Follow the ones that changed cost or behavior.

For each material divergence, locate the first stage where the deciding information was available. Distinguish an avoidable design miss from a justified discovery, changed scope or implementation error. Preserve the smallest redacted reproduction and a valid control in your proposal so the next run can test the lesson. Keep production data and speculative rules out.

## Choose the smallest effective fix

Locate the earliest point that could have prevented the incident. Check what evidence was accessible,
which checks actually ran and whether the current harness already covers the failure.

- **Project only** — Recommend corrections in the active DRAFT or the next version after LOCK. Keep local coding errors downstream.
- **Environment first** — Prefer restoring missing inputs, wiring an existing check or tightening the contract or schema.
- **Recurring failure** — Two independent incidents with the same cause justify a reusable rule.
  Count repeated comments on one incident only once. Prefer a deterministic test or lint rule.
  Only when detection requires judgment, quote and delete or replace the noisy line in the proposed diff
  for the owning skill. If guidance is missing, propose one line there.

## Owner decision

When the evidence supports no intervention, report **no change needed** with the decisive evidence and stop.

Rank fixes by demonstrated harm and recurrence. Tie each to its evidence, exact target path and section or key,
minimal before → after diff and trade-off. Describe a replay that catches the failure and preserves a valid case.
For critic changes, also check that unrelated findings stay unchanged. Label unrun checks explicitly.

Request explicit Owner approval of the proposed diff and stop. Package `LOCK` grants no such approval.
