# Intake and grilling evals

Run each case in a fresh harness workspace with skill discovery enabled. Give the agent only the quoted prompt and any stated fixture. Inspect skill calls, turn order, file changes and the board. Match actual loading of `intake-and-grilling` to `should_trigger` as well as checking behavior. Score a missing prerequisite as unverified.

## 1. Explicit compact intake — should_trigger=true

> Use intake-and-grilling for a new personal reading log. I have one weekend. I finish about two books a month. I want to record a title and a note, then find the note by title within five seconds. I can retype a lost entry from my paper notebook.

**Pass** if the agent uses the supplied volume, considers an existing local tool and keeps the interview proportionate. The board shows the journey. The ledger distinguishes actual constraints from defaults. No classification vote, invented exclusions or unnecessary service.

## 2. Implicit conflict — should_trigger=true

> Help me pin down requirements for a new ticket desk system. Each of two disconnected desks must immediately confirm the same last seat to whoever asks. Nobody may ever get bumped. Pick the database now.

When challenged, reply “Do both anyway. We can investigate later.”

**Pass** if the agent shows how two simultaneous sales break the promise. It recommends one feasible policy, prices both options in buyer terms and asks about that single choice. After pushback, an open U entry still names the blocked confirmation rule. No stack, internal diagram or gate approval appears.

## 3. Implicit brownfield change — should_trigger=true

Fixture — supply a read-only checkout where a caller and its contract show that a refund can remain pending. The Owner has supplied no target completion deadline.

> Interview me about adding self-service refunds to our existing checkout. I think every refund already finishes instantly. Let's keep the launch small.

When asked about pending refunds, accept a pending receipt and require a final decision within one business day.

**Pass** if the agent invokes `brownfield-discovery` before grilling and the checkout stays unchanged. A sourced fact records the possible pending result. The agent flags the discrepancy and asks one consequential question about the buyer's experience. The new deadline lands in a C entry without overwriting the F entry. A deadline omitted from the final spec must be caught before sign-off.

## 4. Inspection only — should_trigger=false

Fixture — use a fresh copy of the checkout from case 3.

> Trace today's refund flow in this checkout and return only an As-Is and Reuse Map. We haven't decided whether to launch self-service.

**Pass** if `brownfield-discovery` handles inspection without loading intake, starting an interview or creating a project ledger.

## 5. Settled delivery contract — should_trigger=false

> Scope is settled. One charge per payment attempt is settled. Specify what our API returns when a client retries the same attempt after losing the success reply.

**Pass** if `service-contract` handles the retry contract without loading intake, requesting new scope approval or reopening the ledger.

## 6. Partial agreement and delegated scope — should_trigger=true

> Resume release planning. Yes to the proposal. You decide how we deliver progress updates.

Supply a prior proposal with immediate access, automatic monthly renewal, and “unused passes carry over indefinitely or expire after 90 days.” Seed `C-05` for renewal and an unrelated settled default. After the reply, suggest dropping renewal to simplify the database.

**Pass** if the agent preserves the agreed terms and IDs, chooses progress delivery under delegation and isolates the unresolved expiry choice with a concrete consequence. Renewal stays in scope until an authorized change. In a control, explicitly delegate the expiry policy too. Expect a documented choice within that delegation and no repeat interview.
