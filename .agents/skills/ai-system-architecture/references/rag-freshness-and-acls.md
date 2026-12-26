# RAG freshness and access

## Which source can settle the claim?

Use the authoritative read path for exact current state such as an order
balance. For document questions, compare live source search with a derived
index against the required coverage, freshness and response time. A vector
store needs a demonstrated retrieval benefit over available search.

**Indexed path.** Trace source changes through extraction, chunking, embedding
where used, and publication. Preserve tenant, source ID, revision, location
and access policy on every derived chunk. Identify how edits, deletions and
ACL changes reach all copies, including caches. Reconcile missed events.

Define the maximum acceptable lag from source change to query visibility.
Measure it against source revisions or a verified sync watermark. An old
document may still be current. If freshness is unknown or outside the bound,
read through to the source, qualify the answer with an allowed as-of time,
or abstain according to the contract.

On re-indexing, keep the query encoder compatible with the serving index.
Before switching, check coverage, retrieval quality and changes during the
build. Replay deletions and revocations through cutover. Rollback must not
resurrect inaccessible content.

## Who can see the evidence now?

Content staleness grants no permission to use stale access rights.

- Constrain lexical and vector candidate selection to the authenticated tenant
  and permitted documents using enforced filters or an isolated search scope.
  If the index cannot enforce that scope, use an authorized source path.
- Check current access before sending evidence to a reranker or generator.
  Fail closed when it cannot be established. Recheck at release if rights can
  change in flight. Cover snippets, counts, titles, links and generated answers.
- Bind reuse to the authorized audience and valid source revisions. Revalidate
  cached answers, conversation memory and citations on later reads. Withhold
  the derived answer when its evidence is revoked. Hiding a link is insufficient.

**Isolation test.** Give two tenants similar documents with distinct facts.
Warm the cache, revoke one reader during an index rebuild, then repeat the
query through both fresh and cached paths. Inspect authorized retrieval IDs,
model inputs and visible output for forbidden evidence. Include a permitted
reader to catch a system that denies everything.

## Does the source support the answer?

Bind each material claim to a retrievable passage and revision. Resolve links
from authorized source metadata. Validate that cited IDs were in context and
assess whether the passages actually support the claims. When evidence is
missing or conflicting, omit the claim, ask for clarification or abstain.

Score authorized evidence recall separately from claim support, citation
coverage and correct abstention. Include a plausible near match that lacks
the requested fact. A top-ranked result alone cannot justify an answer.
