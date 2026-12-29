# Local harness tools

Run `npm ci` at the harness root. Set `version` to an existing package, such as `version=projects/2026-01-15-orders/v001`. Quote the path in commands. State lives under the ignored `projects/.harness/` directory, keyed by the absolute version path. Keep this directory private. It contains working copies, board data and check evidence. Moving a project changes its local workspace.

## Review a version

1. Run `make check-package PROJECT="$version" STAGE=inputs` after assembling the design. Address structural errors, examine the manual items and verify the [contracts](#contract-checks). Recheck after changes.
2. Run `make snapshot PROJECT="$version"`. Save the returned `revision` as `inputs` and compare it with the check report. Give the independent reviewer the returned `dir`. Input snapshots omit both task files.
3. For corrections, repeat the input check and snapshot. Use `make diff PROJECT="$version" FROM="$previous" TO="$inputs"` for a file diff, even under ignored paths. Both IDs are full revision hashes. Diff exits successfully for identical or changed inputs. Supply both render files for image comparisons.
4. Once stable, run `make builder-brief PROJECT="$version" REV="$inputs"`. Use its output as the assignment in a separate fresh context. It checks the input revision and prints a neutral brief. The host agent launches the role. Without context isolation keep the package in DRAFT.
5. Save the independently checked task pair. Run `make check-package PROJECT="$version" REV="$inputs"` and examine the task traces against actual scenarios. Run `make snapshot PROJECT="$version" STAGE=candidate REV="$inputs"` and save its revision as `candidate`. Compare it with the complete check report before presenting the version.

Check the full file set with `make verify-snapshot PROJECT="$version" REV="$candidate"` immediately before LOCK. Only after explicit Owner approval, change the manifest's `status` and `locked_at` together. Run `make verify-lock PROJECT="$version" REV="$candidate"` to validate the result and rule out other changes. These commands do not grant approval or edit the package. Drift requires revalidation and fresh approval.

Snapshot IDs cover the stage, relative names and SHA-256 contents. The tools recheck saved bytes before reuse. This detects drift in a local workspace. It does not authenticate who reviewed a revision. Keep reviewer evidence separately with its revision and original failure traces. Source files must be ordinary files within the [package inventory](handoff.md#design-inputs). Keep scratch files and reports elsewhere.

## Package checks

`check-package` defaults to the complete candidate. The JSON report names the revision, errors, task traces and remaining manual checks. Structural errors or missing required files cause a nonzero exit. A successful command leaves semantic review, visual inspection, approval and runtime acceptance with their respective owners. It never runs task commands or SQL.

- Start declaration lines in the spec with `FR-001` or `INV-001`. Start ledger entries with their stable IDs. Headings, list items and inline emphasis are fine. Link each `C-` entry to its FR, INV or ADR. Keep excluded goals under `NG-`. Check the status of open questions manually.
- Start each task entry in `tasks.md` with its ID, optionally after a checkbox. List every task once in dependency order. A consumed output must come from an ancestor. Use manifest keys for contracts, reuse and ADRs. Name the same constrained field on the task and its predicate, including composites such as `Order.(tenant_id,number)`.
- Each declared obligation needs a predicate and a task citing that predicate for that obligation. The report's `inspect` entries identify local links to examine, including prerequisites covered elsewhere. Check whether a plausible wrong implementation would pass. A matching ID cannot answer that question.
- Link every frame PNG from the spec. Use the same stem for the source, editable scene and PNG. For explicit OpenAPI bindings, set `operationId` on JSON edges. Check free-form labels, arrow direction, strict layout and actual renders separately.

## Contract checks

The checker validates OpenAPI 3.1 documents with local references and checks bound examples by operation, direction, status, media type and schema. Keep references within one document. For a JSON or YAML example in `03-contracts/examples/`, use the following shape. Replace the contract, version and binding with those of the actual operation. For requests use `request` and omit status. The media type can be inferred when there is exactly one.

```json
{
  "_meta": {
    "contract": "../openapi.yaml",
    "version": "1.0.0",
    "operationId": "createOrder",
    "direction": "response",
    "status": 201,
    "mediaType": "application/json",
    "schema": "Order"
  },
  "payload": { "id": "order-1" }
}
```

Standalone JSON Schemas with a declared Draft 7 or 2020-12 dialect are compiled. Install `protoc` for Protobuf and resolve imports from `03-contracts/`. Compilation leaves message fixtures and application behavior open. Verify other dialects with their own tools and retain evidence.

For `03-contracts/state-transitions.json`, use an array of [transition rows](../.agents/skills/contract-first-design/references/state-machines-and-data-contracts.md#transitions) or an object with `transitions` and optional `entities` and `cases`. In executable cases, rows match by entity, prior state and command. Each optional guard is a JSON Schema 2020-12 over the case input. Exactly one row must match. The checker compares its ID, verdict, result, surviving state and revision delta. Supply cases on both sides of the boundary. Prose guards require separate evidence.

```json
{
  "transitions": [
    {"id":"R1","entity":"Order","from":"paid","command":"retry","guard":{"const":true},"target":"paid","verdict":"allowed","result":"replay","after":"paid","revision_delta":0},
    {"id":"R2","entity":"Order","from":"paid","command":"retry","guard":{"const":false},"target":"paid","verdict":"forbidden","result":"conflict","after":"paid","revision_delta":0}
  ],
  "cases": [
    {"entity":"Order","from":"paid","command":"retry","input":true,"id":"R1","verdict":"allowed","result":"replay","after":"paid","revision_delta":0},
    {"entity":"Order","from":"paid","command":"retry","input":false,"id":"R2","verdict":"forbidden","result":"conflict","after":"paid","revision_delta":0}
  ]
}
```

## PostgreSQL fixtures

Review the SQL and use a local Docker engine with a trusted, already installed official PostgreSQL image matching the target. For example, run `make check-sql PROJECT="$version" PG_IMAGE=postgres:18.7-bookworm`. The command starts a disposable container as the postgres user, with no network, published ports or host mounts. It does not pull an image. The container and its temporary storage are removed on completion.

List prerequisites and all contract DDL in execution order in `05-verification/postgres.json`. Given a table `ledger(kind text, delta integer)` and a writer with insert and select rights, a plan could be

```json
{
  "files": ["03-contracts/schema.sql"],
  "cases": [
    {"id":"confirm","role":"writer","before":"INSERT INTO ledger VALUES ('hold',-2)","sql":"INSERT INTO ledger VALUES ('confirm',0)","expect":"(SELECT sum(delta) FROM ledger) = -2"},
    {"id":"invalid","role":"writer","sql":"INSERT INTO ledger VALUES ('hold',0)","sqlstate":"23514","expect":"NOT EXISTS (SELECT FROM ledger)"}
  ]
}
```

Use plain SQL without transaction control or psql commands. Each case runs as the specified role in a transaction rolled back at the end. `before` prepares data. A successful action needs a boolean `expect` expression. For an expected error, supply the SQLSTATE and optionally check the surviving state. The checker records the image, server version, case IDs and input revision. Recheck the package to see matching evidence. Missing or stale evidence leaves the applicable design check open.

## Project board

- `make board PROJECT="$version"` starts or resumes an isolated loopback canvas on an available port. Use the returned URL for this version. Set `OPEN=0` for headless use.
- `make board-show PROJECT="$version" FRAME=F2a` shows one checked scene. `make board-overview PROJECT="$version"` arranges every scene together. Use a visible `[F2a]` title matching the file stem. The overview keeps the individual files unchanged.
- `make board-status PROJECT="$version"` checks the saved process, connected clients and scene identity. After publication inspect the actual browser rendering. If no tab was connected, open the URL and zoom to fit. A server readback cannot establish the Owner's viewport.
- `make board-stop PROJECT="$version"` stops only that project session. Local canvas state survives restarts. A changed canvas blocks replacement. Preserve edits and resolve them with the Owner. Use a separate project version for a different design.

Do not edit concurrently with a board import. The server has no conditional replace operation. The tool checks the current scene before import and verifies the returned elements afterwards. Keep independent copies of valuable edits.

## Tests

Run `make test` for offline checks. Run `OPEN=0 TEST_BOARD=1 TEST_PG_IMAGE=postgres:18.7-bookworm make test` to include a disposable board and PostgreSQL. These exercise the tools. For model behavior use the [paired pilots](../evals/pilots.md).
