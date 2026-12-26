# Events and evolution

## Events

For an [AsyncAPI](https://www.asyncapi.com/docs/reference/specification/v3.0.0) boundary, bind the channel address, producer, consumers, operation direction, message and content type from the described application's perspective. Match the payload dialect to the declared schema format. For a standalone JSON Schema envelope, declare the dialect and stable schema ID. Reference one payload definition across bindings.

| Envelope contract | Distinction to preserve |
| --- | --- |
| Event type and `schema_version` | Select exactly one payload schema. Specify the outcome for an unsupported pair. Schema version and entity revision advance independently. |
| `event_id` | Identify one occurrence in its declared uniqueness scope. Redelivery preserves the ID. |
| `correlation_id` | Tie related events to one flow. Two distinct events may share it. |
| Partition key | Bind the exact source field, serialization and ordering scope. If ordering depends on a sequence, constrain its scope and progression. A timestamp alone gives no delivery guarantee. |

Constrain required headers and payload fields where they actually travel. Point correlation and broker key bindings at those fields. Encode the agreed duplicate, gap and out-of-order outcomes by reference to their decision IDs.

When a dead-letter queue (DLQ) is agreed, give it a separate failure schema. Preserve source channel, original version and IDs when recoverable, failure code and an approved payload reference or safe representation. A decoding failure must be representable even when the original body has no readable IDs. Validate that case against the DLQ schema.

Where present, validate AsyncAPI and resolve channel, operation and message references. Compile payload schemas under their declared dialect. Check headers, key derivation and payload against the selected variant. Probe a body that violates the declared version’s constraints.

## Evolution across any published boundary

Compare against the actual supported versions, including retained events, stored rows and rollback readers. For each overlapping pair, check both directions with representative fixtures and the relevant reader or validator.

| Direction | Probe |
| --- | --- |
| Backward | New reader consumes old output. Exercise omitted fields, historical values and defaults. |
| Forward | Old reader consumes new output. Exercise added fields, new enum values and changed bounds. |

Check that accepted values retain their meaning, including units, identity and ordering. An optional addition can still break a closed reader. Keep strict producer validation distinct from the reader’s agreed handling of extensions.

For a break, identify the incompatible pair. Link to the approved version boundary or **Expand → Migrate → Contract** plan. Show which shapes coexist, what transforms old data and when the last reader or replay dependency releases the old shape. Keep the failure open until the plan excludes that pair or a tested conversion covers it. Schema validation alone cannot prove runtime compatibility.
