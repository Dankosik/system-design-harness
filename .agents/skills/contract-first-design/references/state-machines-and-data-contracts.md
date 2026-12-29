# Stored facts and state changes

## Field constraints

Map each table or collection to its writer’s component ID. Use the target SQL dialect for relational DDL or a declared JSON Schema dialect for documents. Keep the canonical `Entity.field` address stable across physical names and contract references.

- **SQL** — Encode types and precision, nullability, defaults, primary and foreign keys, scoped uniqueness and named checks. Specify how nulls participate in uniqueness. A positive-value check alone can admit null.
- **JSON Schema** — Separate property presence from allowed null values. Enforce types, bounds, discriminators and cross-field conditions. Array item uniqueness cannot enforce a unique business key across documents.
- **Enforcement** — For a constraint outside the format’s reach, bind the affected fields to the enforcing writer or store object and the observable rejection. Flag missing enforcement instead of claiming the schema covers it.

## Transitions

Encode the transition table as schema-validated records or constrained SQL rows with stable IDs. Give the architect the allowed and forbidden row references for `01-system-spec.md` so each invariant points to its exact cases without transcribing predicates.

| Row fields | Required meaning |
| --- | --- |
| Entity, source, command or event, guard | Select one case using the prior state and input. Include creation and terminal states where applicable. |
| Requested target, verdict | Record **allowed** and **forbidden** cases explicitly. Include reversals and repeated commands. A missing row cannot stand in for a prohibition. |
| Resulting state, effect or error ID | Distinguish rejection, accepted no-op and actual change. Record what survives rejection. |
| Monotonicity | Express the old-to-new relation on the relevant field, when equality is legal and which regressions fail. Use the approved state order. Never infer order from enum ordinals. |

Use disjoint guards or explicit grouped rows for large forbidden sets. Check coverage against the declared states and operations. Reject overlaps, uncovered cases and paths that violate terminal or monotonicity rules. A row-level check of legal status values cannot enforce a transition.

For example, these two outcomes preserve the same state and revision. A check of the final row alone would miss a swapped verdict.

```json
[
  {"id":"H7","entity":"Hold","from":"confirmed","command":"confirm","target":"confirmed","verdict":"allowed","result":"replay","after":"confirmed","revision_delta":0},
  {"id":"H8","entity":"Hold","from":"confirmed","command":"cancel","target":"cancelled","verdict":"forbidden","result":"conflict","after":"confirmed","revision_delta":0}
]
```

## Verify the surviving state

For PostgreSQL use the [disposable fixture runner](../../../../docs/tools.md#postgresql-fixtures) on an authorized local Docker engine. Review all SQL first. For [transition fixtures](../../../../docs/tools.md#contract-checks), encode discriminating examples separately from the rows they exercise.

Apply the delivered DDL and row fixtures in an isolated disposable instance of the target engine with the required prerequisites. Exercise a valid write from the agreed flow under its intended role and the nearest invalid case. Check which rule rejected it. For documents, compile the schema and validate each fixture, including relevant null, duplicate and range boundaries.

Evaluate before/input/after fixtures for an allowed step and its nearest forbidden counterpart. Check the verdict, surviving state and monotone field, including what happens when two guards could match. For a migration, include dirty historical rows and verify their agreed conversion or rejection.

If the engine, prerequisites or a way to evaluate a guard is missing, identify the unverified behavior. Parsing SQL or matching words in a guard proves no write outcome. Fixture results cover only the tested contract cases. Application writers still need implementation tests.
