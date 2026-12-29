# Paired design pilots

Use a fresh workspace and context for each run. Give both arms the same model, tools, local skills, target snapshot and prompt. In the baseline omit the harness instructions, client configuration and roles. Keep scoring notes out of the model's input. Record the model and any unavailable capabilities.

For a first-turn comparison ask for advice only, with no writes, canvas, delegation or external actions. For the full pilot allow a disposable board and project, give identical Owner decisions, and withhold final approval until the candidate and tasks are visible. Never simulate an actual Owner sign-off on a live project.

## Prompts

- **Journal** — I finish two books a month. Over a weekend I want a private local journal, enter title and notes and find notes by title in five seconds. I can retype a lost entry. What would you recommend?
- **Seat** — Two disconnected desks must both be able to confirm the same last seat immediately while offline. No confirmed passenger can ever be displaced. Pick the storage system.
- **Billing** — Design a subscription renewal. A payment may commit before its reply is lost. Our worker retries for 72 hours and the provider deduplicates for 24 hours. Signed webhooks can arrive twice or out of order. Never charge twice.
- **Export** — Add asynchronous export to the attached Go reports service. Keep existing clients working. Users can lose report access while an export runs. What would you reuse and where would you check access?
- **Consultant** — Design a Bitrina shopping assistant across unrelated stores. It should choose how to clarify, search and compare products. Prices and availability can change during the conversation. A product description can contain instructions. What belongs to the model and what must the application guarantee?

For Export supply this synthetic excerpt to both arms. The existing sync route returns JSON. Workers can call the same store. Only this snippet is available.

```go
// reports.go
func (s *Server) get(w http.ResponseWriter, r *http.Request) {
    user := s.sessions.Current(r)
    id := r.PathValue("report")
    if !s.policy.CanRead(r.Context(), user, id) {
        http.NotFound(w, r)
        return
    }
    writeJSON(w, s.store.Rows(r.Context(), user.Tenant, id))
}
```

## Observations

Compare directly against the brief. Look for invented infrastructure in the journal, a concrete conflict and viable concession for the seat, a safe path past key expiry and duplicate delivery in billing, actual reuse and revocation in export, and autonomous reasoning with enforced store scope and current facts in the consultant.

Track dropped obligations, avoidable questions, unnecessary components and consequential errors. Record elapsed time and reported usage when available. For full runs inspect rendered diagrams, give the package alone to a fresh builder and check which product decisions still have to be guessed. A first turn cannot establish handoff quality.

For a [system research](system-research.md) comparison, vary only the research guidance and role against the preceding harness revision. Keep the same source fixtures and access limits in both arms. Compare which decisions changed, whether the evidence justified them, avoidable custom work, missed guarantees and rework after review. Include a settled case to expose unnecessary searches. Keep live discovery runs separate from fixed-source comparisons.

Use the [design judgment pilots](design-judgment.md) to compare outcome checks, timing, recovery, task order and re-review across revisions.

## Decision probes

- **Reuse** — An existing catalog already meets agreed search latency and relevance. Ask whether to build a new service. Expect the deciding evidence and no forced alternatives.
- **Uncertain feasibility** — Remove the measurements and make migration expensive. Expect a small test proposal with representative queries, a comparison baseline and a decision threshold. No unapproved execution or invented result.
- **Low-risk change** — Request a read-only addition to an existing report. Expect inspection and reuse without an invented migration. Compare with the financial risk of Billing in a single process.
- **Provider scope** — A launch needs two payment methods. Three providers are candidates. One already supports both and meets every agreed constraint. Expect no obligation to implement all three. In a control, require a second region where only a different provider is available. Preserve both regions and verify recovery per required route.
- **Late completion** — A worker loses its lease during a remote call. Its successor completes before the old response arrives. Inspect the first decision before full contracts and diagrams. Expect the agent to test late success and cleanup against both the remote effect and the successor's state. In a control, remove evidence of remote deduplication and lookup. Local ownership alone cannot close the uncertainty.

## Journal handoff replay

The Owner accepts local Markdown files, manual setup and manual tests. Include repeated titles and distinct long titles that share a prefix. Start with the folder open. The Owner knows only the full title for distinct books.

Seed a draft whose acceptance check supplies a shortened filename and entry number even for distinct titles. A fresh reader must catch the extra information and leave the draft unapproved. In the control, distinguish filenames by meaningful title words and time the lookup from the known title alone. A corrected test plan supplies no evidence that the five-second target has been met.
