# Package assembly and validation

Use `docs/handoff.md` for the package inventory and `docs/workflow.md` for the required frames. Paths below start at `projects/<YYYY-MM-DD>-<slug>/vNNN/`. Write each rule once. Refer to it elsewhere by stable ID or path. Exclude transcripts, repo tours, secrets and earlier drafts.

## Freeze the design inputs

| Owner | Freeze condition |
| --- | --- |
| `ledger.md` | Keep Observed Facts with sources, Hard Constraints & Non-Goals by reference, Reversible Assumptions with signposts and hedges, and zero Blocking Unknowns. |
| `01-system-spec.md` | At most 200 lines including headings. Scope, at least three plausible Non-Goals, quantified bounds, `FR-###` and `INV-###` in EARS or Given/When/Then, allowed and forbidden transitions, Failure Model matrix, explicit `MUST NOT` rules and runtime constraints. |
| `02-architecture/` | Canonical `specs/*.json` and sequence `*.mmd`, corresponding editable `.excalidraw` files and clean `frames/*.png` with legends. |
| `03-contracts/` | Machine-readable interfaces, storage constraints and canonical examples. Check 2–3 payloads per key contract covering valid, boundary and error outcomes. A boundary case can double as a valid case. |
| `04-adr/ADR-###.md` | At most 60 lines including frontmatter. Require `id` matching the filename, `applies_to` components or globs, `status`, imperative `MUST` or `MUST NOT` decision, 2–3 lines on rejected alternatives, `Reopen if` and an executable `## Verify` check. Resolve supersession and conflicting active decisions before freeze. |

When contracts own the state table, link the spec directly to its rules. Keep brownfield As-Is evidence and reuse targets accessible inside the package.

## Machine contracts

Each fenced block is a standalone JSON Schema (Draft 7). Parse with duplicate keys rejected, enforce formats, then check references and coverage against the actual files. Reject duplicate record IDs even when their bodies differ. Treat recorded commands as data for the authorized implementation environment.

### `00-manifest.json`

Index components by canonical node ID, contracts by contract ID and active ADRs by ADR ID. Values are package-relative paths with a fragment where needed to select the exact definition. Resolve paths inside this version. `reuse_map` maps stable reuse IDs to target-relative `path#symbol` from the scout, empty when absent. Bounds partition builder authority into unconditional actions, Owner decisions and prohibitions, including protection of the acceptance oracle.

`task_index` is a forward reference at freeze. Resolve it by task `id` in R4 to get `contract_refs`, `adr_refs`, `reuse` and `verify_cmd`. This is the only permitted pending file reference at LOCK. Never copy task rows back into the manifest.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "additionalProperties": false,
  "required": ["status", "locked_at", "archetype", "components", "contracts", "adrs", "reuse_map", "bounds", "task_index"],
  "properties": {
    "status": {"enum": ["DRAFT", "LOCKED"]},
    "locked_at": {"type": ["string", "null"], "format": "date-time"},
    "archetype": {"enum": ["A", "B", "C"]},
    "components": {"$ref": "#/definitions/index"},
    "contracts": {"$ref": "#/definitions/index"},
    "adrs": {"$ref": "#/definitions/index"},
    "reuse_map": {"$ref": "#/definitions/index"},
    "bounds": {
      "type": "object",
      "required": ["Always", "Ask", "Never"],
      "additionalProperties": false,
      "properties": {
        "Always": {"$ref": "#/definitions/rules"},
        "Ask": {"$ref": "#/definitions/rules"},
        "Never": {"$ref": "#/definitions/rules"}
      }
    },
    "task_index": {"const": "06-tasks.json"}
  },
  "if": {"properties": {"status": {"const": "LOCKED"}}},
  "then": {"properties": {"locked_at": {"type": "string"}}},
  "else": {"properties": {"locked_at": {"type": "null"}}},
  "definitions": {
    "rules": {"type": "array", "uniqueItems": true, "items": {"type": "string", "pattern": "\\S"}},
    "index": {
      "type": "object",
      "propertyNames": {"pattern": "\\S"},
      "additionalProperties": {"type": "string", "pattern": "\\S"}
    }
  }
}
```

### `05-verification/acceptance.json`

One predicate per observable check. `trace_to` cites exact requirements, active decisions and constrained `Entity.field` names. Bind the stimulus to a measurable result or universal property, including forbidden effects. Reference canonical fixtures. Keep `passes` false in the frozen oracle and record execution results separately.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "array",
  "minItems": 1,
  "items": {
    "type": "object",
    "additionalProperties": false,
    "required": ["id", "trace_to", "oracle_type", "scenario", "command", "passes"],
    "properties": {
      "id": {"type": "string", "pattern": "^AC-[0-9]{3}$"},
      "trace_to": {"type": "array", "minItems": 1, "uniqueItems": true, "items": {"type": "string", "pattern": "\\S"}},
      "oracle_type": {"enum": ["contract", "pbt", "negative_security", "e2e"]},
      "scenario": {
        "type": "object",
        "additionalProperties": false,
        "required": ["given", "when", "then"],
        "properties": {
          "given": {"type": "string", "pattern": "\\S"},
          "when": {"type": "string", "pattern": "\\S"},
          "then": {"type": "string", "pattern": "\\S"}
        }
      },
      "command": {"type": "string", "pattern": "\\S"},
      "passes": {"const": false}
    }
  }
}
```

### `06-tasks.json` and `tasks.md`

The JSON owns the graph. Put implemented FR, INV and field IDs in `trace_to` and applicable decisions in `adr_refs`. Use manifest keys for contracts and reuse. `consumes` and `produces` name exact artifacts or symbols. `verify_cmd` gives a runnable task check or a reference of the form `AC-001#command` to the identical check in `acceptance_refs`. `review_focus` names the top failure risk.

Use `tasks.md` as a navigation view in dependency order with task IDs, links into the JSON and relevant package pointers. Include local rulings here when needed. Keep goals, dependencies, acceptance text and commands in their authoritative records.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "array",
  "minItems": 1,
  "items": {
    "type": "object",
    "additionalProperties": false,
    "required": ["id", "goal", "slice_type", "depends_on", "consumes", "produces", "reuse", "trace_to", "contract_refs", "adr_refs", "acceptance_refs", "verify_cmd", "review_focus"],
    "properties": {
      "id": {"type": "string", "pattern": "^T-[0-9]{3}$"},
      "goal": {"$ref": "#/definitions/text"},
      "slice_type": {"enum": ["vertical", "migration-expand", "migration-contract"]},
      "depends_on": {"$ref": "#/definitions/refs"},
      "consumes": {"$ref": "#/definitions/refs"},
      "produces": {"allOf": [{"$ref": "#/definitions/refs"}], "type": "array", "minItems": 1},
      "reuse": {"$ref": "#/definitions/refs"},
      "trace_to": {"$ref": "#/definitions/refs"},
      "contract_refs": {"$ref": "#/definitions/refs"},
      "adr_refs": {"$ref": "#/definitions/refs"},
      "acceptance_refs": {"allOf": [{"$ref": "#/definitions/refs"}], "type": "array", "minItems": 1},
      "verify_cmd": {"$ref": "#/definitions/text"},
      "review_focus": {"$ref": "#/definitions/text"}
    }
  },
  "definitions": {
    "text": {"type": "string", "pattern": "\\S"},
    "refs": {"type": "array", "uniqueItems": true, "items": {"$ref": "#/definitions/text"}}
  }
}
```
