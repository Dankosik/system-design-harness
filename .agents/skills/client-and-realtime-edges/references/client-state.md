# Client state

## API shape

Compare the calls needed for one usable screen on the supported devices. Count
dependent round trips, payload waste and partial failures on the actual network.

- **Direct API.** Keep a shared endpoint when clients need the same view. A single missing projection can belong in the existing service.
- **Backend for frontend (BFF).** Use an experience-specific boundary when clients genuinely diverge in aggregation, release ownership or credential custody. Name its owner, the calls it replaces and which missing dependency makes the screen unusable. Charge for the extra hop, duplicated composition and deployment. Keep domain decisions with their existing authority.

## Moving lists

What happens if someone inserts a row before page two or changes a sort key?

- **Offset** supports page jumps on stable results. A live insertion can repeat a row and a deletion can skip one. Accept that drift explicitly.
- **Cursor** supports traversal from a known boundary. Use a deterministic total order such as creation time plus unique ID. Continue strictly beyond the last tuple even if that row disappeared. Bind an opaque cursor to the query, sort and access scope. Recheck access on each page and define how to restart after expiry.
- **Frozen results** need a snapshot or equivalent stable membership and order. A cursor alone cannot stop an edited row from crossing the boundary. For a live feed, decide when to insert new arrivals, reconcile by identity and refresh changed ranges. Deduplication alone cannot find omissions.

## Pending edits

For server-authoritative data, keep the confirmed version separate from pending
intent. Predict only changes the user can safely see reversed. A submitted payment
can show as pending while fulfillment waits for confirmation.

| Observation | Client action |
| --- | --- |
| Confirmation or matching event | Correlate the intent, replace temporary identity with canonical identity and apply the authoritative result once. Preserve newer confirmed state and reapply remaining valid edits. |
| Definitive refusal or conflict | Remove only that prediction. Preserve later edits, refresh the base if needed and expose any decision the user must make. |
| Outcome unknown | Keep uncertainty visible. Check the operation or authoritative state before offering a repeat. A missing reply alone justifies neither success nor rollback. |

If the stream and response have no comparable revision, refetch on ambiguity.
For two successive edits, a late refusal of the first must not restore a snapshot
that erases the second.

## Disconnected work

Distinguish reading a dated copy, saving a draft and committing edits offline.
Use cached reads or drafts when those meet the requirement. Keep operations
requiring current authorization or scarce inventory pending until confirmed.

When work must survive offline, specify what a local save guarantees across
restart, which data stays on-device and when peers can rely on it. For local-first
documents, name the local authority and the rule that makes replicas converge.

Retain unsynced changes with their base version and account. On return, verify
access, reconcile remote changes including deletes, and surface rejected work.
Merge independent edits only where domain rules permit it. For conflicting edits
or delete-versus-edit, specify who resolves the conflict and what remains recoverable.
Use last-write-wins only when losing a concurrent change is acceptable.
