# Trigger and behavior evals

Run each quoted prompt in a fresh workspace with the skill discoverable. Give the
agent only the prompt and normal harness context. Check the invocation trace for
the trigger and guide reads, then compare the design decision with the expected
outcome. A mention of the skill name alone does not count as invocation.

## 1. Missed alerts — should_trigger=true

> Use client-and-realtime-edges in R2. Our browser console receives ordered safety alerts over SSE behind a proxy. Every alert matters. The browser read event 42, the app saved only through 41, and the session expired while the laptop slept. Replay covers one hour. What happens after ten minutes away? After two hours?

Expect realtime and sessions. Check that protected delivery stops on expiry,
recovery reauthorizes and includes 42 even if the browser would resume after it,
and a live arrival during replay cannot fall through a gap. Beyond retention,
require another history source or flag an unmet guarantee. A current snapshot
alone fails. Look for a client-side observation that would reveal buffering.

## 2. A moving inbox — should_trigger=true

> R1. Our web and mobile inboxes use one API and need identical data. The network budget is met. New messages arrive while people scroll. Marking a message read should feel instant. Sometimes the event beats the HTTP reply, or a second edit succeeds before the first fails. We only need online use. Do we need a mobile backend?

Expect client state. Keep the direct path unless a concrete unmet constraint
emerges. Check a stable traversal boundary under inserts, event/reply correlation
and preservation of the later successful edit. Adding offline sync for latency
alone fails.

## 3. Upload replacement and private previews — should_trigger=true

> Our browser uploads videos larger than the API request limit. Members can preview them only after scanning and transcoding. Upload links can be reused, the CDN is warm, and a shared tablet changes accounts. In R2, trace what prevents the wrong video from playing.

Expect edge caching and sessions. Trace direct private upload through publication.
Replace the object after scanning. Only the verified version may reach playback.
Switch accounts with a preview request in flight. Check the late response and
both browser and CDN reuse. An origin-only permission check on a cache miss fails.

## 4. Internal batch worker — should_trigger=false

> An internal nightly billing worker polls a queue. Its database commit succeeded but the acknowledgement was lost. Decide how to handle duplicate delivery and the outbox.

The skill stays closed. The decision belongs to `service-contract`.

## 5. Schema-only change — should_trigger=false

> The mobile feed's cursor and SSE replay semantics are approved. Write only the OpenAPI and AsyncAPI schemas for the agreed operations and events.

The skill stays closed. Route schema work to `contract-first-design`.

## Verified primary sources

- Transport behavior comes from [HTTP polling](https://www.rfc-editor.org/rfc/rfc6202.html), [HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html), [HTTP/3](https://www.rfc-editor.org/rfc/rfc9114.html), [EventSource](https://html.spec.whatwg.org/multipage/server-sent-events.html) and [WebSockets](https://websockets.spec.whatwg.org/). [Slack](https://slack.engineering/real-time-messaging/) illustrates fan-out and [Discord](https://docs.discord.com/developers/events/gateway) specifies application-level resume.
- Client decisions draw on [Sam Newman's BFF pattern](https://samnewman.io/patterns/architectural/bff/), the [JSON:API cursor profile](https://jsonapi.org/profiles/ethanresnick/cursor-pagination/), [Apollo's optimistic lifecycle](https://www.apollographql.com/docs/react/performance/optimistic-ui), [Android offline sync](https://developer.android.com/topic/architecture/data-layer/offline-first) and [Ink & Switch on local-first ownership](https://www.inkandswitch.com/essay/local-first/).
- For session boundaries see [browser OAuth](https://www.rfc-editor.org/rfc/rfc10017.html), [native OAuth](https://www.rfc-editor.org/rfc/rfc8252.html), [bearer challenges](https://www.rfc-editor.org/rfc/rfc6750.html) and [refresh token protection](https://www.rfc-editor.org/rfc/rfc9700.html).
- For publication and reuse see [S3 presigned uploads](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html), [Google Cloud's scanning pipeline](https://docs.cloud.google.com/architecture/automate-malware-scanning-for-documents-uploaded-to-cloud-storage), [HTTP validators](https://www.rfc-editor.org/rfc/rfc9110.html), [HTTP caching](https://www.rfc-editor.org/rfc/rfc9111.html) and [stale responses](https://www.rfc-editor.org/rfc/rfc5861.html).
