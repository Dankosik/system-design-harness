# Golden datasets and release gates

## What would change the decision?

Specify a versioned golden dataset as part of the design. Name its owner,
where the cases come from, who adjudicates disputed labels and which changes
require relabeling. If real traces are unavailable, identify provisional cases
and the evidence still needed before rollout.

Each case needs enough state to replay the decision. Include the request,
relevant permissions and source versions, acceptable outcomes or abstention,
forbidden effects and how to observe them. Cover ordinary work, costly errors,
known incidents and valid requests unlike the examples in the prompt. Keep
release cases out of tuning.

## Offline — which changes can ship?

- Compare the candidate and current path on the same frozen cases and starting
  state. Record model snapshot and settings, prompt, tool contracts, retrieval
  configuration and corpus version as applicable. Distinguish replaying saved
  outputs from fresh model trials. Isolate trial effects from real systems.
- Grade the final user outcome and actual state changes. Use deterministic
  checks for invariants. For subjective judgments, define a rubric with domain
  reviewers and check any automated judge against held-out human labels.
- Set thresholds before comparison from the agreed cost of wrong answers
  and unnecessary refusals. Compare by risk group and route. Repeat
  variable cases enough to expose instability and report uncertainty. An
  observed unauthorized disclosure or action blocks release regardless of mean
  quality. A clean sample alone cannot establish an access guarantee.

## Online — what stops a regression?

Enforce hard constraints inline before output or action. Sample redacted
production traces for quality review. Track failures, abstentions, latency
and spend by deployed version and affected group. A change in reasoning
settings can hurt long sessions while aggregate scores stay flat.

For risky changes, define the first exposed cohort, who stops expansion on
which signal and how to restore the last compatible configuration or disable
the feature. Keep shadow evaluations free of live effects. Turn confirmed
misses into regression cases. Version revised labels and preserve a stable
comparison set where expected behavior still holds.
