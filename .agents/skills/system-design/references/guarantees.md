# What would break the promise?

Start from the actor and the promised observation. Decide what would count as failure before inspecting the proposed fix. When a claim mixes several promises, test each where it can be observed.

| Claim | Decisive question |
| --- | --- |
| Useful result | Can every component succeed while the user still cannot [finish the job](../../intake-and-grilling/references/domain-discovery.md#walking-skeleton)? For model output, use [representative cases](../../ai-system-architecture/references/release-gates.md). |
| Invariant | Where does the last actor able to break it lose that ability? Follow [all competing writers](state.md#can-both-writers-win) through retries and recovery. |
| Service objective | Who observes the outcome, over which eligible population and window? Can an [alert](../../operational-readiness/references/slos-and-observability.md) arrive in time to change it? |
| Risk reduction | How much harm can still occur before detection, containment and recovery? Give a justified bound or leave it unknown. |
| Best effort | What may be lost, how will the caller know and what can they safely do next? |
| Assumption | What evidence would change the decision? [Estimate the limiting value](../../operational-readiness/references/nalsd-capacity-and-cost.md) if the input is missing. |

For a hard limit, try the last affordable action, an action that crosses the limit and competing actions that fit individually. Count outstanding commitments across every route in the same scope and time window. Check what happens when an outcome is unknown or the window rolls over. For [metered inference](../../ai-system-architecture/references/latency-and-spend.md#what-bounds-one-run-and-all-concurrent-runs), include retries and fallbacks in the reservation.

If the mechanism only detects an overrun, either prevent it at the point of commitment or take the weaker promise and its residual cost to the Owner. Check a permitted success too. A passing example alone cannot prove a universal claim.
