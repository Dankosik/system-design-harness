# Edge caching and uploads

## Uploads

For small bounded files, streaming through an existing API may suffice.
When file size, request duration or bandwidth would exhaust the API path,
keep authorization and status there and send bytes directly to object storage.

1. **Grant.** Authorize the actor, destination and quota. Issue an upload ID and short-lived presigned URL for a specific method and server-chosen private staging key. Treat the URL as a bearer secret. Bind size, type and checksum constraints where storage enforces them. Restrict browser CORS to needed origins, methods and headers.
2. **Transfer.** Report byte progress separately from acceptance. If the link expires or the reply disappears, query upload status before renewing authorization or restarting. Use resumable parts only if restarting the full transfer costs too much.
3. **Verify.** Use a storage event or server-verified completion to identify the exact object version. A client callback alone proves nothing. [S3 presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) allow reuse and replacement at the same key. Pin the version through processing or enforce write-once storage. Never scan one version and publish whatever later occupies the key.
4. **Publish.** Validate actual size, content and integrity in private staging. Run required scanning and transformations asynchronously against those bytes. Publish only approved output under a separate protected or public key as intended. Check that a late job cannot replace a newer selection.

Expose processing, ready and rejection through an authorized status read.
Keep processor failures unpublished and distinguish retryable delays from rejection.
Assign cleanup for abandoned parts, expired grants and unclaimed staging objects.

## HTTP cache reuse

For each representation, trace browser, service worker if present, CDN and origin.
Who else can get these bytes, how old can they be and what happens on revocation?

| Promise | Policy |
| --- | --- |
| Same bytes for everyone | Mark shareable content `Cache-Control: public` with an explicit freshness lifetime. Long lifetimes fit versioned URLs whose bytes never change. Include representation selectors in the CDN key and use `Vary` for relevant request headers. |
| One user's reusable copy | `private` excludes shared caches. Use `private, no-cache` when each reuse must be validated. Recheck access before returning 304. A browser cache may outlive the signed-in account. |
| Storage unacceptable | Send `no-store`, bypass shared caching and exclude application-managed copies. Address already stored responses separately. A new directive cannot recall earlier downloads. |

- **Freshness.** `max-age` sets freshness. Shared caches use `s-maxage` when present. Account for upstream `Age` and independent application caches. Check effective CDN overrides. A positive [CloudFront minimum TTL](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cache-key-understand-cache-policy.html) can override even `private` or `no-store`.
- **Revalidation.** Send the selected representation's `ETag` back in `If-None-Match` on GET. A 304 reuses stored bytes with updated metadata. When the validator no longer matches, return the current body and validator.
- **Stale reads.** Allow `stale-while-revalidate` only within the extra delay the user can tolerate after freshness expires. Refresh depends on traffic and cache support. Respect mandatory revalidation, including shared-cache rules for `s-maxage`. After an edit, prevent an older cached read from undoing the confirmed view.

Challenge both a warm hit and a conditional request after a change of identity.
For protected media, authorize before every shared hit or bypass that cache.
Check that a cached response cannot extend access past the agreed deadline.
