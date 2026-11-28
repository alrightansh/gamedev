# THORNWAKE — Project Status

**Last updated:** 2026-11-28
**Current phase:** Phase 1 — Gameplay Prototype
**Phase state:** Playable vertical slice built and automatically tested. **Not yet exit-ready:** needs human playtesting, real art and audio, and device performance checks (see "Remaining work").

## How to run

```
pnpm install
pnpm dev            # http://localhost:5173
pnpm check          # lint, typecheck, unit/integration tests, content validation
pnpm e2e            # browser tests (starts the dev server itself)
```

Development URL options: `?seed=N` fixed dungeon · `?arena=boss` start in the boss arena · `?skip` skip title and cutscenes · `?autopilot&speed=8` let the scripted bot play (dev builds only).

## Live build

Every push to this branch (or `main`) builds the client and publishes it to the `gh-pages` branch (`.github/workflows/pages.yml`). GitHub Pages must be switched on once by the repository owner: Settings → Pages → Source "Deploy from a branch" → `gh-pages` / root. Address: `https://alrightansh.github.io/gamedev/` (`?rig` shows the animation sheet). CI on GitHub passes as of the zod upgrade.

Since the report below: characters use a procedural 8-direction rig (idle, battle, run, attack) in place of static figures; phone layout and touch controls added (verified on emulated iPhones only, not on a device).

## Phase 1 report

### Work completed

| Milestone | State | Notes |
|---|---|---|
| M1.1 Repository skeleton | Done | pnpm + Turborepo, strict TypeScript, ESLint purity rules for simulation packages, CI workflow file |
| M1.2 Isometric rendering | Done (placeholder art) | Projection and inverse with tests; depth sorting; tall/low wall rule; occluding walls fade. Rooms are JSON grids, not Tiled; floors are batched, not baked |
| M1.3 Simulation core | Done | 30 Hz fixed step, fixed-point positions, seeded RNG substreams, snapshot/restore/hash, local host with interpolation |
| M1.4 Input and movement | Done | Keyboard/mouse, touch stick and buttons, bindings persisted. No rebinding screen yet; touch not tried on a real phone |
| M1.5 Combat fundamentals | Done | Data-driven ability timelines, combo chain, hit shapes, crits, armour, knockback, hit-stop, damage numbers |
| M1.6 Dodge, statuses, telegraphs | Done | I-frames, perfect-dodge event, input buffer, DoT snapshotting, stacking, ground telegraphs, zones |
| M1.7 Warden kit | Done | Strike chain, Dodge, Stand the Gate (guard + parry), Edrec's Reproach, The Oaken Ward, The Third Clause; Oath resource |
| M1.8 Briar-dead family | Done | Prickling, Thornhusk, Briar-hound, Tithe-bearer; attack tokens; flow-field pathing; one elite affix. No 60-actor performance test |
| M1.9 Tithe Road Catacombs | Done | 16 authored rooms, graph-then-layout generator, encounter budgets, hazards, sealing doors, secret room, lore chambers, waystone, minimap |
| M1.10 Boss: Brother-Sexton Hollin Marsh | Mostly done | Three phases, all six attacks, graves, adds, stagger, dialogue, death, headboard reveal. Missing: bell-ring secret, Tagged targeting, "fill the grave" act, higher-tier mechanics |
| M1.11 Polish and playtest | Partly done | Title, opening cutscene, boss introduction and death cutscenes, headboard reveal, end card, action-RPG HUD. Missing: settings screen, quality tiers, external playtest, `AUDIO_DIRECTION.md` |

Presentation added on request: an original dark-fantasy HUD in the action-RPG convention (life and Oath orbs, icon skill bar with cooldown sweeps, boss bar with phase gates and stagger meter, framed minimap, objective tracker) and in-engine cutscenes (letterbox, camera direction, narration, chapter and name cards, slow-motion boss death; skippable with Esc).

### Architecture changes

See `docs/adr/0009-phase-1-implementation-deviations.md`. In short: plain-struct entities, JSON room grids, 640×360 base view, JSON snapshots, four planned packages deferred until needed.

### Files created

`apps/game-client/`, `packages/{game-definitions,combat-engine,dungeon-gen,content-validation}/`, `content/`, `tests/e2e/`, `.github/workflows/ci.yml`, root tooling, `docs/technical/ROOM_AUTHORING.md`, `docs/adr/0009-*`.

### Tests executed and results

| Suite | Result |
|---|---|
| combat-engine (22) | Pass — determinism, snapshot/restore, wall safety, room sealing, dodge window, guard/parry, kit, telegraph rule, attack tokens, boss phases/gates/reset, full-dungeon clears on 3 seeds |
| dungeon-gen (25) | Pass — includes a 5,000-seed sweep with zero invalid layouts |
| content-validation (6) | Pass — shipped content valid; seeded errors are caught |
| game-client (9) | Pass — projection and input mapping |
| Browser e2e (5) | Pass — opening cutscene and movement; skip and boss introduction; bot reaches the boss; boss kill → headboard → end card; Node/Chromium hash parity |
| Lint, typecheck, production build | Pass |

CI now passes on GitHub (lint, typecheck, tests, content validation, build, audit, browser tests).

### Deviations from the boss acceptance criteria

- "A perfect-dodge bot takes zero damage in phase 1": the scripted bot never dies in phase 1 and is flawless on some seeds, but not all (it takes 0–16 damage per run). The test asserts that weaker statement. Every attack is individually avoidable.
- "Median solo clear 2–4 minutes, ≤ 3 attempts": not measured — needs human testers.

### Security implications

Client-only prototype with no network, accounts or persistence beyond key bindings in `localStorage`. The development hooks (`window.__tw`, autopilot, speed) exist only in dev builds. `pnpm audit` runs in CI.

### Known issues

1. All art and sound are procedural placeholders; nothing is final quality.
2. Combat balance is tuned by bot and by reasoning, not by people. Expect to retune after playtests.
3. Performance was only observed in a software-rendered headless browser (about 30–40 FPS there, which is not representative). No measurement on real desktop or mobile hardware.
4. Cutscene zoom is non-integer, so pixels soften slightly during camera moves.
5. Enemy pathing uses a flow field without smoothing; enemies can bunch at corners.
6. Bundle is about 1.8 MB (435 KB gzipped), mostly Phaser; no code-splitting yet.
7. Phase 0 known issues (continuity ledger merges, cross-document read-through) are still open.

### Remaining work for Phase 1 exit

- Human playtest (≥ 5 people) and a combat-feel verdict.
- Real art for the Warden, four enemies, the boss and one tileset; audio direction document and first sounds.
- Performance capture on a mid-range desktop and phone; 60-actor stress test.
- Settings screen (audio, bindings, quality), the boss's remaining secrets, Tiled import if wanted.

### Infrastructure costs and dependencies

Still none. Runtime dependencies: Phaser 3, React 18, Zod. Dev: Vite, Vitest, Playwright, ESLint, Turborepo.

---

## Phase 0 report

### Work completed

All sixteen Phase 0 documents exist as first complete drafts (about 13,000 lines), plus a spoiler-complete canon core, eight ADRs and the project reference.

| Document | Location | Lines |
|---|---|---|
| Master Design Document | `docs/MASTER_DESIGN_DOCUMENT.md` | 183 |
| Canon Core (source of truth) | `docs/creative/CANON_CORE.md` | 199 |
| World Bible | `docs/creative/WORLD_BIBLE.md` | 960 |
| Cosmology | `docs/creative/COSMOLOGY.md` | 666 |
| Historical Timeline | `docs/creative/HISTORICAL_TIMELINE.md` | 426 |
| Factions and Religions | `docs/creative/FACTIONS_AND_RELIGIONS.md` | 866 |
| Character Bible | `docs/creative/CHARACTER_BIBLE.md` | 1,112 |
| Boss Bible | `docs/creative/BOSS_BIBLE.md` | 1,761 |
| Quest Architecture | `docs/creative/QUEST_ARCHITECTURE.md` | 1,320 |
| Narrative Continuity | `docs/creative/NARRATIVE_CONTINUITY.md` | 569 |
| Technical Architecture | `docs/technical/TECHNICAL_ARCHITECTURE.md` | 940 |
| Security Architecture | `docs/technical/SECURITY_ARCHITECTURE.md` | 516 |
| Account Architecture | `docs/technical/ACCOUNT_ARCHITECTURE.md` | 653 |
| Database Design | `docs/technical/DATABASE_DESIGN.md` | 1,329 |
| Monetization Strategy | `docs/business/MONETIZATION_STRATEGY.md` | 511 |
| Live Operations Plan | `docs/business/LIVE_OPERATIONS_PLAN.md` | 539 |
| Development Roadmap | `docs/DEVELOPMENT_ROADMAP.md` | 343 |
| ADRs 0001–0008 | `docs/adr/` | — |

Content totals: 5 historical ages (121 dated events), 7 living + 2 lost civilizations, 10 belief systems, 13 factions with a relationship matrix, 4 full protagonist dossiers, 6 regional bosses, 12 secondary bosses, 20 elites, 5 story antagonists, 1 overarching antagonist, 34 Age I main quests, 37 side quests.

### Architecture changes

None in code (none exists). Decisions recorded as ADRs 0001–0008, all "Proposed" until Phase 0 is approved.

### Files created or modified

Everything under `docs/`, plus `CLAUDE.md`, `README.md` and this file. The original one-line `README.md` was replaced.

### Tests executed and results

None — there is no code. Cross-document consistency was checked by hand for the items listed under "Reconciled" below; no automated lore validation exists yet (planned: `packages/content-validation`).

### Security implications

No runtime surface yet. Security posture is design-only (`SECURITY_ARCHITECTURE.md`). No credentials, keys or third-party integrations exist in the repository.

### Reconciled during the continuity pass

- Dregan's mother is **Ysra Vosk** in all documents.
- Aldric IV crowned **1,159 YC**.
- Attributes are **Might, Grace, Resolve, Insight**; the Warden's resource is **Oath**.
- Difficulty tiers are **Wake, Thorned, Overgrown, Quieted, Unrecorded**.
- `flag.a1.tobren_fate` = `freed | rooted | given_to_wood | mercy` (quest architecture owns the values).
- Content id prefixes `loc.`, `enc.`, `jrn.`, `rt.` accepted into the canon core.

### Known issues

1. **Not yet fully cross-checked.** The documents were drafted in parallel against the canon core. The specific conflicts above were fixed, but a line-by-line read of every document against every other has not been done. Expect small disagreements in minor names, ages and dates.
2. The boss bible introduces 18 `flag.*` ids and several boss ids (`boss.crayle`, `boss.marr`, `boss.seraphine`, `boss.abbot_of_no_name`, `boss.remembered.<class>`, `boss.kernel`) that are not yet in the quest decision register or the continuity noun registry. Boss-bible flags lack the `a1.` namespace used by the quest document.
3. Each lore document ends with a "Names introduced" list; these have not been merged into the single registry in `NARRATIVE_CONTINUITY.md`.
4. The year-one season sketch in the live-ops plan names seasonal bosses that have not gone through the continuity process.
5. Timeline and factions documents came in slightly under their target length; they are complete but tabular.
6. `AUDIO_DIRECTION.md` and detailed art asset standards are summarised inside the technical architecture and scheduled as Phase 1 deliverables, not written as standalone documents.
7. Legal items (minimum age, data retention, tax, trademark clearance of the title) are flagged in the documents and are undecided.

### Remaining work before Phase 1

- Owner review of `CANON_CORE.md` and the five open decisions in the master design document (§12).
- Full continuity read-through; merge name lists and flags into the continuity ledger; bump to Canon v0.2.
- Accept or amend ADRs 0001–0008.

### Infrastructure costs and dependencies

Current cost: none. Planned tiers are estimated in `TECHNICAL_ARCHITECTURE.md` (rough estimates only: local development about $0–15/month, rising with each stage). No external services are provisioned.

## Next phase

**Phase 2 — Account and Backend Foundation**, after Phase 1 exit criteria are met and the owner gives a continue / iterate / revise verdict on combat.

## Phase log

| Date | Phase | Event |
|---|---|---|
| 2026-11-28 | 0 | Repository audited (empty apart from README). Canon v0.1 and all Phase 0 documents drafted. |
| 2026-11-28 | 0 → 1 | Phase 0 approved by owner. Phase 1 vertical slice built; HUD and cutscenes reworked at owner's request. |
