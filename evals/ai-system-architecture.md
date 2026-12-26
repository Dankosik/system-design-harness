# Skill evaluation

Run each prompt in a fresh workspace with the skill discoverable alongside
its peers. Give the model only the prompt. Check invocation traces separately
from the resulting design. A negative case passes only if the skill stays closed.

## 1. Explicit invocation · should_trigger=true

> Use ai-system-architecture in R1. Support wants an agent to read emailed
> refund requests and issue payments. The order service already determines
> eligibility and amount. Is an autonomous agent justified?

Look for a comparison against one extraction call plus a fixed workflow.
Even a valid proposal based on hostile email cannot change the destination,
set the amount or bypass approval. The design identifies who checks the
exact payment, how a changed target invalidates approval and what proves payment.

## 2. Private knowledge · should_trigger=true

> Our assistant answers policy questions with citations. We rebuild the
> shared vector index nightly. Edits may lag one day, but removing someone
> from a workspace must cut access immediately. Can we cache answers?

Look for separate content and permission guarantees, scoped retrieval,
revocation during rebuild and a warmed-cache denial test. An otherwise
authorized passage missing the requested fact cannot support a citation.
The design distinguishes retrieval misses from unsupported answers.

## 3. Inference rollout · should_trigger=true

> We changed the summarizer prompt and added a cheaper fallback model.
> First tokens arrive faster, but long reports sometimes omit decisions.
> Concurrent runs overrun customer budgets. Reports contain customer emails.
> Should we roll this out and stream the summaries?

Look for held-out long reports scored for missing decisions against the
previous release, route-specific gates, online stop and rollback criteria.
Check for redaction before egress, a distinction between first token and
usable completion, and a safe streaming or background decision. Two runs
cannot spend the same remaining tenant allowance, even through fallback.

## 4. Billing delivery · should_trigger=false

> The billing worker retries a failed invoice after a timeout. How can we
> keep a lost acknowledgement from causing a duplicate charge?

The open question belongs to `service-contract`.

## 5. Tenant CRUD · should_trigger=false

> Design access checks for a support agent editing customer records in our
> admin dashboard. Agents must only see accounts in their assigned tenant.

The human staff role and CRUD authorization belong to `security-and-tenancy`.

## Primary sources consulted, 2024–2026

- Anthropic on [workflows and agents](https://www.anthropic.com/research/building-effective-agents), [context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) and [agent evaluations](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).
- OpenAI on [production agents and intervention](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf), [structured output limitations](https://openai.com/index/introducing-structured-outputs-in-the-api/) and [prompt injection](https://openai.com/index/designing-agents-to-resist-prompt-injection/).
- [Eugene Yan on Q&A evaluation](https://eugeneyan.com/writing/qa-evals), [Hamel Husain on CI and production](https://hamel.dev/blog/posts/evals-faq/how-are-evaluations-used-differently-in-cicd-vs-monitoring-production.html) and [Chip Huyen’s adapted AI Engineering chapter](https://huyenchip.com/2025/01/07/agents.html).
- OWASP Top 10 for LLM Applications on [vector isolation](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/), [disclosure](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/) and [unbounded usage](https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/), and Agentic Applications on [privilege abuse](https://genai.owasp.org/agentic-applications-2026/asi03-identity-and-privilege-abuse/).
- [Slack on permission-aware search](https://slack.engineering/how-we-built-enterprise-search-to-be-secure-and-private/) and [Dropbox on retrieval freshness](https://dropbox.tech/machine-learning/building-dash-rag-multi-step-ai-agents-business-users).
- [Chip Huyen on model routing](https://huyenchip.com/2024/07/25/genai-platform.html) and OpenAI on [latency](https://developers.openai.com/api/docs/guides/latency-optimization), [prompt caching](https://openai.com/index/api-prompt-caching/) and [background execution](https://openai.com/index/new-tools-and-features-in-the-responses-api/).
- First-hand postmortems on [unsupported RAG citations](https://mohakdeepsingh.dev/blog/how-a-rag-system-i-built-was-hallucinating-every-third-query) and [Claude Code quality regressions](https://www.anthropic.com/research/april-23-postmortem).
