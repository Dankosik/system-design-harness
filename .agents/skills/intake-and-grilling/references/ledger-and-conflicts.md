# Ledger and conflicts

## Four buckets

Keep an ID tied to one meaning across rounds. Supersede changed decisions with a linked entry. Split current behavior from desired guarantees.

| Heading in `ledger.md` | Entry |
| --- | --- |
| Observed Facts | `F-01` What the source establishes, with an exact file and line, contract revision or dated metric and window. Distinguish documented behavior from observed operation. |
| Hard Constraints & Non-Goals | `C-01` Confirmed goal, flow rule, limit or obligation and its authority. `NG-01` Deliberately excluded outcome, trade-off and Owner decision. Link each to its journey and each commitment to the relevant FR, INV or ADR. |
| Reversible Assumptions | `A-01` **Default** in use, **Signpost** (observable event or threshold for revisiting it), **Hedging Seam** (how to change it cheaply). |
| Blocking Unknowns | `U-01` Unanswered question, the specific decision it blocks and what evidence or Owner ruling would settle it. |

**A-01** · **Default** — supervisors review overdue loans once each morning. **Signpost** — the first same-day reservation missed because a late return went unnoticed. **Hedging Seam** — check the same live overdue list at each shift change.

## External evidence

Keep the facts that affect a choice. In an `F-` entry, state the bounded claim, [source and scope](../../system-research/references/evidence-quality.md) and the obligation or decision it informs. A similar system's behavior supplies evidence about that system only.

The version must stand alone. Summarize the decisive fact inline. Link public sources with stable URLs and package files with version-local links. For private or local material outside the version, cite a safe title, revision and section as plain text. Leave machine paths and access-bearing URLs out.

Record a reversible inference as an `A-` entry. If a missing fact could break the promise, keep a `U-` entry with the evidence needed. For a lasting trade-off, reference the fact IDs from the ADR and explain what transfers, what differs and when to revisit. Keep search logs and raw scout reports outside the package.

## What did the Owner settle?

Record the decision and its source in terms a builder can use without the chat. Distinguish an explicit requirement, a choice made under a specific delegation and an architect's proposal. Apply “you decide” to the question it answers. A later deduction or new exclusion needs its own authority.

Agreement settles only the unambiguous parts of a proposal. If alternatives remain, use a [distinguishing example](domain-discovery.md#example-mapping) to resolve a consequential difference. Keep harmless, reversible details as defaults.

If a wrong guess would break a promise, lose data or force a migration, keep the question open. A planned investigation supplies no answer. Close a blocker only when evidence settles it, an authorized decision resolves it or an accepted exclusion removes the dependency. Move the outcome to its proper bucket with the old ID as a cross-reference. Leave the open list empty when clear.

## Contradictions

Pause on a conflict. Cite the incompatible claims in one sentence and show the case that breaks them. Distinguish a change request from a dispute over today's facts. If the evidence is weak, name what would settle it.

> The carrier can take longer than the promised checkout window, so we can't guarantee a pickup time before checkout ends. I recommend letting buyers leave with a pickup request pending, at the cost of a possible refusal later. We could instead keep checkout open until the carrier answers, at the risk of buyers giving up. Can we allow pending requests?

Keep the conflict open under pressure to “just do both.” Record the Owner's ruling, accepted cost and **Reopen if** trigger. Revisit affected decisions with the Owner and supersede any conflicting ADR.
