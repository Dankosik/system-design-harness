# Tenancy and data lifecycle

## Choose the isolation boundary

Separate confidentiality, availability, key custody and placement. Determine
which tenants may share compute, storage, keys and recovery infrastructure.
Use actual contracts and load. A residency constraint can allow a regional
pool. A dedicated database can still share compute and an outage domain.

| Model | Choose when | Cost or remaining exposure |
| --- | --- | --- |
| Pool | Tenants may share rows in a common store with enforced tenant scope | One migration path, shared capacity and greater impact from a policy mistake |
| Bridge | Only some tenants or resources require dedicated placement, keys or capacity | Mixed operations and migrations, risk of routing to the wrong partition |
| Silo | Each tenant needs dedicated resources at a specified boundary | Provisioning, upgrades, recovery and spare capacity per tenant |

For Bridge or Silo, name exactly what is dedicated and what remains shared.
Bind the authenticated tenant to an authoritative placement record. Missing,
stale or conflicting placement must stop access, including during migrations
and failover. Never fall back to a default pool. Test misrouting with a
valid identity that lacks rights to the destination.

### Shared data paths

Carry `tenant_id` through tenant-owned rows, relationships and tenant-local
uniqueness constraints. Enforce scope on reads **and** writes. For PostgreSQL,
use DB row-level security (RLS) with trusted `session.tenant_id` context.
Missing or invalid context denies access. Keep the runtime role separate
from ownership, superuser and `BYPASSRLS` privileges. A client that can set
its own trusted context defeats the policy. See [PostgreSQL RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

Pooled connections may lose context or carry it to the next request. Require
context valid only for the authorized unit of work. Verify A → B → missing
context on reused connections with the actual runtime role, including after
rollback. Prove that an unfiltered access cannot read or change foreign rows.

Scope cache and object keys, search filters, signed downloads, exports and
job identities wherever these paths exist. Test a warm cache and colliding
tenant-local IDs. Apply narrower user permissions inside a tenant too.

### Noisy neighbors

Identify the shared bottleneck and the promise to tenant B while A runs its
heaviest permitted operation. Place tenant-aware admission, concurrency or
fair scheduling at that bottleneck. Specify A's throttle or queue response.
Define a check of B's agreed latency or throughput under A's stated load. Consider
dedicated capacity when the shared design cannot meet that bound.

## Residency, keys and secrets

For each sensitive data class, identify the owner, permitted processing and
storage regions, readers, retention and deletion trigger. Follow copies into
replicas, backups, telemetry, subprocessors, support tools and recovery sites.
Make disallowed placement fail closed even during disaster recovery.

- **Secrets** belong in a controlled secret store. Name authorized workloads,
  rotation and revocation behavior. Use references or synthetic test fixtures
  in contracts. Never put live credentials in examples or verification output.
- **BYOK** requires a decision on who supplies, holds, uses and revokes keys.
  Bind key selection to tenant and region. Specify what becomes unavailable
  on revocation or key-service outage. Test that no shared key or plaintext
  fallback restores access and that unrelated tenants retain their access.

## Audit and erasure

Keep PII and secrets out of logs, traces, audit records and immutable event
streams, including headers, URLs, payloads and error text. Allowlist fields
at emission. Check each sink for synthetic sensitive markers on failure paths.

Record security decisions and privileged changes with time, action, outcome,
policy version and opaque correlation references in a tamper-evident trail.
Restrict readers and retention. Keep any necessary actor mapping in a separate,
erasable, access-controlled store. Treat linkable references as sensitive
and exclude them from immutable records if they still identify a person.

For GDPR erasure requests, establish applicable scope, deadlines and retention
exceptions with the accountable owner under [Article 17](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/).
Trace deletion through primary and derived copies, caches, processors and
exports. Bound backup expiry and reapply deletions before restored data can
serve traffic. Verify that replay and restore cannot resurrect erased data.

Crypto-shredding requires a key at the deletion granularity and destruction
of every usable copy, including recoverable key backups. A shared tenant key
cannot selectively erase one user. Account separately for plaintext copies
and indexes. Prove loss of access to the erased subject and continued access
to retained records. Do not infer legal compliance from key deletion alone.
