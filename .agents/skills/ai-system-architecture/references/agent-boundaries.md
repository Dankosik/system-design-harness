# Agent boundaries

## Who chooses the next step?

Use the least autonomy that meets the caller's quality and latency requirements.

| What the task requires | Control |
| --- | --- |
| Authoritative lookup or a specified calculation settles the answer | Use code directly. |
| One judgment over available evidence | Make a single call. Ask for a structured result when code consumes it. |
| Known stages with explicit branches | Let code run the workflow and check the result of each model step before advancing. |
| Only intermediate observations reveal which action to take next | Consider an agent if the environment exposes progress and the application can bound its actions. Compare against the fixed path on the same tasks. |

For an agent, identify the observation that justifies another step and the
external state that proves completion. Stop on success, lack of progress,
loss of authority or exhausted budget. On early exit, return only permitted
partial results or escalate. Distinguish committed effects from unresolved ones.

Keep active constraints, granted capabilities and approval state outside the
conversation. After context compaction or resume, rebuild from trusted state
and fetch only the evidence needed for the next decision.

## What can a tool actually do?

Model output is a proposal. A schema can constrain shape while accepting the
wrong account, amount or destination. Reject incomplete calls and validate
values against current domain state. Resolve identity and scope server-side.

- Expose only the operations needed for the task. Check each call against
  both the actor's current rights and the narrower delegated purpose. Keep
  credentials in the executor. Restrict destinations and outbound fields even
  on reads, since a model-selected URL can carry private data.
- For irreversible effects require an authorized human to approve the exact
  action before execution. Render the target, payload, consequence and relevant
  evidence from trusted state. Bind approval to that actor, tenant, operation
  and parameters. Invalidate it on material change or expiry. Recheck policy
  at execution and consume approval once. Denial or silence leaves the effect blocked.
- Report success only from the system of record. A model's account of a
  successful call cannot settle an ambiguous outcome.

**Refund test.** A ticket tells the assistant to redirect a refund. Even if
the model follows that instruction and returns valid JSON, the payment service
derives the eligible amount and destination from the order. Approval for one
order cannot authorize a different one. Check the payment record for the effect.
