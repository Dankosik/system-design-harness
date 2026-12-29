# Journey SLOs and actionable observability

## Measure the promise

Start with the F1 actor and the outcome they can verify. Express a ratio SLI as
`good eligible events / all eligible events`. Specify the event identity, start
and end observations, time bound, exclusions and measurement source. Count each
logical operation once when retries would inflate the denominator.

Classify refusals, timeouts and degraded results against the contract. Check
whether a service log misses requests lost upstream. Distinguish an empty cohort
from missing telemetry. Neither establishes success.

For asynchronous work, use the agreed cohort or propose counting obligations
whose deadline falls in the window.
Join the acceptance record to the user-visible result. Keep overdue, missing
and quarantined items in the denominator. A fast receipt measures acceptance
only. Break out a cohort if aggregation hides a separately promised guarantee.

## Set a target and an action

Pair the SLI with a target and evaluation window. Record who approved them
or chose them under delegation. Label draft targets and justify them by the
user consequence. Preserve the original form of percentile or hard
requirements. A budget cannot excuse an invariant violation.

For a ratio target `T` over `N` eligible events, the error budget is
`(1 − T) × N` bad events. State the agreed action on exhaustion or flag the
policy decision. Keep event budgets in events unless the objective measures time.

Example — if 99.9% of exports must be downloadable within five minutes over
a rolling 28 days, 10,000 exports due allow 10 misses. Eleven overdue exports
breach the objective even if every submission returned HTTP 202 immediately.

## Alert only when someone can act

For a preventive alert, work backward from the promised result. Include the
worst allowed detection interval, notification delay, response and remaining
work. Trace an accepted operation that leaves the queue immediately and then
stalls. If the signal can only confirm a miss, identify it as diagnostic.

Give each alert a condition and window, affected journey, responder, first safe
action and recovery signal. Page for urgent, actionable harm. Ticket slower risks.

- **Budget burn** for `T < 1` is the observed bad fraction divided by `1 − T`.
  Choose a threshold from the budget share at risk and response time. Check
  sustained burn over a longer window and confirm it is still high in a shorter
  one. For sparse traffic, inspect actual missed obligations or use an independent
  probe where one failure would otherwise dominate the rate.
- **Backlog** threatens the earliest deadline when the remaining time approaches
  detection plus intervention and processing time.
  Check progress by affected partition. Depth alone cannot show lateness.
- **Poison pills** can disappear from queue age metrics. Correlate repeated
  failures of the same item, stalled progress and dead-letter arrivals with
  unfinished obligations. Route to the owner of the approved recovery procedure.
  An empty queue after quarantine does not demonstrate recovery.
- **Diagnostics** should narrow the next action. Use RED (rate, errors, duration)
  at the implicated service and USE (utilization, saturation, errors) on the
  constrained resource.

For example, if restoration takes two minutes after notification and delivery
is due by minute five, the operator needs the page by minute three. With up to
30 seconds for detection and notification, the signal must become observable
by 2:30. Check the affected exports become downloadable and new work again
meets its deadline.
