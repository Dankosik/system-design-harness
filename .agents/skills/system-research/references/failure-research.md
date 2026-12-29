# Failure research

Search for the observable symptom alongside the relevant component, operation and version. Look for incident reports, limitations, issue discussions, fixes and regression tests. Follow a reported symptom to the maintainer's explanation or reproducer when available.

Reconstruct the shortest sequence that produced the outcome. Which effect had already committed? What was observed, retried or lost? What eventually repaired the state? Separate the contributing conditions from the remediation.

Check whether the same sequence is reachable under the proposed version, configuration, workload and recovery rules. A fixed issue can supply a regression case. A different failure model can rule it out. If applicability is uncertain, state the condition to check.

For a transferable failure, propose an observable [acceptance case](../../../../docs/handoff.md#acceptance-predicates) with the triggering disturbance, forbidden outcome and a passing control. In a review, cite the affected promise and show the local trace before calling it a defect.
