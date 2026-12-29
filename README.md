# System Design Harness

**Turn a rough idea into an architecture diagram, a design spec, and tasks your team can implement.**

Open this repository in **Codex, Claude Code, or Antigravity** and describe what you want to build. Your agent asks about decisions that affect the design, sketches the system in Excalidraw as you talk, and records the trade-offs. You can stop at a sketch or take the design through independent review.

The harness gives your agent [instructions](AGENTS.md) and [30 bundled skills](.agents/skills/). Design work happens here. Your application repository stays read-only.

[Quick start](#quick-start) · [Example session](#example-session) · [What you get](#what-you-get)

## Quick start

You'll need a coding agent that can read local files and run commands, plus Git, Node.js 22.19 or later with npm, Make, and a local browser such as Chrome, Chromium, Edge, or Firefox.

```sh
git clone https://github.com/Dankosik/system-design-harness.git
cd system-design-harness
npm ci
make doctor
```

Seeing `"running": false` before you start the board is normal. The agent can open a dedicated board once your design has a project folder.

1. Open the **cloned folder** as your agent's workspace. If your client skips repository instructions, ask it to read [AGENTS.md](AGENTS.md) first.
2. Keep the board URL your agent provides open beside your chat. Start with an empty canvas because the agent replaces the current view as it draws.
3. Paste the prompt below or describe your own project. You can use your preferred language.

Use the [local tools](docs/tools.md) to switch frames, browse the overview, compare design revisions and check a package. For a project board, use `make board-stop PROJECT=projects/<project>/v001` with your actual version path. The original shared board commands `make board` and `make board-stop` remain available without `PROJECT`.

## Example session

> We’re building an orders API for a partner. Sometimes the partner times out and sends the same order again. We can’t create two orders. Walk me through the design, draw it on the board, and help me decide what a retry should return.

How can the API tell a retry from a second, intentional order? Suppose the partner can send a unique key for each order and reuse that key on retries.

![An external partner sends a create-order request to the Orders API, which stores the order and its key in PostgreSQL.](docs/images/order-creation.png)

What if the database saves the order but the reply never reaches the partner? The [retry diagram](docs/images/order-retry.png) shows how the API can recover the original result.

| Design step | Example outcome |
| --- | --- |
| Decide what the API promises | If the same partner retries the same request with the same key within the agreed window, return the original order. |
| Define the implementation task | Save the order, key, and result in one transaction. On retry, look up the result by partner and key. |
| Specify how to check it | Drop the first reply after the transaction commits. Retry and verify that the partner receives the original order ID and only one order exists. |

You can challenge a decision as soon as you see it. Try asking *“What if the partner reuses the key with a different order?”*

### Could we use something that already exists?

> We run long exports and charge credits only after the customer can download the result. Before we build our own scheduler, check how comparable services handle retries and failed uploads. What could we reuse, and what would we still need to guarantee?

The agent can use [system research](.agents/skills/system-research/SKILL.md) when outside evidence could change a decision. It checks sources through the tools your client provides. You can restrict it to supplied material. Expect the deciding evidence, its limits and what the team would still own. Unavailable sources leave the affected claim unverified.

### Working on an existing system?

Keep the harness open and give the agent read access to your application repository. Replace the path in this prompt with your own.

> We want to add background exports to the reports service in `/path/to/reports`. Trace the existing permission checks before proposing changes. Show me what we can reuse and what happens if someone loses access during an export. Leave the repository unchanged.

For a shorter session, end your prompt with *“Just sketch the options and stop before writing the full design.”*

## What you get

The agent saves each design under `projects/<date>-<name>/v001/`. Git ignores this directory, so share or back up the project folder separately.

| Start here | What you'll find |
| --- | --- |
| `ledger.md` and `01-system-spec.md` | Requirements, assumptions, open questions, and expected behavior |
| `02-architecture/` | Diagram sources, editable Excalidraw files and PNG previews. Open the view links in `01-system-spec.md` to see all diagrams even if the board shows only one. |
| `03-contracts/` and `04-adr/` | Relevant API or data contracts, key decisions, and reasons to revisit them |
| `05-verification/acceptance.json` | Scenarios and expected results for checking the implementation |
| `tasks.md` and `06-tasks.json` | Tasks in dependency order, with links to the requirements and checks they cover |

**During design**, the agent checks whether a technically successful result would be useful, what happens if terms change while work is pending and how an operator could recover a missing result. The implementation plan should expose the most consequential uncertainty early, with safeguards in place before real use.

**Before you approve**, an independent reviewer looks for failures. Once the design is stable, a fresh builder tries to plan implementation from the files alone. You get the decision, trade-offs, links to the candidate and tasks, and a summary of what was checked and what remains uncertain. If your client can't provide separate contexts, or required checks are missing, the design stays in `DRAFT`.

**After you approve the design and tasks**, the agent marks the version `LOCKED` in `00-manifest.json`. Give the whole version folder to the implementer and start with `tasks.md`. Implementation and runtime testing happen separately.

To resume, point your agent at the project folder. Changes to a locked design go into a new version such as `v002/`. After implementation, ask for a `design-retro` with the signed revision and evidence of what changed.

## Further reading

[Design workflow](docs/workflow.md) · [Agent roles](docs/delegation.md) · [Handoff guide](docs/handoff.md) · [JSON schemas](schemas/) · [More example prompts](evals/pilots.md)

The harness includes skills from [production-system-design](https://github.com/Dankosik/production-system-design), [decompose-tasks](https://github.com/Dankosik/decompose-tasks), [production-postgres](https://github.com/Dankosik/production-postgres), and [production-clickhouse](https://github.com/Dankosik/production-clickhouse).

[MIT License](LICENSE)
