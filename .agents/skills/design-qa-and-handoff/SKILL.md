---
name: design-qa-and-handoff
description: >-
  Prepare or audit a design package, coordinate independent review and trial decomposition, verify coverage, or present the complete candidate for Owner LOCK.
---

# Design QA and handoff

The Owner approves the exact design and tasks that passed review. For an audit, inspect only. Keep external repositories and LOCKED versions read-only.

## R3 · Verify the DRAFT

1. Assemble [the package](../../../docs/handoff.md). Run [candidate checks and freeze the inputs](references/dor-and-review-protocol.md#before-dispatch).
2. Obtain [independent review](references/dor-and-review-protocol.md#independent-review). While a design change is pending, limit early builder input to the question that could change the decision.
3. Default to full [Builder Check](references/builder-check-gate.md) after review blockers are resolved. Parallel review and decomposition fit stable inputs when neither depends on an open decision. Use [separate fresh contexts](../../../docs/delegation.md#dispatch) on the same snapshot.
4. Independently verify the proposed task pair. Compare the draft's design inputs with the reviewed snapshot before recording the complete candidate's file set and hashes including tasks.

If design inputs change, ignore late results from older revisions, repeat affected checks and obtain a fresh task pair on the final inputs. Preserve independence on rechecks. For task-only fixes, recheck the pair against the unchanged inputs. On resume verify the recorded revision and both task files before reusing evidence.

## R4 · Sign-off

Present the [Owner decision](../../../docs/workflow.md#r4--owner-lock) only when both roles and required design checks support this exact version. Distinguish contract checks run, planned acceptance coverage and unverified runtime behavior. Missing evidence, unresolved blockers or absent approval keep it DRAFT. An unattended run stops before LOCK.

After explicit Owner approval, compare the complete file set and hashes with the verified candidate. On drift revalidate and seek fresh approval. Otherwise change only `status` and `locked_at` together in the manifest, validate it and confirm the rest is unchanged. Hand off to the target repository for implementation. Revisions require a new version.
