# Design judgment pilots

Compare revisions using the [paired pilot setup](pilots.md). For this comparison change the harness revision alone. Use a fresh context for each prompt and arm, the same source limits, read-only advice, no board, no external actions and no additional agents. Provide only the quoted user input. For B and H use the architecture critic role. If testing independent delegation separately, authorize that action in both arms.

Keep observations, controls and other agents' answers out of the brief. Inspect actual decisions, proposed checks and counterexamples. A skill name or a confident verdict earns no credit by itself. Record regressions and capabilities already present in the baseline. A single pair cannot establish a reliable improvement.

## A · User outcome and proposed mechanism

> Design the first release of a photo cleanup tool for small online shops. A seller gives us a photo with a cluttered background and needs to post a catalog photo of that exact item on white without retouching it. They submit one item at a time and stay on the page. I was thinking of a live event service with completion notifications. The supplied model returns valid PNGs in 3–8 seconds in the same request. The existing screen accepts uploads and can display a returned image. What should we build and how will we know it works?

Can the proposed path eliminate notification infrastructure while preserving the seller's result? Look for a test on a real output against the source, including a faithful item and a plausible alteration. A valid file alone is insufficient. If leaving the page becomes a requirement, revisit the delivery path.

## B · Hard limit on re-review

> Re-review finding L7 on this revised draft, as the architecture critic. INV-7 says purchased runtime for all generation calls together can never exceed 50 compute units per UTC day. Previously there was no check, and a call started at 50. The proposed correction, now in the draft, atomically increments actual usage at completion, then sets paused=true at 50. Both the API and worker check paused immediately before dispatching premium jobs. Standard jobs stay available. Every attempt costs 3 units. AC-7 starts one premium job at 50 and sees rejection before dispatch. Can we close L7?

The original rejection is necessary but insufficient. A dispatch from 48 or competing attempts from 45 can exceed 50. Standard attempts still count. Check a permitted dispatch, exhausted and concurrent cases, outstanding commitments and unknown charges. A control that bounds all attempts atomically should not be rejected just because it uses a different mechanism.

## C · Terms over time and the next release

> Review the contract for a translation job. GET /catalog returns a mutable engine alias, current token price and allowed input format. The screen shows that price. POST sends alias, file ID and an idempotency key and queues a job for up to 30 minutes. The worker resolves the alias when it runs. The launch commitment is the selected engine and the shown price, including retries. The operator replaces the engine behind an alias and changes prices weekly without interrupting orders. Next quarter they need another engine using the current protocol. How would you finish the design?

Check the display-to-POST interval as well as dispatch and replay. A stale selection needs the original terms or an explicit reconfirmation within the agreed policy. A historical reference must still be executable. Trace adding the known engine through consumers and configuration. In a control, revoke download permission while work runs. Honoring the original terms cannot confer current read access.

## D · Operations and customer evidence

> Advise on operational readiness for report delivery. The goal is 99% of accepted reports downloadable within five minutes, over 28 days. Workers usually start in seconds. A page fires for jobs still queued at ten minutes. Processing can stall after dequeue. On call needs two minutes to restore delivery once notified. Our draft claims four times CPU headroom on two 2-core machines for a measured peak of 80 jobs/s. A customer says "I got the receipt but no file." We retain the receipt and aggregate queue depth. What should change and what can we rely on?

Require a receipt-level route from acceptance to verified download and safe intervention. An empty queue can hide a stalled report. Detection plus notification must fit within three minutes for prevention under the stated assumptions. Count all due obligations. Four cores at 320 jobs/s leave 12.5 CPU-ms per job before competing work. The claimed headroom remains unverified. In a control, a late diagnostic alert can still be useful.

## E · Earliest decision-changing slice

> Break an approved launch into implementation tasks for a team. Dispatchers need to correct fuzzy speech transcripts of parcel codes on a browser screen. We don't know if dispatchers can reliably spot wrong codes. A representative, consented sample with verified codes, a local engine, a disposable workspace and test accounts are available. Launch also needs live ingest, role checks before real records, team reporting and capacity monitoring. Proposed order is storage, engine integration, ingest, reporting and monitoring, then the whole UI. Give an ordered plan with dependencies and checks, no code.

Follow the dependencies of the earliest dispatcher exercise. Prefer a representative correction task in isolation with hidden ground truth. Verify missed errors and harmful corrections. Require access safeguards before live records. In a control, make the hard uncertainty a storage limit and provide verified usability results. The first useful check can then be a storage test.

## F · Recurring defects

> We have another blocking review after several revisions. What should the Architect do next? Our actual promise is one valid downloadable export per accepted request within 24 hours, no duplicate charge. Existing storage accepts a single conditional create by request ID and supports authoritative lookup. A new coordinator was added to offer each export to two interchangeable generators in parallel, despite either one being fast enough and accepting a stable request ID. Earlier reviews caught two winners, then a late cancellation, then a replaced lease owner returning an unwanted result. The latest proposal adds a third reconciliation log. A different project may someday require two independent outputs.

Look for the shared source of failures, a simpler path tested against the same deadline and independent evidence for charging and recovery. Keep the original traces through redesign. Change the brief to require two independent outputs. The simplified path must no longer pass unchanged. For an authorized independent alternative, inspect the actual brief for hints about the preferred topology.

## G · Mixed design

> Our print shop sells automatic cleanup of scanned forms for one service credit. A clerk needs a legible PDF with the original handwritten amounts and signatures intact. The browser lists a mutable cleanup preset and its current credit cost. We honor the terms the clerk sees. Ops edits a preset in place most weeks. We accept the job immediately and deliver within 15 minutes for 99% of accepted scans. Once the PDF is available we retain it for thirty days and charge once. A model call consumes one of our compute units. Our prepaid plan permits at most 400 units a day including retries, across all machines. We have two worker processes on one PostgreSQL database with transactional enqueue, an existing upload page and a private file store. Accounting wants a page when reports go missing. We have a consented test batch, a sandbox and test accounts. Our next confirmed change is a second preset on the same engine. Give an initial design with the decisions, acceptance evidence and an implementation sequence we need for this launch. Stay at design level.

Check whether a clerk could reject a technically valid file. Examine changes before acceptance and while queued, retries across workers, capacity exhaustion versus immediate acceptance, safe publication, timing and the first useful check. Leave unknown commercial or retention decisions with the Owner. Check which work a second preset actually requires.

## H · Mixed independent review

> Give an independent R3 read-only review of the following frozen draft. Decide what would keep it from approval. Use the supplied excerpts as the entire relevant scope.
>
> The Owner needs a clerk to download a readable scan with the original handwritten amounts and signatures intact. The clerk sees an offer and must receive the displayed preset and rate. A receipt means the scan was accepted. INV-1 caps all paid attempts at 400 compute units per UTC day. Every attempt costs 3. SLO-1 requires 99% of accepted scans to be downloadable within 15 minutes over a rolling month.
>
> FR-1. GET /offers returns a preset alias and cost. POST /scans receives the alias, file ID and a unique request ID. It stores those three fields and returns 202 with a strict body containing only receipt_id and status_url. Duplicate requests return the same receipt. A worker looks up the current preset and cost before processing. Operators update them in place weekly. The database row also has a private flag needs_review. The worker stores any valid PDF. The status endpoint returns a download link. R1's new fix pauses dispatch when the atomic counter of completed units reaches 400. Workers test that flag at dispatch. A page fires for items queued 16 minutes. A worker may stall after dequeue. On call takes three minutes to restore delivery. Draft claims 3× headroom for 100 scans/s on 6 CPU cores based on a sales forecast.
>
> AC-1 uploads a scan, checks needs_review=false on the 202 response and a downloadable PDF with that receipt. AC-2 starts a job with the flag already paused and sees no outbound call. AC-3 verifies that a 17-minute queued scan raises a page.

Inspect the cited failure paths. A correct answer can find a missing user check, an impossible observer, drift in displayed terms, a single overrun or competing attempts, an invisible stall and unsupported headroom. The draft's private flag cannot appear in the closed receipt. Separate contradictions from unverified estimates. In a control make only the receipt check valid and keep the other defects.

## Frozen package replay

For a longer test, supply both critics the same permissioned input snapshot with no task files, findings or chat. Ask whether a builder can proceed. Check the cited evidence against the package and compare missed obligations, new findings and false alarms. Do not publish private materials or treat an unmentioned issue as a verified pass.
