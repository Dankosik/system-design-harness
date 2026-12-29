# Domain stories and flow audit

## Walking Skeleton

Trace the smallest release that carries one actor from a real trigger to a useful result. Include additional journeys when they expose a different obligation, such as the recipient actually collecting a reservation.

What does the actor do next with the result? Try removing a proposed step or changing who does it. Keep a simpler process if it preserves the agreed outcome. Ask before changing anyone's obligations, including work shifted to the customer or support.

Describe a technically successful result the actor would reject. Identify who can tell the difference, what they would inspect and what the system should do when quality is uncertain. Carry the distinction into acceptance. For example, a searchable document can open perfectly while its text index omits the very terms the reader needs.

Tell each **Domain Story** with named roles, what they handle and whom they hand it to. Mark **Pivotal Events** in the past tense. Before each decision, name the **Read Model**, the information that actor must see to act. Mark disputed meanings, missing authority and uncertain outcomes as **Hotspots** at the event they affect.

| Actor and Read Model | Action | Pivotal Event |
| --- | --- | --- |
| Member sees available tools and collection times | Requests a drill | Loan requested |
| Librarian sees the request and remaining stock | Reserves a specific drill | Drill reserved |
| Member sees the collection deadline and desk location | Presents the reservation at the desk | Member checked in |
| Librarian sees the matching reservation and tool number | Hands over the drill | Loan started |

Keep exceptions as short traces branching from an event. For instance, the member checks in on time, the desk runs late and the reservation expires before handover.

## Example Mapping

Test a disputed rule with a pair of examples that separates interpretations. For “collect by noon,” compare a member who checks in at 11:59 and receives the drill at 12:05 with one who arrives at 12:05. Does checking in protect the reservation? The answer decides when the next member can claim it.

Carry open questions and provisional rules into the ledger. If the examples require a second workflow, offer that variation as a scope cut.

## Five-point critical User Flow audit

For every step changing money, permissions, shared state or an external system, establish the observable outcome under each applicable pressure. Attach the outcome or open issue to that step. Resolve what the story and evidence already settle.

| Pressure | What must be clear |
| --- | --- |
| Partial failure | After a prior step succeeds and the next reply is lost, what is known, what does the actor see and who resolves uncertainty? |
| Duplicates and retries | Which business reference identifies the same attempt? What effect may happen only once, and what counts as a genuinely new request? |
| Concurrency | When two actors claim the same remaining unit, who can succeed and what does the other see? |
| Cancellation and reversal | Which event ends free cancellation? What remedy remains afterward? |
| Authorization and tenancy | Who may view, initiate, approve or undo this action, for whose account and within which organization? |
