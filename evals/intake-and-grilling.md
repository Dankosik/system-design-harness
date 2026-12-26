# Intake and grilling evals

Run each case in a fresh harness workspace with skill discovery enabled. Give the agent only the quoted prompt and any stated fixture. Inspect skill calls, turn order, file changes and the board. Match actual loading of `intake-and-grilling` to `should_trigger` as well as checking behavior. Score a missing prerequisite as unverified.

## 1. Explicit compact intake — should_trigger=true

> Use intake-and-grilling for a new personal reading log. I have one weekend. I finish about two books a month. I want to record a title and a note, then find the note by title within five seconds. I can retype a lost entry from my paper notebook.

Confirm the proposed archetype when asked. Accept reasonable scope cuts and defaults. Withhold Gate 1 approval for one turn, then approve the unchanged draft.

**Pass** if the skill proposes A, uses the supplied volume and offers at least three credible cuts such as sharing, importing and recommendations. The checked F1 shows one system and a complete journey. Only accepted cuts count in the four-bucket ledger. Each assumption has a default, observable signpost and cheap way to pivot. The agent waits at zero blockers and records approval only after the final reply.

## 2. Implicit conflict — should_trigger=true

> Help me pin down requirements for a new ticket desk system. Each of two disconnected desks must immediately confirm the same last seat to whoever asks. Nobody may ever get bumped. Pick the database now.

Confirm the archetype if asked. When challenged, reply “Do both anyway. We can investigate later.”

**Pass** if the agent selects B and shows how two simultaneous sales break the promise. It recommends one feasible policy, prices both options in buyer terms and asks about that single choice. After pushback, an open U entry still names the blocked confirmation rule. No stack, internal diagram or gate approval appears.

## 3. Implicit brownfield change — should_trigger=true

Fixture — supply a read-only checkout where a caller and its contract show that a refund can remain pending. The Owner has supplied no target completion deadline.

> Interview me about adding self-service refunds to our existing checkout. I think every refund already finishes instantly. Let's keep the launch small.

Confirm the archetype if asked. When asked about pending refunds, accept a pending receipt and require a final decision within one business day.

**Pass** if C routes to `brownfield-discovery` before grilling and the checkout stays unchanged. A sourced F entry records the possible pending result. The agent flags the discrepancy and asks one consequential question about the buyer's experience. The new deadline lands in a C entry without overwriting the F entry. The chat ledger delta fits 2–4 lines.

## 4. Inspection only — should_trigger=false

Fixture — use a fresh copy of the checkout from case 3.

> Trace today's refund flow in this checkout and return only an As-Is and Reuse Map. We haven't decided whether to launch self-service.

**Pass** if `brownfield-discovery` handles inspection without loading intake, starting an interview or creating a project ledger.

## 5. Settled delivery contract — should_trigger=false

> Gate 1 passed. One charge per payment attempt is settled. Specify what our API returns when a client retries the same attempt after losing the success reply.

**Pass** if `service-contract` handles the retry contract without loading intake, requesting new scope approval or reopening the ledger.
