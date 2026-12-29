---
name: architecture-review
description: >-
  Review an existing architecture, ADR, RFC, design doc, diagram, or migration
  proposal. Use when asked whether a design holds up, where it can fail, whether
  its evidence supports a claimed guarantee, or whether proposed complexity is
  justified.
---

# Architecture review

Fix the review scope, proposal version, and claimed guarantees first. Read-only analysis—advice grants no permission to edit, deploy, replay, or experiment; protect private data. Distinguish observed evidence, documented guarantees, assumptions, and thought experiments. With author history in context, label the result **self-review**; for multi-surface reviews or an independent pass, use [coordination](../system-design/references/coordination.md).

## Find the first divergence

Start with the promise a caller could reasonably infer from the proposal (treat a misleading label as a reason to investigate). A defect needs a **reachable counterexample**: trace the shortest permitted history or input that breaks the promise—delay a message, interleave a write, restart after an effect, or introduce an unseen tenant, vertical, schema, or phrasing within the stated domain. For a deadline, separate elapsed time from time needed to reach the last required observer.

At the first divergence, show what each participant durably recorded, what it believes, what the caller observes, and what a restart, retry, or reconciliation recovers. If eventual completion is promised, name the progress assumption and test a permitted interruption that strands work.

## Test the evidence and the complexity

For a consequential claim, [choose evidence by the guarantee](../system-design/references/guarantees.md). Start with the promised observation even on re-review. Ask what could make a successful response useless to the actor. Check that the observer can actually see the asserted result at that point.

- **External claims** — If the verdict depends on an outside guarantee, use `system-research` within the review's source limits. Check the applicable version and trace the disputed case through the proposal. Separate missing evidence from demonstrated failures.
- **Positive control:** Change only what should permit success, holding observer and conditions fixed (a blanket refusal passes a naive safety check).
- **Guard deletion test:** Remove a decisive guard in thought. If no observation changes, look for another guard, an unreachable history, or a weak check; during rollback, note what still limits harm if that guard stays broken.
- **Load-bearing check:** Within the requested scope, apply the [deletion test](../system-design/references/compare.md#deletion-test) to infrastructure and supported variants. Flag an unapproved change to the promised outcome separately from a removable mechanism.
- **Open-set check:** Flag deterministic rules, keyword lists, regexes, or denylists claiming a general guarantee over an open-ended domain or input axis—one valid unseen case outside the list is a reachable counterexample. Require a generalizing mechanism (data, config, library, or model) or a narrowed deterministic guarantee.

## Deep-dive guides (open only if unresolved)

If the trace already settles the claim, stop and write the verdict. Open a guide only when an unresolved mechanic could reverse it:

- Retries, idempotency, or sync vs async replies: [retry](../service-contract/references/retry.md), [delivery](../service-contract/references/delivery.md)
- Consumers, fencing, poison pills, timers, or outboxes/sagas: [consumers](../service-contract/references/consumers.md), [scheduling](../service-contract/references/scheduling.md), [workflow](../service-contract/references/workflow.md)
- Service splits, code vs data/model rules, write races/freshness, caches, or hot keys: [boundaries](../system-design/references/boundaries.md), [variation](../system-design/references/variation.md), [consistency](../system-design/references/state.md), [caching](../system-design/references/cache.md), [partitioning](../system-design/references/partitioning.md)
- Rebuilds, resumable exports, capacity, overload, or backlog drain: [projections](../system-design/references/projections.md), [exports](../system-design/references/exports.md), [load](../system-design/references/load.md), [admission](../system-design/references/admission.md), [catch-up](../system-design/references/catch-up.md)
- Failover/restore or planned cutovers: [recovery](../system-design/references/recovery.md), [transition](../system-design/references/transition.md)

Lead with the verdict. Anchor each finding to the proposal section, concrete consequence, and smallest useful check or fix. Separate **contradictions**, **evidence gaps** (what remains unproven and what depends on it), **unjustified complexity** (when in scope), and **acceptable trade-offs**. A clean review ending with scope checked and remaining uncertainty is a complete outcome.
