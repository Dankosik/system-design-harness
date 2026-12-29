---
name: design-qa-and-handoff
description: >-
  Prepare or audit a design package, coordinate independent review and trial decomposition, verify coverage, or present the complete candidate for Owner LOCK.
---

# Design QA and handoff

The Owner approves the exact design and tasks that passed review. For an audit, inspect only. Keep external repositories and LOCKED versions read-only.

## R3 · Verify the DRAFT

1. Assemble [the package](../../../docs/handoff.md). Follow [candidate checks](references/dor-and-review-protocol.md#before-dispatch) using the [local commands](../../../docs/tools.md#review-a-version). Keep the input revision for this round.
2. Obtain [independent review](references/dor-and-review-protocol.md#independent-review). While a design change is pending, limit early builder input to the question that could change the decision.
3. Default to full [Builder Check](references/builder-check-gate.md) after review blockers are resolved. Parallel review and decomposition fit stable inputs when neither depends on an open decision. Use [separate fresh contexts](../../../docs/delegation.md#dispatch) on the same snapshot.
4. Independently verify the proposed task pair. Run `make check-package PROJECT="$version" REV="$inputs"` against the reviewed inputs. Check the manual evidence, coverage gaps and [earliest useful outcome](references/builder-check-gate.md#check-the-pair-against-the-inputs). Save the complete candidate revision with `make snapshot PROJECT="$version" STAGE=candidate REV="$inputs"`.

If design inputs change, ignore late results from older revisions, repeat affected checks and obtain a fresh task pair on the final inputs. Preserve independence on rechecks. For task-only fixes, recheck the pair against the unchanged inputs. On resume verify the recorded revision and both task files before reusing evidence.

## R4 · Sign-off

Present the [Owner decision](../../../docs/workflow.md#r4--owner-lock) only when both roles and required design checks support this exact version. Distinguish contract checks run, planned acceptance coverage and unverified runtime behavior. Missing evidence, unresolved blockers or absent approval keep it DRAFT. An unattended run stops before LOCK.

After explicit Owner approval, run `make verify-snapshot PROJECT="$version" REV="$candidate"`. On drift revalidate and seek fresh approval. Otherwise change only `status` and `locked_at` together in the manifest. Run `make verify-lock PROJECT="$version" REV="$candidate"` before reporting success. Hand off the verified version for implementation. Revisions require a new version.
