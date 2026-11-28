# THORNWAKE — Project Reference

Working title **THORNWAKE: The Age of the Unrooted** — a free-to-play, browser-based, isometric dark-fantasy action RPG with 1–4 player online co-op. The title is a working name: keep it configurable (`GAME_TITLE` / content data), never hardcode it.

## Current state

**Phase 1 — Gameplay Prototype.** A playable single-player slice exists: Warden, Briar-dead enemies, the Tithe Road Catacombs, boss Brother-Sexton Hollin Marsh, with HUD and in-engine cutscenes. Art and sound are procedural placeholders. No backend, accounts or multiplayer yet. Live status: `PROJECT_STATUS.md`.

## Commands

`pnpm dev` (game at :5173) · `pnpm check` (lint, typecheck, tests, content validation) · `pnpm e2e` (browser tests) · `pnpm build`.
Dev URL options: `?seed=N`, `?arena=boss`, `?skip`, `?autopilot&speed=8`.

## Code map

| Path | What |
|---|---|
| `packages/game-definitions` | Zod schemas for all content, cross-reference checks, the `DungeonLayout` contract |
| `packages/combat-engine` | Deterministic 30 Hz simulation (no DOM, no clock, no `Math.random`); `src/testing` has arenas and scripted bots |
| `packages/dungeon-gen` | Seeded graph-then-layout dungeon generator and layout validator |
| `packages/content-validation` | Disk loader and `validate` CLI |
| `apps/game-client` | Phaser scene (`src/game`), React HUD/cutscenes/screens (`src/ui`), placeholder art (`textures.ts`) |
| `content/` | All game data and display text as JSON; no proper nouns in code |
| `tests/e2e` | Playwright tests |

## Document map

| Area | File |
|---|---|
| Overview | `docs/MASTER_DESIGN_DOCUMENT.md`, `docs/DEVELOPMENT_ROADMAP.md`, `PROJECT_STATUS.md` |
| Canon (spoiler-complete source of truth) | `docs/creative/CANON_CORE.md` |
| Lore | `docs/creative/WORLD_BIBLE.md`, `COSMOLOGY.md`, `HISTORICAL_TIMELINE.md`, `FACTIONS_AND_RELIGIONS.md` |
| Characters & bosses | `docs/creative/CHARACTER_BIBLE.md`, `BOSS_BIBLE.md` |
| Narrative systems | `docs/creative/QUEST_ARCHITECTURE.md`, `NARRATIVE_CONTINUITY.md` |
| Engineering | `docs/technical/TECHNICAL_ARCHITECTURE.md`, `SECURITY_ARCHITECTURE.md`, `ACCOUNT_ARCHITECTURE.md`, `DATABASE_DESIGN.md` |
| Business | `docs/business/MONETIZATION_STRATEGY.md`, `LIVE_OPERATIONS_PLAN.md` |
| Decisions | `docs/adr/` (one file per architectural decision; 0009 lists Phase 1 deviations) |
| Room authoring | `docs/technical/ROOM_AUTHORING.md` |

## Working rules

1. Inspect before changing; never delete or replace files without understanding them.
2. Work in the phases of `docs/DEVELOPMENT_ROADMAP.md`. Keep the game runnable after every milestone.
3. `CANON_CORE.md` wins any lore conflict. New story content requires an entry in the continuity ledger (`NARRATIVE_CONTINUITY.md`). Never resolve an "open mystery" casually.
4. Never claim a feature exists that does not. Never fake authentication, multiplayer or payments.
5. Server is authoritative. Clients send inputs, never damage, loot, currency, roles or ownership.
6. No hardcoded credentials. No real payment or ad provider integration without explicit owner approval.
7. Run tests after every significant change; prefer deterministic (seeded) tests.
   Presentation follows action-RPG genre conventions with THORNWAKE's own look; do not copy another game's artwork, layout or names.
8. Update `PROJECT_STATUS.md` and add an ADR whenever architecture changes.
9. Content (quests, dialogue, enemies, loot, events) is data, validated by schema — not scattered through code.
10. Commits: plain messages, no AI co-author or attribution lines.

## Technical baseline (decided in Phase 0; details in `docs/technical/`)

- **Monorepo:** pnpm workspaces + Turborepo, TypeScript strict everywhere. Layout: `apps/` (game-client, account-portal, admin-portal, game-server, platform-api), `packages/` (shared-types, config, game-definitions, combat-engine, dungeon-gen, narrative-engine, content-validation, ui-components), `content/`, `assets/`, `infrastructure/`, `docs/`.
- **Client:** Phaser 3 + Vite; React for all out-of-game UI (menus, portals). Isometric 2.5D, 16-bit pixel art. Keyboard/mouse, gamepad-ready, touch.
- **Simulation:** `packages/combat-engine` is a deterministic, framework-free TypeScript simulation shared by client (prediction, solo prototype) and server (authority).
- **Game server:** Node.js + Colyseus; one room per dungeon instance; server-authoritative; Redis for presence/matchmaking only when scaling beyond one node.
- **Platform API:** one modular monolith (Fastify) with hard module boundaries — bff, account, player, character, inventory, narrative, commerce, liveops, analytics, admin — each owning its own PostgreSQL schema and DB role. Split into services only when load or team size justifies it.
- **Identity:** Keycloak (OIDC / OAuth 2.0). Authorization-code + PKCE. Web apps use a backend-for-frontend so tokens stay in HttpOnly, Secure, SameSite cookies; refresh tokens never reach browser JavaScript. Game-server join uses a short-lived, single-use session ticket.
- **Data:** PostgreSQL 16, SQL migrations via Drizzle (drizzle-kit), UUIDv7 keys, append-only ledgers for currency/items/audit. Static definitions (content) are separate from player-owned instances.
- **Content validation:** Zod schemas + a `content-validation` CLI run in CI.
- **Testing:** Vitest (unit/integration), Playwright (end-to-end, including two-browser multiplayer).
- **Payments (Phase 7, not before):** Stripe-style hosted checkout, signed webhooks, idempotent entitlement grants. Cosmetic-only; no pay-to-win.
- **Ops:** Docker Compose for dev; dev/staging/production environments; GitHub Actions CI. Start on the smallest infrastructure that works.

## Glossary (minimum to read the lore docs)

**The Still** — what was before the world. **Thirn** — the World Tree's true name. **The Quick** — life/magic sap. **The Grain** — the Tree's heartwood, memory of the dead. **The Briar** — the Tree's hunger (vivid thorn corruption). **The Hush** — the Still's return (pale erasing corruption). **The Unrooted** — severed, deathless people, including every player character. **The Thornwake** — the night it began, 1,186 YC; the present is 1,187 YC.
