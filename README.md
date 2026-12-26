# system-design-harness

**Самодостаточный «кабинет системного архитектора» для AI-агентов (Claude Code, Codex, Antigravity) — 29 встроенных навыков, живой локальный Excalidraw и залоченный дизайн-пакет для кодинг-агентов.**

Агент в роли Principal Architect ведёт тебя через живое систем-дизайн интервью, рисует эволюционирующие схемы прямо в локальном браузере на **Excalidraw** (через готовые `@excalidraw/cli` + `mcp-excalidraw-server`, без самописного фронтенда и MCP), прогоняет слепое адверсарное ревью в чистом контексте и выдаёт **залоченный дизайн-пакет + граф вертикальных задач**, готовый для реализации (`implement-tasks`).

Все 29 навыков уже вшиты в `.agents/skills/` — репозиторий работает **сразу после `git clone`** без установки внешних паков.

## Что нужно для старта

- **Node.js >= 22** (и `npx`)
- Локальный браузер (**Chrome / Chromium / Edge / Firefox**) — используется `@excalidraw/cli` для точного измерения шрифтов и рендера PNG локально без облака

## Быстрый старт (60 секунд)

```sh
git clone <repo-url>
cd system-design-harness
make doctor                  # проверить node >= 22, @excalidraw/cli и статус доски
make board                   # поднять локальный Excalidraw и открыть http://127.0.0.1:3000
make install-excalidraw-skill # опционально: добавить excalidraw-skill для точечных правок канваса
```

Открой корень репозитория в **Claude Code**, **Codex** или **Antigravity**:
- **Claude Code / Antigravity:** подхватывают [CLAUDE.md](CLAUDE.md) → [AGENTS.md](AGENTS.md), [.mcp.json](.mcp.json) и `.agents/skills/`.
- **Codex:** подхватывает [AGENTS.md](AGENTS.md), [.codex/config.toml](.codex/config.toml), роли в [.codex/agents/](.codex/agents/) и `.agents/skills/`.

И начни диалог:
- *Greenfield:* «Хочу спроектировать сервис подписочного биллинга с триалами и вебхуками Stripe. Запускай сессию.»
- *Brownfield:* «Нужно добавить асинхронный экспорт отчётов в существующий сервис `/path/to/my-repo`. Сначала изучи репо, потом проектируем.»

Остановить локальный сервер Excalidraw после сессии: `make board-stop`.

## Встроенные навыки (29 штук в `.agents/skills/`)

### 10 навыков самого харнеса (+ сценарии проверки в `evals/`)

| Навык | Зона ответственности |
| :--- | :--- |
| `intake-and-grilling` | R0-триаж (`A/B/C`), 8 осей ASR без жаргона, Domain Discovery, аудит User Flows, ≥3 `Non-Goals`, 4-корзинный `ledger.md` и анти-сикофантия |
| `brownfield-discovery` | Read-only разведка живого репо до вопросов: `As-Is`, скрытые потребители, швы (seams), `Reuse Map`, Characterization Tests и Expand-Migrate-Contract |
| `live-whiteboard` | Живое рисование `F1–F5` через `@excalidraw/cli` (`diagram`, `mermaid`, `check --strict`, `render`) и `mcp-excalidraw-server`, визуальная грамматика и PNG ≤1568 px |
| `contract-first-design` | Машинно-валидируемые контракты `03-contracts/`: OpenAPI 3.1 (RFC 9457, `Idempotency-Key`), Protobuf, AsyncAPI, SQL DDL, таблицы разрешённых/запрещённых состояний и канонические payload |
| `security-and-tenancy` | Threat modeling на границах доверия `F1/F2`, AuthN/AuthZ, DB RLS, Pool/Bridge/Silo мультитенантность, PII/GDPR и негативные security-оракулы в `acceptance.json` |
| `operational-readiness` | Таблица Failure Model, инлайн-расчёт ресурсов NALSD («1 машина + 10x»), перекос нагрузки, SLIs/SLOs, static stability и грубая экономика инфры |
| `client-and-realtime-edges` | Граница Web/Mobile ↔ Backend: прямой API vs BFF, polling/SSE/WS + catch-up после разрыва, пагинация, optimistic UI, сессии/куки, presigned uploads и CDN-кэш |
| `ai-system-architecture` | Продакшн LLM/RAG/агенты: код vs модель/агент, eval-гейты, permission-aware RAG и свежесть индекса, prompt injection, HITL-подтверждение, квоты токенов/бюджета |
| `design-qa-and-handoff` | Сборка `Locked Design Package`, JSON-схемы пакета, DoR A–G, 3-слойное слепое ревью (`architecture-critic` + `review-verifier` + Scoped Re-Review) и R4 Fresh-Context Builder Check |
| `design-retro` *(user-invoked)* | Постмортем после дизайн-сессии или реализации задач: поиск корневой причины пробелов и минимальные предложения правок харнеса |

### 19 встроенных базовых навыков (из открытых MIT-репозиториев автора)

- **Распределённые системы и ревью** ([`production-system-design`](https://github.com/Dankosik/production-system-design)): `system-design`, `service-contract`, `architecture-review`
- **Декомпозиция задач** ([`decompose-tasks`](https://github.com/Dankosik/decompose-tasks)): `decompose-tasks`
- **PostgreSQL** ([`production-postgres`](https://github.com/Dankosik/production-postgres)): `postgres-schema`, `postgres-transaction`, `postgres-migration`, `postgres-query`, `postgres-jobs`, `postgres-routines`, `postgres-performance`, `postgres-review`
- **ClickHouse** ([`production-clickhouse`](https://github.com/Dankosik/production-clickhouse)): `clickhouse-model`, `clickhouse-ingest`, `clickhouse-query`, `clickhouse-views`, `clickhouse-change`, `clickhouse-performance`, `clickhouse-analytics-review`

## Как проходит сессия

| Раунд | Что делает агент | Что появляется на доске и на диске |
| :--- | :--- | :--- |
| **R0 — Scope & Flows** | Определяет архетип (`Compact / Distributed / Brownfield`). В brownfield сначала гоняет `codebase-scout` (`brownfield-discovery`). Проводит grilling (`intake-and-grilling`), обновляя `ledger.md`. | **F1:** System Context & User Journeys (система — чёрный ящик) |
| **R1 — Contracts & HLD** | Фиксирует single-writer владение, контракты (`contract-first-design`) и минимальный load-bearing HLD. Прогоняет 1–2 user flow шагами `①②③` и фиксирует ADR. | **F2:** Apps, Stores & Trust Zones<br>**F3:** Data Ownership & State Lifecycle |
| **R2 — Deep Dives** *(B/C)* | Разбирает 1–3 самых дорогих шва (`system-design`, `service-contract`, `security-and-tenancy`, `operational-readiness`, `client-and-realtime-edges`, `ai-system-architecture`, БД-навыки), чистит лишние коробки. | **F4a/b:** Sequence & Failure Traces с `COMMIT LINE` и `[! T/O / ACK LOST]` |
| **R3 — Blind Review & Lock** | По `design-qa-and-handoff` запускает `@excalidraw/cli check --strict`, рендерит чистые PNG (`<= 1568 px`) и прогоняет **слепого критика** в чистом контексте (для B/C — с `review-verifier`). После твоей подписи `v001` получает `LOCKED`. | Залоченный пакет в `projects/<YYYY-MM-DD>-<slug>/v001/` |
| **R4 — Builder Check & Tasks** | Запускает `task-decomposer` в **чистом контексте** поверх только залоченного `v001/` (тест полноты спеки по гейту бифуркации). | `06-tasks.json` + `tasks.md`, готовые для `implement-tasks` |

## Состав залоченного дизайн-пакета

Все проекты живут локально в `projects/<YYYY-MM-DD>-<slug>/vNNN/` (исключены из Git):

- `00-manifest.json` — статус (`DRAFT`/`LOCKED`), `locked_at`, архетип, индексы компонентов/контрактов/ADR/`reuse_map` и границы `Always / Ask / Never`
- `ledger.md` — 4-корзинный реестр (`Observed Facts`, `Hard Constraints & Non-Goals`, `Reversible Assumptions [Signpost + Hedging]`, `Blocking Unknowns`)
- `01-system-spec.md` — компактная спека (≤200 строк): сценарии `FR`/`INV`, таблицы разрешённых и запрещённых состояний, Failure Model, `MUST NOT`, рантайм-ограничения
- `02-architecture/` — исходники `specs/*.json` и `*.mmd`, скомпилированные `.excalidraw` и чистые PNG-фреймы `frames/*.png`
- `03-contracts/` — машинно-валидируемые контракты (`openapi.yaml`, `asyncapi.yaml`, `schema.sql` и канонические примеры payload)
- `04-adr/` — короткие императивные ADR (≤60 строк: `MUST/MUST NOT`, отброшенные альтернативы, `Reopen if`, `## Verify`)
- `05-verification/acceptance.json` — неизменяемые предикаты приёмки, включая негативные security/IDOR и idempotency-тесты
- `06-tasks.json` + `tasks.md` — вертикальный DAG задач для кодинг-агентов

## Инструкции оркестрации

- [AGENTS.md](AGENTS.md) — корневое ядро и роутер всех 29 навыков и ролей
- [docs/workflow.md](docs/workflow.md) — раунды, архетипы `A/B/C`, гейты и версионирование
- [docs/handoff.md](docs/handoff.md) — общий реестр файлов дизайн-пакета и Definition of Ready (блоки A–G)
- [docs/delegation.md](docs/delegation.md) — правила fresh-context делегирования и контракты ролей
- [evals/](evals/) — trigger & behavior evals для всех 10 навыков харнеса
