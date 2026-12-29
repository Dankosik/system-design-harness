# HTTP and RPC

Specify how callers select a wire version and what happens if they omit it or request an unsupported version. A document revision alone cannot select a response shape.

## Operations

- **HTTP** — In [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1.html), give each method and path a stable `operationId`. Bind parameters to their locations and serialization, bodies to media types and outcomes to status codes, headers and response schemas. Distinguish a receipt from a completed result.
- **RPC** — In Protobuf, bind the versioned package, service and method to request and response messages, streaming direction where applicable, and typed failure details keyed by RPC status. Preserve field presence where absence differs from zero. Keep tag numbers stable and [reserve removed numbers and names](https://protobuf.dev/programming-guides/proto3/#deleting). Check ProtoJSON separately when exposed.
- **Identity** — Bind each protected operation to the agreed security scheme, role and scope. Derive actor and tenant solely from a verified session, authenticated headers or authenticated RPC metadata. Path, query and body IDs may select resources but never confer authority.
- **Strict input** — Separate writable fields from server output. Encode required presence, nullability, exact types, ranges, lengths and unknown-field handling at the external boundary. For closed JSON input reject extra properties, including after schema composition. Reject lossy coercion. Bind checks the wire type cannot express to the operation’s validation rules.

## Pagination

For paginated operations, specify the default and maximum page size, deterministic order with a unique tie-breaker, the end signal and the visibility of concurrent changes.

| Caller need | Wire contract |
| --- | --- |
| Continue a changing ordered feed | Opaque cursor bound to the sort position, filters and authorized scope. Define invalid or expired cursor outcomes. Claim snapshot consistency only with an agreed snapshot. |
| Jump to a numbered page in a stable result, or tolerate shifts | Offset with explicit origin, bounds and out-of-range behavior. State whether inserts or deletes may skip or repeat rows. |

## Replay and failures

For keyed writes, declare `Idempotency-Key` as an HTTP header or bind the agreed RPC equivalent. Specify presence and format. The same intent retains its key on retry. Map the compared request fields and key state to the agreed responses for matching replay, conflicting reuse, an in-flight request and reuse after expiry. Identify exactly which status, headers and payload are replayed. Preserve a distinct unknown outcome where the caller cannot infer commit.

Model HTTP failures as [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457.html) under `application/problem+json`. Key variants by stable `type` URI, define `title`, `status`, `detail`, `instance` and typed extensions as applicable, and mark required members in the API schema. A supplied `status` must equal the HTTP status. Keep machine decisions independent of human wording.

## Check the binding

When acceptance depends on a response field, include it in the canonical example for that exact status and validate the example. For a later effect, identify the separate read, artifact or store observation that establishes it. Keep private state out of the public interface.

Validate OpenAPI with a 3.1-aware validator, resolve references and check examples against the selected parameter, body or response schema including status and media type. Compile Protobuf with imports and decode fixtures using the exact message descriptor and encoding. Exercise a boundary violation and verify the specified rejection. Distinguish schema checks from replay or authorization behavior that still needs implementation tests.
