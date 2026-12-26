# Trust boundaries and AuthZ

## Crossings on F1 and F2

Use Shostack's DFD 3.0 elements on the existing frames. Draw a labeled dashed
boundary wherever control, privilege or trust in the data changes, including
inside a private network. A tenant change can be logical even within one app.

- **F1** connects external actors and systems to one process (`SYS`). Mark the
  external protocol, data or requested action and required proof of identity.
- **F2** expands the process into apps and stores. Label each directed flow
  with intent, protocol and sync/async mode. Mark the enforcing component and
  mechanism at the crossing. Map it back to the F1 flow it serves. Include
  return data, callbacks and worker deliveries when they cross a boundary.

For each crossing, work through all six STRIDE questions. Keep the diagram
legible by recording findings under the edge ID in the spec or contract.
Reuse findings by ID for the same flow at different levels.

| STRIDE-lite | What could the less trusted side do? | Decision to pin down |
| --- | --- | --- |
| Spoofing | Claim another principal or sender | Verifier and accepted credential |
| Tampering | Change a target, amount or event in transit | Integrity protection and server-owned fields |
| Repudiation | Dispute an approval or deletion | Attributable audit evidence |
| Information disclosure | Infer another tenant's record from an error, count or cache hit | Visibility filter and error contract |
| Denial of service | Turn a cheap request into unbounded work | Admission point, budget and overload response |
| Elevation of privilege | Use a worker's broader rights for a forbidden action | Delegated scope and object-level check |

For each reachable threat, name the input, forbidden outcome, enforcement
point and observable check. If a crossing has no reachable threat, state
the constraint that rules it out. Never infer trust from a zone label.

## Endpoint and command matrix

Key the matrix by contract operation ID. Give public access an explicit row.
An unmatched operation, unverifiable identity or unavailable policy grants
no access. Specify the dependency error separately from credential rejection.

| Operation | Verified principal | Required role and scope | Resource constraint | Enforcer before effect | Denial |
| --- | --- | --- | --- | --- | --- |
| getReport | Verified subject | Member with reports:read | Report belongs to active tenant | Reports API scopes lookup before cache or store read | 401 unauthenticated, 403 insufficient scope, 404 foreign |
| publishReport | Verified subject | Editor with reports:publish | Same tenant and assigned project | Reports API checks at write | 401 unauthenticated, 403 insufficient rights, 404 foreign |

- **Authenticate** at a named server boundary. For tokens, bind verification
  to the intended issuer, audience, key, validity period and token use.
  Strip caller-provided identity headers before forwarding verified context.
- **Authorize** the action, object and writable fields using the verified
  principal and authoritative membership. Never trust client `tenant_id`,
  `user_id`, `role` or `app_id` in paths, query strings, headers or bodies.
  Treat a requested tenant as a selector subject to membership checks.
  Derive ownership on create and constrain both old and new scope on update.
- **Carry scope** through list, bulk, export and async paths. Bind jobs to an
  authenticated producer and allowed tenant/action. Decide whether authority
  must still hold at execution. A worker credential alone cannot confer the
  initiating user's rights. Protect direct store access if clients can bypass
  the API. See [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).

## Inbound webhooks

Bind the endpoint, provider account, tenant and verification key through
trusted configuration. Verify the provider's HMAC over its exact signed
bytes, including the raw body and signed timestamp, before dispatch. Require
a bounded replay window in both time directions based on the provider
contract and clock skew. An unsigned timestamp cannot establish freshness.
If the provider uses a different signature scheme or lacks signed time,
record the actual proof and resolve replay protection before trusting it.

Bind the authenticated event to the configured account and allowed actions.
Reject invalid, stale or misbound input before business work or enqueue.
Within the window, prevent concurrent repeats using a durable, atomically
claimed provider/account/event identity. Cover legitimate retries through
the provider's redelivery horizon and specify the duplicate acknowledgement.
See [Stripe's signed delivery example](https://docs.stripe.com/webhooks#preventing-replay-attacks).

## Outbound user-supplied URLs

Place SSRF enforcement at the component opening the connection, including
deferred fetches. Prefer registered destinations where the contract permits.
Define allowed schemes, ports and destinations. Validate every resolved IPv4
and IPv6 address and bind the connection to an approved address. Deny internal,
loopback, link-local, metadata and other non-public targets for public fetches.
Disable redirects or reapply the full policy at every hop and reconnect.
Constrain network egress independently, strip ambient credentials and bound
response size and duration. Verify rejection with a controlled forbidden sink
that observes zero connections. See [OWASP SSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
