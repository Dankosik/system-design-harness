# Negative security oracles

## Turn a denial into a predicate

Use the [shared acceptance schema](../../../../schemas/acceptance.schema.json) and the project’s runner where present. Give each case
a unique `id`. Link `trace_to` to actual requirement, invariant or decision IDs.
Set `oracle_type` to `negative_security` and leave `passes` false. Preserve
unrelated predicates.

Start with a successful control on the same operation and an existing target.
Vary the authority or input under test. Bind fixtures, request, expected
response and observable effects to the public contract. Missing setup or a
failed control invalidates the test. An always-denying service must fail.

| Mandatory case where applicable | Change from control | Required observation |
| --- | --- | --- |
| Unauthenticated | Omit credentials on a protected operation | 401 |
| Cross-tenant IDOR | Use A's valid credential with B's known object, same role and scope | Contract chooses exactly 403 or 404. For concealment, match the absent-object response |
| Privilege escalation | Use a lower role in the same tenant on an admin action, also try a client role override | 403 and unchanged privileges |
| Forged token | Change a signed claim without a valid signature | 401 even if the claim grants the required scope |
| Forged webhook | Change signed body bytes while keeping valid syntax and fresh timestamp | Exact provider-facing rejection, no dispatch |
| Replay | Send a correctly signed stale delivery, then separately repeat a valid delivery within the window | Stale delivery rejected, duplicate follows the acknowledgement contract, only one effect for the valid pair |

Cover each distinct denial rule in the matrix, including forged tenant/user
selectors and dependency failure. For non-HTTP flows assert the protocol's
denial and absence of effects. Mark genuinely absent surfaces with a reason.
Check responses for forbidden data and compare state, messages and outbound
calls through the contract's completion boundary. Account for permitted
security audit events separately. A status code alone cannot prove isolation.

## Worked example with an executable comparator

Seed private reports `a7` in A and `b7` in B. Assign both editors to their
own report's project with publish scope. B's reader lacks that scope. Reset
between cases. Fixture
`bad-token` changes the subject of a signed editor token without re-signing.
Fixture `bad-signature` signs the hook for report `b6` then delivers it for
`b7` with the original signature and fresh timestamp.

```json
[
  {
    "id": "AC-001", "trace_to": ["INV-001"], "oracle_type": "negative_security", "passes": false,
    "scenario": {
      "given": "Seeded reports and credentials from the publish fixture",
      "when": {"method":"POST","path":"/reports/b7/publish","credential":null},
      "then": {"status":401,"body":"","effects":[]}
    },
    "command": "jq -e -s -f publish.jq acceptance.json observed.json"
  },
  {
    "id": "AC-002", "trace_to": ["INV-002"], "oracle_type": "negative_security", "passes": false,
    "scenario": {
      "given": "Seeded reports and credentials from the publish fixture",
      "when": {"method":"POST","path":"/reports/b7/publish","credential":"editor-A"},
      "then": {"status":404,"body":"","effects":[]}
    },
    "command": "jq -e -s -f publish.jq acceptance.json observed.json"
  },
  {
    "id": "AC-003", "trace_to": ["INV-003"], "oracle_type": "negative_security", "passes": false,
    "scenario": {
      "given": "Seeded reports and credentials from the publish fixture",
      "when": {"method":"POST","path":"/reports/b7/publish","credential":"reader-B"},
      "then": {"status":403,"body":"","effects":[]}
    },
    "command": "jq -e -s -f publish.jq acceptance.json observed.json"
  },
  {
    "id": "AC-004", "trace_to": ["INV-001"], "oracle_type": "negative_security", "passes": false,
    "scenario": {
      "given": "Seeded reports and credentials from the publish fixture",
      "when": {"method":"POST","path":"/reports/b7/publish","credential":"bad-token"},
      "then": {"status":401,"body":"","effects":[]}
    },
    "command": "jq -e -s -f publish.jq acceptance.json observed.json"
  },
  {
    "id": "AC-005", "trace_to": ["INV-004"], "oracle_type": "negative_security", "passes": false,
    "scenario": {
      "given": "Seeded reports and credentials from the publish fixture",
      "when": {"method":"POST","path":"/hooks/publish","credential":"bad-signature","body":{"report":"b7"}},
      "then": {"status":400,"body":"","effects":[]}
    },
    "command": "jq -e -s -f publish.jq acceptance.json observed.json"
  }
]
```

The example driver must capture `observed.json` keyed by case ID. Include
controls `editor-A` and `editor-B` publishing their own reports, `valid-hook`
with a valid signature for `b7`, and `absent` for A's editor requesting a
nonexistent report. Capture actual HTTP status, raw body and business effects
(here one queued publish per success). Never default an unobserved effect
channel to empty. Save this comparator as `publish.jq` in the verification
directory. Run the recorded command on the example cases there.

```jq
  def published($id): {status: 202, body: "", effects: [("publish:" + $id)]};
  .[1] as $seen
  | [.[0][] | select(.oracle_type == "negative_security")] as $cases
  | length == 2 and ($cases | map(.id) | sort) == ["AC-001","AC-002","AC-003","AC-004","AC-005"]
    and $seen["editor-A"] == published("a7")
    and $seen["editor-B"] == published("b7")
    and $seen["valid-hook"] == published("b7")
    and $seen.absent == $seen["AC-002"]
    and all($cases[]; (.scenario.then | type == "object")
                       and $seen[.id] == .scenario.then)
```

This assertion checks captures only. If no driver exists, specify the fixture
and observation bindings for the builder and report runtime checks as unexecuted.
