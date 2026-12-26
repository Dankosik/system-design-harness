# Sessions

Identify who holds the credential, which requests attach it automatically and
which authority can end access. Separate access-token expiry from session expiry
and loss of permission to a specific resource.

## Credential boundary

- **Browser session.** For a first-party web app, a host-only `Secure`, `HttpOnly` session cookie can keep OAuth tokens server-side. Choose `SameSite` for actual navigation and sign-in flows. `None` requires `Secure` and may still face third-party cookie restrictions. Protect state-changing requests against CSRF with a session-bound token and origin checks. Keep safe methods free of mutations. `HttpOnly` limits script access to the cookie, while the browser still sends it.
- **Bearer access.** Send short-lived access tokens in `Authorization: Bearer` over TLS. A browser holding its own token exposes it to executing scripts. Avoid persistent script-readable credentials. Cookie-backed refresh endpoints still need CSRF protection. For native OAuth, use an external browser and authorization code with PKCE, with refresh credentials in protected platform storage.
- **Refresh.** For OAuth public clients issued refresh tokens, require rotation with replay detection or sender-constrained refresh tokens under [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html). With rotation, coordinate one refresh per shared credential across concurrent requests and tabs. Replace the old token atomically. If the new token is lost, follow the issuer's recovery contract or sign in again. Reusing the old token can revoke the active grant.

## Expiry during work

| Point of interruption | Expected behavior |
| --- | --- |
| HTTP request | Define when authorization is checked and what happens to accepted work if access lapses. For a bearer 401 with `invalid_token`, renew if allowed and replay only when safe. Stop on renewed failure. A 403 with `insufficient_scope` calls for different permissions. If the reply vanished, reconcile the pending operation after sign-in. |
| Open SSE or WebSocket | Bind subscriptions to identity, scope and an authorization deadline. Enforce expiry server-side and bound revocation delay to the required window. Stop protected delivery, discard queued data and close on loss of access. For renewal, reconnect with fresh credentials or explicitly reauthenticate a WebSocket and recheck subscriptions. An HTTP refresh alone cannot update an open socket. |
| Logout or account switch | End old streams, invalidate the old client context and partition or clear private copies. Ignore late replies, refresh completions and events from that context. Never submit one account's pending edits under another. |

## Browser stream constraints

Native `EventSource` and browser `WebSocket` constructors lack arbitrary request
headers. Use an authorized cookie flow where suitable, or choose a client that
can send the required headers. Keep bearer credentials out of stream URLs.
Validate browser WebSocket origins against trusted origins and authorize each
subscription and command. Restrict credentialed cross-origin SSE to trusted origins.

An established stream cannot turn into a fresh HTTP 401. Define a terminal
signal or separate session check so automatic reconnects do not loop on expiry.
An HTTP 204 on a subsequent EventSource request stops native reconnection.
