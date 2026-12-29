---
name: intake-and-grilling
description: >-
  Lead a requirements interview, scope a release, clarify critical user journeys or resolve conflicting requirements before choosing an architecture.
---

# Intake and grilling

What can the user count on when the system says “done”? Start from the brief and existing evidence. For an existing target invoke `brownfield-discovery` before asking questions its code can answer.

- **Journey** — [Trace the user action](references/domain-discovery.md) to a useful outcome. Identify who acts, what can go wrong and which exclusions save real work.
- **Unclear limits** — Use [these probes](references/asr-probes.md) selectively. Ground load and deadlines in evidence. Label proposed thresholds as assumptions.
- **Commitments or conflicts** — Update the [ledger](references/ledger-and-conflicts.md) as decisions change. Surface contradictions with an example and ask for the trade-off that resolves them.

Lead with the question that would most change the design. Make the recommendation specific enough that “yes” selects one outcome. Explain its price in the Owner's language. Accept settled answers and keep safe defaults reversible. Show the journey through one system boundary with `live-whiteboard`.

Proceed once the relevant promise is clear. Leave decisions dependent on unresolved blockers open.
