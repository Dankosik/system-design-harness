# system-design-harness

**«Кабинет системного архитектора» для AI-агентов (Claude Code, Codex, Antigravity).**

Агент в роли Principal Architect ведёт тебя через живое систем-дизайн интервью, рисует эволюционирующие схемы прямо в локальном браузере на **Excalidraw** (через готовые `@excalidraw/cli` + `mcp-excalidraw-server`, без самописного фронтенда и MCP), прогоняет слепое адверсарное ревью в чистом контексте и выдаёт **залоченный дизайн-пакет + граф вертикальных задач**, готовый для реализации кодинг-агентами (`implement-tasks`).

## Что нужно для старта

- **Node.js >= 22** (и `npx`)
- Локальный браузер (**Chrome / Chromium / Edge / Firefox**) — используется `@excalidraw/cli` для точного измерения шрифтов и рендера PNG локально без облака
- Рекомендуемые внешние скиллы (подключаются агентом по именам из роутера в [AGENTS.md](AGENTS.md)):
  - [`production-system-design`](https://github.com/Dankosik/production-system-design) (`system-design`, `service-contract`, `architecture-review`)
  - [`decompose-tasks`](https://github.com/Dankosik/decompose-tasks) (и [`implement-tasks`](https://github.com/Dankosik/implement-tasks) для последующей реализации в целевом репозитории)
  - По необходимости под стек данных: [`production-postgres`](https://github.com/Dankosik/production-postgres), [`production-clickhouse`](https://github.com/Dankosik/production-clickhouse)

## Быстрый старт (60 секунд)

```sh
cd /path/to/system-design-harness
make doctor                  # проверить node >= 22, @excalidraw/cli и статус доски
make board                   # поднять локальный Excalidraw и открыть http://127.0.0.1:3000
make install-excalidraw-skill # опционально: поставить excalidraw-skill в .agents/skills/
```

После этого открой корень репозитория в **Claude Code**, **Codex** или **Antigravity**:
- **Claude Code / Antigravity:** подхватывают [CLAUDE.md](CLAUDE.md) → [AGENTS.md](AGENTS.md) и [.mcp.json](.mcp.json).
- **Codex:** подхватывает [AGENTS.md](AGENTS.md), [.codex/config.toml](.codex/config.toml) и роли субагентов в [.codex/agents/](.codex/agents/).

И просто начни диалог:
- *Greenfield:* «Хочу спроектировать сервис подписочного биллинга с триалами и вебхуками Stripe. Запускай сессию.»
- *Brownfield:* «Нужно добавить асинхронный экспорт отчётов в существующий сервис `/path/to/my-repo`. Сначала изучи репо, потом проектируем.»

Остановить локальный сервер Excalidraw после сессии: `make board-stop`.

## Как проходит сессия

| Раунд | Что делает агент | Что появляется на доске и на диске |
| :--- | :--- | :--- |
| **R0 — Scope & Flows** | Определяет архетип (`Compact / Distributed / Brownfield`). В brownfield сначала гоняет read-only `codebase-scout`. Проводит короткий grilling по decision-reversing осям ASR (дефолт + цена отклонения, ≥3 `Non-Goals`), обновляя `ledger.md`. | **F1:** System Context & User Journeys (система — чёрный ящик) |
| **R1 — Contracts & HLD** | Фиксирует источники правды (single writer), контракты и рисует **минимальный load-bearing HLD** (монолит + 1 БД по умолчанию). Прогоняет 1–2 user flow шагами `①②③` и фиксирует ADR. | **F2:** Apps, Stores & Trust Zones<br>**F3:** Data Ownership & State Lifecycle |
| **R2 — Deep Dives** *(B/C)* | Разбирает 1–3 самых дорогих в переделке шва (идемпотентность, гонки, outbox, отказы, миграции), чистит лишние коробки. | **F4a/b:** Sequence & Failure Traces с `COMMIT LINE` и `[! T/O / ACK LOST]` |
| **R3 — Blind Review & Lock** | Запускает `@excalidraw/cli check --strict`, рендерит чистые PNG (`<= 1568 px`) и прогоняет **слепого критика** в чистом контексте (для B/C — с отдельным скептическим `review-verifier`). После твоей подписи версия `v001` получает `LOCKED`. | Залоченный пакет в `projects/<YYYY-MM-DD>-<slug>/v001/` |
| **R4 — Builder Check & Tasks** | Запускает `task-decomposer` в **чистом контексте** поверх только залоченного `v001/` (тест полноты спеки по гейту бифуркации). | `06-tasks.json` + `tasks.md`, готовые для `implement-tasks` |

## Состав залоченного дизайн-пакета

Все проекты живут локально в `projects/<YYYY-MM-DD>-<slug>/vNNN/` (исключены из Git):

- `00-manifest.json` — статус (`DRAFT`/`LOCKED`), архетип и матрица связей `Task → Contracts / ADRs / Reuse / Verify`
- `ledger.md` — 4-корзинный реестр (`Observed Facts`, `Hard Constraints & Non-Goals`, `Reversible Assumptions [Signpost + Hedging]`, `Blocking Unknowns`)
- `01-system-spec.md` — компактная спека (≤200 строк): сценарии, таблицы разрешённых и запрещённых состояний, матрица отказов, `MUST NOT`
- `02-architecture/` — исходники `specs/*.json` и `*.mmd`, скомпилированные `.excalidraw` и PNG-фреймы `frames/*.png`
- `03-contracts/` — машинно-валидируемые контракты (`openapi.yaml`, `asyncapi.yaml`, `schema.sql` и канонические примеры payload)
- `04-adr/` — короткие императивные ADR (`MUST/MUST NOT`, отброшенные альтернативы, `Reopen if`, `## Verify`)
- `05-verification/acceptance.json` — неизменяемые предикаты приёмки, включая негативные security/IDOR и idempotency-тесты
- `06-tasks.json` + `tasks.md` — вертикальный DAG задач для кодинг-агентов

## Инструкции и документация харнеса

- [AGENTS.md](AGENTS.md) — корневое ядро и роутер скиллов/ролей
- [docs/workflow.md](docs/workflow.md) — раунды, архетипы `A/B/C`, гейты и версионирование
- [docs/grilling.md](docs/grilling.md) — 8 осей ASR, протокол диалога, аудит user flows и 4-корзинный реестр
- [docs/whiteboard.md](docs/whiteboard.md) — визуальная грамматика `F1–F5` и пайплайн `@excalidraw/cli` + `mcp-excalidraw-server`
- [docs/handoff.md](docs/handoff.md) — состав дизайн-пакета, чеклист DoR, слепое ревью и Builder Check
- [docs/delegation.md](docs/delegation.md) — правила fresh-context делегирования и контракты ролей
