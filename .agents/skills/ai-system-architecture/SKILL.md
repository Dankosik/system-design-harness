---
name: ai-system-architecture
description: >-
  Design production LLM, generated media, RAG and tool-using agent features in R1–R2.
  Use for single calls vs agent loops, permission-aware retrieval and
  citations, LLM tool approval, prompt injection, model or prompt evals,
  inference budgets and token streaming.
---

# AI system architecture

What can the caller trust if the model returns a plausible but wrong answer?
Trace a real request from the caller through the proposed model step to the
visible answer and any external effects. Design only. Use supplied evidence
and specify how to test open claims without sending data or running live trials.

Read the relevant guide before settling each open decision.

- **Control** over the next step, tool authority or human approval → [Agent boundaries](references/agent-boundaries.md)
- **Evals** when valid output could still be unusable or the model, prompt or pipeline changes → [Golden datasets and release gates](references/release-gates.md)
- **Retrieval** from changing or restricted sources, including citations → [RAG freshness and access](references/rag-freshness-and-acls.md)
- **Runtime** metered calls, spend caps, fallback routes, streaming or background work → [Latency and spend](references/latency-and-spend.md)

## R1 — What does the application promise?

Name the user outcome, the current baseline and the cost of a wrong answer
versus abstaining. Keep the existing path if it already meets the need.
Isolate the judgment that needs a model.

| Boundary | Decision the design must settle |
| --- | --- |
| Input | Which facts are authoritative, which may go to the model, and under whose identity? |
| Output | What can be displayed immediately, what needs verification, and what happens on refusal or incomplete output? |
| Effect | Which application operation checks policy and commits the change? What evidence confirms success? |

Keep money calculations, authorization and safety invariants in trusted code.
For indirect prompt injection, separate trusted instructions from retrieved
text, tool results and prior model output. Assume the model follows hostile
text anyway. Enforce capabilities, policy and consent outside the prompt.
Minimize context and redact PII and secrets before external model calls
(including embeddings and reranking) and before logging or building eval cases.
If required data cannot leave the boundary safely, keep processing inside it
or narrow the feature.

Tie the golden dataset, expected outcomes and release gate to the feature
contract, even for a single call. Specify hard usage limits for metered work.

## R2 — Where could the promise break?

For a selected risk, trace the failure through the same path. Mark the last
point where disclosure or action can still be stopped, what the caller sees,
and the observable result that would falsify the guarantee. Carry that case
into the harness acceptance predicates. Keep proposed checks distinct from
measured results. For compact designs, settle applicable checks in R1.

## Adjacent decisions

Invoke the skill tool separately by bare name when the corresponding decision is open.

- General retries, queues, delivery and idempotency → `service-contract`
- Database tenant isolation and API authorization → `security-and-tenancy`
- General mechanisms for open-ended variation → `system-design`
