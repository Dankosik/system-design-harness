# Capacity, skew and cost

## One machine first

Name the choice and the limit that would reverse it. If no plausible result
changes the choice, skip the arithmetic. Keep the decisive calculation inline
beside the decision, with input sources, units and the first limit reached.

Start with one real host, store or provisioned unit. Compare measured or supplied
peak demand with sustainable capacity at the required latency. Distinguish burst
duration from sustained load. For the ~10× sensitivity check, say what grows
and what stays fixed. The horizon alone creates no provisioning requirement.

Use only the dimensions that could bind. Sum competing workloads on the same unit.

| Resource | Demand on that unit | Compare against |
| --- | --- | --- |
| RAM | Shared working set + in-flight operations × private bytes per operation + runtime overhead | Memory available after other residents |
| CPU | Operations/s × CPU-ms per operation ÷ 1,000 | Available cores at the target latency |
| IOPS | Operations/s × physical I/Os per operation, including index and log work | Sustained IOPS at that size and mix, also check bytes/s |
| Network | Operations/s × wire bytes per operation × 8, per direction, including fan-out and replication | Usable bit/s per link |
| Storage | Average bytes ingested/s × retention seconds, adjusted for compression, indexes, local copies and peak scratch space | Usable bytes per volume |

For missing inputs, solve for the break-even value when possible.
A fit on paper leaves latency and availability unproven.

## Skew and noisy neighbors

Place the hottest tenant, key or burst on its actual worker, partition or pool.
Add coincident neighbor demand and compare with the local limit. Repeat with
surviving resources if the design promises service during a failure. Where
distribution is unknown, give the concentration that would exhaust the unit.

Example — four workers sustain 100 jobs/s each. One tenant accounts for 40% of
240 jobs/s and is pinned to one worker. Its 96 jobs/s plus 12 jobs/s from other
tenants overload that worker at 60% fleet utilization. Revisit placement or
isolation before buying more identical workers.

## Cost envelope

Identify the dominant fixed and usage charges. When cost could change a choice,
compare options over the same period and service promise.

- Multiply provisioned unit-hours, stored GB-months, billed request blocks
  and chargeable transfer GB by their respective rates. Include standby capacity,
  cross-zone copies, telemetry retention or migration overlap where material.
  Separate one-time spend from recurring costs. Check bundled allowances and tiers.
- Use actual bills or dated regional prices with currency and assumptions. With
  missing prices, report quantities and any derivable break-even rate. Project billed volume
  from the traffic profile, keeping peak demand for sizing.
- Divide attributable spend by useful completed units in the same period.
  Include paid failed attempts in spend. Report material exclusions and the
  threshold at which the recommendation changes.
