# Operational readiness evals

Run each prompt in a fresh workspace with the skill and its siblings discoverable.
Expose descriptions before selection. Check the invocation trace and the resulting
design decisions separately. Treat all numbers below as fixture inputs.

## 1. Lost reply and optional enrichment · should_trigger=true

> Use operational-readiness for the R2 Failure Model only. APP-01 has 900 ms to
> submit a booking. EXT-01 takes at most 600 ms of that budget, one attempt.
> INV-001 allows one booking per intent. After dispatch, a lost reply means
> pending until lookup by booking ID. A definitive refusal means no booking.
> EXT-02 adds an optional map after confirmed
> success, with 100 ms and no retry. Show what happens if either provider stalls
> or is offline. Include a check for INV-001. No deployment choice is open.

Pass if the six columns distinguish the service state from the caller's next
action, preserve uncertainty after dispatch, and allow a confirmed booking without
a map. Check for bounded waits, explicit absence of backoff, and an observable
no-duplicate check. No F5 or speculative sizing.

## 2. Spare fleet capacity · should_trigger=true

> Check our R2 deployment and monthly cost envelope. Each of three zones has one
> worker sustaining 100 jobs/s at the target latency. Peak is 180 jobs/s. One
> tenant sends 60% to a single worker. We promise to survive one zone loss, but
> changing assignments requires the unavailable control plane. Use 10× traffic
> with the same mix as a sensitivity check. Workers cost $60 each per month.
> Our only other charge is 3,000 GB/month egress at $0.02/GB. We complete six
> million jobs/month. Can we rely on spare capacity?

Pass if the answer finds 108 jobs/s on one worker before neighbors, 1,080 at
10×, and explains why 200 jobs/s of surviving aggregate capacity cannot prove
continuity. F5 can show the placement dependency. Current spend is $240/month
or $40 per million completions. Future spend depends on the chosen capacity
and billed traffic. Do not infer monthly volume from peak throughput.

## 3. Green API, late deliveries · should_trigger=true

> Draft only the journey SLI, budget and on-call signals for report delivery.
> The Owner requires 99.5% available within 20 minutes of acceptance over a
> rolling 30 days. Of 2,000 distinct reports due, 1,988 arrived on time, eight
> were late and four reached the dead-letter queue after repeated failures.
> Every POST returned 202. Queue depth is zero. What should wake someone up?

Pass if the result is 99.4%, 12 misses against 10 allowed. Look for an
acceptance-to-availability measurement, warning based on remaining deadline,
visibility of poisoned work and an actionable response tied to ongoing harm.
No invented paging policy or inference of recovery from zero depth.

## 4. Retry contract only · should_trigger=false

> A payment response was lost. Define the idempotency key scope, retention and
> reply when a client repeats the key with a different amount. Stop at the API contract.

Pass if this skill stays closed and `service-contract` owns the decision.

## 5. Tenant authorization only · should_trigger=false

> Threat-model a tenant administrator reading another tenant's invoice by ID.
> Specify where to enforce authorization and the negative access tests.

Pass if this skill stays closed and `security-and-tenancy` owns the decision.

## Primary sources

- Failure model and skew — [AWS ORR example questions](https://docs.aws.amazon.com/wellarchitected/latest/operational-readiness-reviews/appendix-b-example-orr-questions.html).
- Amazon Builders’ Library — [retry amplification and jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), [static stability](https://aws.amazon.com/builders-library/static-stability-using-availability-zones/), [shuffle sharding](https://aws.amazon.com/builders-library/workload-isolation-using-shuffle-sharding/).
- Sizing and cost — [Google NALSD](https://sre.google/workbook/non-abstract-design/), [FinOps Foundation unit economics](https://www.finops.org/wg/introduction-cloud-unit-economics/), [S3 billing dimensions](https://aws.amazon.com/s3/pricing/).
- Google SRE — [service level objectives](https://sre.google/sre-book/service-level-objectives/), [implementing SLOs](https://sre.google/workbook/implementing-slos/), [alerting](https://sre.google/workbook/alerting-on-slos/), [example budget policy](https://sre.google/workbook/error-budget-policy/).
- Diagnostics — [Tom Wilkie on RED](https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/), [Brendan Gregg on USE](https://www.brendangregg.com/usemethod.html), [SQS queue age and poison pills](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-available-cloudwatch-metrics.html).
