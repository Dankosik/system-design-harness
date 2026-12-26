# Realtime and catch-up

Does the user need the latest value, every transition, or just a hint to refresh?
Derive the delivery path from tolerated delay, traffic direction and time away.
Count active tabs and devices, including a busy subscription with many readers.

## Transport

| Fit | Choice and cost |
| --- | --- |
| Only the view on return matters | Fetch on entry or resume. |
| Periodic refresh meets the delay budget | Short poll. Estimate requests per second as active pollers divided by interval in seconds. Allow for response time and background suspension. Conditional GET saves bytes but still costs a request. |
| Sparse changes need faster notice and intermediaries support held requests | Long poll until change or a deadline inside the shortest path timeout. Reissue from the last position to cover the gap between requests. Budget one held request per watcher and renewal traffic even when idle. |
| A server sends frequent text updates and commands can use HTTP | SSE streams `text/event-stream` over a GET. Flush complete events through the actual proxy chain. Account for automatic reconnects. |
| Both sides need frequent low-latency messages or a continuous binary exchange | WebSocket keeps a full-duplex session. Assign ownership of subscriptions, liveness, flow control and recovery. An occasional button click alone can still use HTTP. |

HTTP/2 and HTTP/3 multiplex requests, but each open SSE response occupies a stream.
Check negotiated limits, HTTP/1.1 fallback and upstream connection capacity separately.
Measure time to the first event and spacing at the client. Disable response buffering
on the streaming route where needed. [NGINX](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
can be configured to ignore `X-Accel-Buffering`.

## Live connections

- **Fan-out.** Locate the connection and its authorized subscriptions. With multiple instances, trace an update from any writer to every instance holding interested clients. Sticky routing alone misses other instances. Size outbound traffic from peak updates × recipients × encoded bytes.
- **Liveness.** Where idle paths expire, send traffic inside the shortest idle limit. SSE comments can keep a path open. WebSocket peers can use Ping/Pong. Browser scripts need application messages to observe a heartbeat themselves. Set a missed-heartbeat action and spread reconnects with backoff and jitter where the client controls retries.
- **Backpressure.** Bound pending bytes or lag per subscriber. Coalesce superseded values only when intermediate states are disposable. For required deltas, pace delivery with application credit or disconnect and replay. A slow device must not stall other subscribers or grow an unbounded queue.

## Catch-up

- **Latest state.** Use notifications as invalidations. Refetch on return. Close the initial read/subscribe race by establishing the subscription first and repeating the read if invalidated in flight, or by subscribing from the read's version.
- **Required transitions.** Define ordering scope, replay window and resume position. Pair a baseline with its watermark and deliver changes strictly after it, including changes during the handoff to live delivery. Advance the saved position only through successfully applied changes. Persist it with the corresponding state if restart must work. Handle overlap by event identity and detect gaps within the promised scope.
- **Expired position.** Rebuild a current view from a new baseline if that fulfills the promise. If each missed transition matters, require accessible history covering the absence or expose an explicit gap and reopen the guarantee. A snapshot cannot recover a transient event.

Reauthorize every resume before sending history. [EventSource](https://html.spec.whatwg.org/multipage/server-sent-events.html) sends its last `id` as `Last-Event-ID` on automatic reconnect if nonempty.
The browser advances that ID before application processing. A new instance starts empty.
When processing matters, define how the client supplies its applied position on reopen
or reconciles independently. WebSocket needs its own resume exchange. Neither transport
retains history for the application.
