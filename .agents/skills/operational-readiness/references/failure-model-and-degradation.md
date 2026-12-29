# Failure model and degradation

Account for every external dependency and the components whose loss changes a journey.
Use F2 IDs and name the operation. Split rows when the policy or impact changes,
especially across the F4 commit line.

## Failure Model table

| Dependency | Soft/Hard Failure | Timeout / Retry / Backoff+Jitter | Service Impact | Caller Impact | Fail-Closed vs Degrade |
| --- | --- | --- | --- | --- | --- |
| EXT-01 · optional preview | Soft · stalls | 80 ms total, 1 attempt, no backoff or jitter | Stop waiting, retain the file listing | Listing marks preview unavailable, download still works | Degrade · omit preview |
| EXT-01 · optional preview | Hard · connection refused | 80 ms total, app makes up to 2 attempts of 30 ms, uniform 0–10 ms backoff on connection refusal only | Release slot after final attempt | Download works, preview marked unavailable | Degrade · omit failed preview |
| EXT-02 · submit transfer | Hard · provider down after dispatch, no reply | 2 s total, 1 attempt, no backoff or jitter | CommitUnknown, keep intent pending | Show pending, check status by original ID | Fail closed on resubmission until resolved |

These rows illustrate assumed contracts. Derive actual values from the caller deadline,
dependency latency, client settings and agreed policy.

- **Soft** means impaired service such as slow, partial or stale responses. **Hard**
  means unavailable. Check both for each dependency. A fast refusal and a stall
  can have identical replies but very different effects on shared pools.
- **Budget** the entire wait, including connection setup. Record who retries,
  retryable and terminal failures, total attempts including the first, backoff
  and jitter bounds. Count hidden SDK and proxy attempts.
  Check that the worst permitted wait leaves
  time to answer. Separate background expiry from the synchronous deadline.
- **Impact** names the affected state, work still owed and spillover to other paths.
  Give the caller's visible result and next safe action. Preserve `CommitUnknown`
  when the effect is uncertain even if the dependency is now unreachable.
- **Degrade** only within an agreed promise. Bound stale or reduced service, show
  how callers recognize it and when it ends. Otherwise fail closed on the unsafe
  action. State the concrete `MUST NOT` against silent loss or fabricated success.

## From a support request to recovery

For a high-cost failure, start with what the customer or on-call responder actually has. Follow that identifier through the authoritative records. Can an authorized responder distinguish a delayed result, a lost notification and an effect that never occurred? Identify missing evidence without assuming extra access to user data.

Name the first safe intervention, the action that must wait for reconciliation, who may perform it and what confirms the customer can proceed. Check a repeated intervention after a lost reply. If two histories look identical but need different remedies, keep the decision open and say what observation would separate them.

## Blast radius and static stability

Model loss of the largest failure domain the design claims to tolerate. Trace affected
tenants, journeys and traffic share through shared stores, quotas and routing.
Name who remains served and what limits the damage. If a shared dependency defeats
isolation, report the wider impact. For shuffle sharding, check overlapping worker
sets and spare capacity before claiming unaffected neighbors.

Assume control-plane changes are unavailable. Can existing routes and provisioned
capacity sustain the required load through the outage? Distinguish serving existing
traffic from onboarding, scaling and reconfiguration. Check the first expiry of
cached config, leases or credentials. If survival needs a new instance or a routing
edit, record that dependency and the gap in static stability.

Use **F5** only when placement changes the outcome. Map F2 IDs
to zones, regions or cells with replication mode, failover target, single points
of failure and the boundary of impact. Keep the incident sequence in F4.
