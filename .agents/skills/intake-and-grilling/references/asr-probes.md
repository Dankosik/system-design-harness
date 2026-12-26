# Eight ASR probes

Use these examples to find architecturally significant requirements (ASRs) in the actual journeys. Adapt the trade-off to a real incident or peak. Keep the decision column private to the design work.

| Axis | Lean response and its price | What could overturn it | Decision at stake |
| --- | --- | --- | --- |
| Durability | After an outage, staff re-enter missing drafts from paper. That costs a shift of rework. | Once a receipt is issued, even one missing order breaks a promise. Confirmation may have to wait. | Maximum loss before and after confirmation |
| Availability and blast radius | During a reporting outage, desks pause sales and lose walk-ins. | Sales must resume within minutes, even if staff have to balance the books later. | Which work must recover independently and by when |
| Consistency and freshness | Availability can lag. Buyers may lose the last seat at checkout. | Showing a seat must hold it, so idle shoppers can tie up inventory. | When exclusivity starts and how stale a view may be |
| Load shape and burstiness | At the busiest minute of a sale, buyers wait their turn and some leave. | Every buyer needs an immediate result, even if meeting that peak leaves capacity idle most days. | Peak work per time window that cannot wait |
| Sync vs async and external partners | If the carrier is offline, stop before submitting. The sender must return. | The sender needs a receipt now. Staff owe a final result later, even if the carrier refuses. | What acceptance commits the business to finish |
| Tenancy, security and residency | Keep support access local. Overseas customers wait for office hours. | Round-the-clock support may require local night staff if records cannot cross borders. | Permitted access, location and isolation obligations |
| Access patterns and lifecycle | Search current terms only. Staff cannot reconstruct an old quote. | Disputes require exact past terms, adding retention and erasure obligations. | What must stay queryable, and until when |
| Volatility, team and brownfield | Coordinate releases. A weekly rule change waits on the slowest client. | An immovable deadline requires supporting older clients while rules change. | Independent change, ownership and compatibility window |

## From “on time” to a testable promise

Use an actor, a triggering condition, an observable result and a bound. If a number is missing, offer a threshold as a proposal or anchor it to a real deadline. Never promote an estimate to a guarantee.

> Suppose there's still a line at closing. I recommend A, honoring everyone checked in by closing time, even if staff stay late. B lets staff leave on time but sends some members home without their tools. Can we keep A?

Under A, zero on-time check-ins lose their reservation to closing. A maximum wait is a separate promise.
