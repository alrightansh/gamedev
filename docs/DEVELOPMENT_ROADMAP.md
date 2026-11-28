# THORNWAKE — Development Roadmap

> **Status:** Plan v0.1 (Phase 0, awaiting approval). This is a plan, not a record: nothing listed here is built unless `PROJECT_STATUS.md` says so.
> **No calendar dates.** Work is sized relatively (**S** ≈ days, **M** ≈ 1–2 weeks, **L** ≈ 3–6 weeks, **XL** ≈ 2+ months of focused effort) under the assumptions below. Sizes are estimates and will be revised from actuals after each phase.

## 0. Assumptions and rules

**Team assumption:** a solo developer or very small team working with AI assistance; no dedicated artists or composers on staff (art and audio are commissioned or produced part-time against the specs in `technical/TECHNICAL_ARCHITECTURE.md` §10). If the team grows, phases 4–6 parallelise; phases 1–3 do not.

**Rules that apply to every phase** (brief Part XXI):

1. Phases run in order. A phase starts only when its **entry criteria** are met and ends only when every **exit criterion** is demonstrably true.
2. The game is runnable at the end of every milestone (`pnpm dev` works; CI is green).
3. No feature is reported complete without automated tests at the appropriate layer.
4. Nothing is faked: no simulated auth, multiplayer or payments presented as real.
5. Architecture changes require an ADR; `PROJECT_STATUS.md` is updated at every milestone.
6. Scope added mid-phase displaces something else or waits for the next phase.

### Definition of done (any milestone)

- [ ] Code merged with lint, typecheck, unit/integration tests and content validation green in CI.
- [ ] New behaviour covered by deterministic tests; no flaky test left unquarantined-and-ticketed.
- [ ] No new hardcoded secrets, titles or proper nouns in code.
- [ ] Docs updated: `PROJECT_STATUS.md`, relevant architecture doc, ADR if a decision changed.
- [ ] Performance budgets (architecture §11) not regressed, or regression recorded as a known issue with an owner.
- [ ] Security implications considered and noted in the milestone report.
- [ ] Runnable locally from a clean clone using documented commands.

### Phase report template (required at the end of every phase)

```markdown
# Phase N Report — <title>
1. Work completed
2. Architecture changes (with ADR links)
3. Files created or modified (by area)
4. Tests executed (suites, counts, how to run)
5. Test results (pass/fail, coverage notes, known flaky tests)
6. Security implications (new attack surface, controls added, open items)
7. Known issues (severity, workaround, owner)
8. Remaining work (carried over, newly discovered)
9. Infrastructure costs and dependencies (services added, current monthly estimate, third-party limits)
```

### Launch scope (what "1.0" means)

- **Story:** Age I — *The Awakening*, chapters 1–7 (`creative/CANON_CORE.md` §10), with its conclusion and hooks into Age II.
- **Regions:** Emberwick (hub), the Briarmarch, the Sibbelwood, the Saltwrit Mere.
- **Classes:** Warden, Druid, Ravager, Necromancer — each with class introduction, class-variant dialogue and the Age I portion of their personal questline.
- **Bosses:** regional primaries 1–3, the Age I secondary bosses, Edmund Crayle as finale; the Age I elite roster.
- **Systems:** 1–4 player co-op, accounts, persistence, loot/affixes/legendaries, crafting and enchanting (basic), skill trees, difficulty tiers with new mechanics, faction reputation for Age I factions, journal (the Ledger), lore discovery.
- **Commercial:** cosmetic store, supporter membership and season framework *built and tested*; activation is a separate owner decision after legal review.

Ages II–V are post-launch expansions and are **not** part of this roadmap's exit.

### Cut-line (what may slip past launch, in the order it would be cut)

1. Rewarded advertisements (abstraction stays; no provider).
2. Group leaderboards.
3. Enchanting (crafting stays).
4. Third region (Saltwrit Mere) ships as the first post-launch update; Age I then concludes with a reduced chapter 6 told in the hub. *This is the largest lever and requires owner sign-off and a continuity amendment.*
5. Public matchmaking (private parties and invite codes stay).
6. Passkeys in the account portal UI (Keycloak support remains configurable later).
7. Touch controls polish beyond "playable" (desktop is the primary target).
8. Highest difficulty tier.
9. Season pass at launch (framework remains).

**Never cut:** server authority, transactional persistence, account security baseline, content validation, the four classes, the first two regions, the Age I ending.

---

## Phase 0 — Creative and Technical Foundation · size **L**

**Goal:** a coherent canon and an implementable architecture, approved before any game code.

**Deliverables:** `MASTER_DESIGN_DOCUMENT.md`, `creative/` (`CANON_CORE`, `WORLD_BIBLE`, `COSMOLOGY`, `HISTORICAL_TIMELINE`, `FACTIONS_AND_RELIGIONS`, `CHARACTER_BIBLE`, `BOSS_BIBLE`, `QUEST_ARCHITECTURE`, `NARRATIVE_CONTINUITY`), `technical/` (`TECHNICAL_ARCHITECTURE`, `SECURITY_ARCHITECTURE`, `ACCOUNT_ARCHITECTURE`, `DATABASE_DESIGN`), `business/` (`MONETIZATION_STRATEGY`, `LIVE_OPERATIONS_PLAN`), this roadmap, `adr/0001–0008`, `PROJECT_STATUS.md`, `CLAUDE.md`.

**Out of scope:** any game, server or infrastructure code; asset production; provider accounts.

**Entry:** project brief received; repository audited.

**Exit criteria:**
- [ ] All listed documents exist and cross-reference without contradiction (names, ids, dates checked against `CANON_CORE.md`).
- [ ] Every ADR has status *Accepted* or an explicit open question.
- [ ] Owner has reviewed and approved the creative foundation and the technical baseline (recorded in `PROJECT_STATUS.md`).
- [ ] Phase 1 milestone list accepted.

**Risks:** over-designing beyond what the prototype can validate → keep Phase 1 small and let it correct the documents.

---

## Phase 1 — Gameplay Prototype · size **XL**

**Goal:** prove the core loop is fun: one class, one enemy family, one dungeon, one boss — polished enough to judge combat feel.

**Scope:** **Warden** (Ser Maelis Corvane) · **Briar-dead** family (Pricklings, Thornhusks, Briar-hounds, Tithe-bearers) · **Tithe Road Catacombs** · boss **Brother-Sexton Hollin Marsh**. Single-player, fully client-side (`LocalSimHost`), but all rules live in `packages/combat-engine` so the server adopts them unchanged in Phase 3 (ADR-0003).

**Out of scope:** accounts, any backend, persistence beyond `localStorage` for settings, multiplayer, loot/inventory systems (a placeholder drop is allowed in M1.9), other classes, quests beyond the scripted opening beat, monetization.

**Entry:** Phase 0 exit met.

### Milestones (strictly ordered; each ends runnable and green)

| ID | Milestone | Deliverable | Verified by | Size |
|---|---|---|---|---|
| **M1.1** | Repository skeleton | pnpm + Turborepo monorepo; shared tsconfig/eslint/vitest presets; `apps/game-client` (Vite + React shell + empty Phaser canvas); empty `packages/*` with dependency-rule lint; CI stage 1 (lint, typecheck, unit) | CI green on a trivial test; `pnpm dev` shows a title screen | S |
| **M1.2** | Isometric rendering | Hand-authored test room from Tiled export; projection + inverse projection; layered rendering; baked floor; depth sorting with wall columns; pixel-perfect integer scaling and camera | Unit tests for projection round-trip; visual snapshot of the fixed room | M |
| **M1.3** | Simulation core | `combat-engine`: fixed 30 Hz step, fixed-point transforms, seeded RNG substreams, ECS stores, movement + wall/actor collision, snapshot/restore/hash; `LocalSimHost`; render interpolation | Golden-replay hash test; Node vs Chromium parity test; property tests (no entity in wall) | M |
| **M1.4** | Input and character movement | Intent frames; keyboard/mouse adapter; touch adapter (virtual stick, buttons); rebinding; placeholder Warden sprite moving and facing 8 directions with run/idle | Unit tests for mapper; manual feel check on desktop + one phone | S |
| **M1.5** | Combat fundamentals | Ability timeline system; basic attack combo; hitboxes; damage pipeline with crits; health, death; hit-stop, knockback, damage numbers; one enemy (Prickling) with approach/attack AI and pathing | Unit tests for damage pipeline and cast state machine; scripted-bot test "Warden kills 5 Pricklings" | M |
| **M1.6** | Dodge, cooldowns, statuses, telegraphs | Dodge with i-frames and perfect-dodge event; cooldowns/charges/resource; status system with DoT snapshotting (`thornrot`, `stagger`, `slow`, `bleed`, `fortified`); telegraph entities and rendering; input buffering | Tests: i-frame window exact to the tick; stacking rules; telegraph minimum windup validator | M |
| **M1.7** | Warden kit | Data-defined Warden: basic chain + 4 abilities + 1 passive (Oathcraft resource "resolve"); HUD in React (health, resolve, cooldowns); final-quality Warden sprite set per architecture §10.2 or approved placeholder | Content schema validation of the class file; bot test using each ability | M |
| **M1.8** | Briar-dead family | Thornhusk (bruiser), Briar-hound (flanker), Tithe-bearer (caster with telegraphed zone) added as data; group attack tokens; threat; object pooling; one elite affix | AI unit tests; performance test: 60 actors at 60 FPS on Desktop-mid | M |
| **M1.9** | Tithe Road Catacombs | `dungeon-gen`: room definitions (≥ 12 rooms incl. combat, elite, treasure, secret, lore, hazard, rest, boss arena), graph-then-layout, encounter budget tables, hazards (`briar_patch`, `open_grave`), doors, room activation; minimap; one lore chamber discovery; placeholder treasure drop | Seed sweep (≥ 5,000 seeds) with zero unreachable layouts; fixed-seed visual snapshot | L |
| **M1.10** | Boss: Brother-Sexton Hollin Marsh | Authored arena; 3-phase state machine per `creative/BOSS_BIBLE.md`; combat dialogue events; boss HUD; adaptive music layers (placeholder audio acceptable, hooks final); death sequence revealing the player's grave (scripted beat) | Boss scenario tests: transitions at thresholds, enrage, every attack avoidable by scripted dodge, deterministic kill replay | L |
| **M1.11** | Slice polish and playtest | Title → class intro text → dungeon → boss → end card; settings (audio, bindings, quality tier); quality-tier auto-detect; difficulty pass; bug bash; external playtest (≥ 5 people) with a short feedback form; `AUDIO_DIRECTION.md` written | Playwright smoke: launch, move, kill, reach boss on fixed seed; perf capture on Desktop-mid and Mobile-mid | M |

**Exit criteria:**
- [ ] A new player can complete the dungeon and boss start-to-finish in the browser with keyboard/mouse, and can play it (not necessarily comfortably) on touch.
- [ ] 60 FPS sustained on Desktop-mid in the heaviest room; ≥ 30 FPS on Mobile-mid.
- [ ] All combat rules reside in `combat-engine` with no Phaser/DOM imports (lint-enforced) and deterministic replay + parity tests pass.
- [ ] Enemies, abilities, statuses, rooms, encounter tables and the boss are content files that pass schema validation.
- [ ] Playtest verdict recorded; owner decides *continue / iterate on combat / revise design*.

**Dependencies:** room authoring tool (Tiled); at least placeholder art for Warden, four enemies, one tileset, one boss.
**Risks:** combat feel not good enough (mitigate: M1.5–M1.6 are playable early; iterate there before content); art bottleneck (placeholder-first); isometric depth bugs (wall-column rule, snapshots).

---

## Phase 2 — Account and Backend Foundation · size **L**

**Goal:** real identity and durable persistence, with no gameplay regressions.

**Deliverables:** `infrastructure/docker` dev stack (PostgreSQL, Keycloak with realm-as-code, mail-catcher, proxy); `apps/platform-api` skeleton with modules `bff`, `account`, `player`, `character`; Drizzle migrations and per-module roles; registration, login, logout, email verification, password reset via Keycloak; BFF cookie sessions; account-portal v1 (profile, display name, sessions list/revoke, linked providers, MFA/passkey entry points as Keycloak supports them); character create/list/delete; game client gated by login and loading the selected character; security baseline (headers, CORS, CSRF, rate limits, audit events) per `technical/SECURITY_ARCHITECTURE.md`; CI stages 2–4 for the backend.

**Out of scope:** multiplayer; server-side combat; inventory beyond schema stubs; payments; admin portal (CLI/scripts only); social login in production (configured and tested in dev/staging with test apps).

**Entry:** Phase 1 exit met and owner chose *continue*.

**Exit criteria:**
- [ ] E2E steps 1–4 and 12 of the 13-step scenario pass in CI against an ephemeral stack.
- [ ] No access or refresh token is readable by browser JavaScript (automated check).
- [ ] Authorization matrix tests: a user cannot read or modify another account's characters; unverified email cannot create characters.
- [ ] Session revocation takes effect within the documented bound.
- [ ] Migrations apply from empty and roll forward on a populated database; down/rollback strategy documented and tested for the latest migration.
- [ ] Dependency and secret scanning run in CI with no unresolved high-severity findings.
- [ ] The Phase 1 dungeon still plays, now behind login, with character identity loaded from the API.

**Dependencies:** `ACCOUNT_ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `SECURITY_ARCHITECTURE.md` approved; a transactional email provider for staging (mail-catcher locally).
**Risks:** Keycloak configuration complexity (realm-as-code, Testcontainers); BFF/cookie subtleties across origins (decide domain layout first; ADR-0006).

---

## Phase 3 — Multiplayer · size **XL**

**Goal:** the Phase 1 dungeon played by 1–4 players on an authoritative server, with progression that survives disconnects.

**Deliverables:** `apps/game-server` (Colyseus) with `PartyRoom` and `DungeonRoom`; session tickets (issue/redeem); `NetSimHost` with movement/dodge prediction, reconciliation and remote interpolation; server-side dungeon generation and layout sync; co-op scaling for encounters and the Sexton; private parties and invite codes; party leadership and transfer; reconnection window; disconnection handling; personal loot rolled server-side (minimal item set); run-result handoff with idempotent commit in platform-api (`inventory` module v0, currency ledger v0); input validation/rate limiting; headless load bots; multiplayer integration tests and two-browser Playwright suite; latency simulation in tests.

**Out of scope:** public matchmaking (design ready, build if time permits — otherwise Phase 6); other classes; full item/affix system; quests beyond a single stub quest used for E2E step 10; Redis and multi-node scaling unless load tests demand it.

**Entry:** Phase 2 exit met.

**Exit criteria:**
- [ ] Full 13-step E2E scenario passes in CI using two independent browser contexts (step 9 with basic equip, step 10 with the stub quest).
- [ ] Forged-client tests: a modified client cannot change damage, hp, loot or position beyond movement rules; replayed/expired tickets are rejected; duplicate run results do not duplicate rewards.
- [ ] Reconnection within the window restores the player mid-fight; after expiry, earned rewards persist.
- [ ] Combat rated acceptable at 100 ms simulated RTT and playable at 200 ms in a structured playtest.
- [ ] Load test: target room count per vCPU (architecture §11.4) measured and recorded; budgets revised from data.
- [ ] Killing the game-server process mid-run loses no committed rewards and at most the progress since the last checkpoint.

**Dependencies:** combat-engine determinism from Phase 1; tickets and persistence from Phase 2.
**Risks:** netcode feel (R3) — schedule the first networked movement test in the first week of the phase; hidden non-determinism (parity CI); scope creep into matchmaking.

---

## Phase 4 — RPG Systems · size **XL**

**Goal:** the long-term character game: four classes, builds, loot and crafting.

**Deliverables:** Druid, Ravager, Necromancer kits (data + art + any new effect types, e.g. summons, shapeshift, fury); attributes and derived-stat pipeline complete; skill trees and passives with respec; equipment slots; item rarities, affix tiers, legendary effects (initial set ≥ 20 with tests); loot tables and drop-rate tooling (simulator CLI producing distribution reports); inventory and stash with transactional moves; crafting and enchanting (recipes, materials, currency sinks); levelling curve and XP; vendors; difficulty tiers I–III with tier mechanics; inventory/character UI in React; balance spreadsheet → `content/balance` pipeline.

**Out of scope:** story content; regions beyond the prototype dungeon plus one test arena per class; trading between players (not planned for launch); cosmetics.

**Entry:** Phase 3 exit met.

**Exit criteria:**
- [ ] All four classes complete the Tithe Road Catacombs solo and in mixed parties at tiers I–III (bot scenarios + playtest).
- [ ] Inventory, equip, craft, enchant and currency operations are transactional and covered by integration tests including concurrency and duplication attempts.
- [ ] Loot simulator confirms drop distributions match design within tolerance over ≥ 1M rolls.
- [ ] Every legendary effect and class ability has a deterministic test.
- [ ] Two same-class characters in one party function correctly (Echo rule).
- [ ] Performance budgets hold with a 4-player party of the most effect-heavy builds.

**Dependencies:** class designs in `creative/CHARACTER_BIBLE.md`; art for three more classes.
**Risks:** balance complexity (start with fewer affixes/legendaries, expand by data); art volume (R5); summon-heavy Necromancer vs actor budget (cap and merge summons).

---

## Phase 5 — Narrative Implementation · size **XL**

**Goal:** Age I chapters 1–4 playable as a story — the hub, the Briarmarch and the systems that carry narrative.

**Deliverables:** `narrative-engine` complete (quests, dialogue, conditions, decisions, consequence flags, faction reputation, NPC relations); `narrative` module in platform-api as sole writer of narrative state; content-validation narrative checks (architecture §9.4) required in CI; Emberwick hub with NPCs, vendors and the Ledger (journal in Orrin's hand); dialogue UI with class variants; lore discovery and codex; main quests `mq.a1.01–04`; class introductions and first personal-quest steps for all four; faction intro questlines (Wakeful, Canopy chaplaincy, Tally-House factor, Greenoath dissenter, Briar-Sworn penitent); Briarmarch dungeons with narrative hooks; bosses Gate-Thorn and the Rooted King; Briarmarch elites; boss combat dialogue with class-specific lines; party decision flow; continuity ledger entries for everything shipped.

**Out of scope:** Sibbelwood and Saltwrit Mere content (Phase 6); Ages II–V; voice acting; localisation beyond pipeline readiness.

**Entry:** Phase 4 exit met; quest and dialogue scripts for chapters 1–4 written and continuity-checked.

**Exit criteria:**
- [ ] Chapters 1–4 completable by each class, solo and in a mixed party, with no quest able to reset or double-complete across reconnects (automated).
- [ ] Narrative validator reports zero errors: no missing dialogue, broken references, unreachable states, impossible prerequisites, missing rewards or contradictory canon facts.
- [ ] Every main-quest stage is completable by every class (validator rule + playthrough matrix).
- [ ] Branch coverage tests exercise each decision outcome and assert the recorded consequences.
- [ ] Narrative review sign-off against `CANON_CORE.md`; no open mystery resolved without an amendment.

**Dependencies:** `creative/QUEST_ARCHITECTURE.md`, `BOSS_BIBLE.md`; writing capacity.
**Risks:** writing volume (prioritise the main spine and one strong side quest per zone); party decision edge cases (keep per-player decision records); spoilers leaking through client bundles (R13).

---

## Phase 6 — Content Expansion · size **XL**

**Goal:** complete the launch campaign and give it an endgame.

**Deliverables:** the Sibbelwood (chapter 5: Tarnwatch Hart with spare outcome, Grove-Mother Maedra, Leaf-Given Host, the Thousand-Leaf Choir, the Unspoken Glade); the Saltwrit Mere (chapter 6: the Undrowned, the Auditor of Tides, the Brimming; memory-salt purchase of the player's death memory per class); chapter 7 finale (Great Tithe, Edmund Crayle, Tobren decision, Ledger coda); remaining Age I elites; personal questlines through their Age I endpoints; faction reputation tracks and rewards; world events; endgame v1 — difficulty tiers IV+, named boss hunts, rare/legendary collection log, achievements, seasonal content framework (`events`/`seasons` definitions, scheduler, feature flags, manifest activation and rollback), group leaderboards (cut-line item), public matchmaking (if deferred from Phase 3).

**Out of scope:** Age II regions; store and payments; admin portal UI (scheduler driven by CLI/config until Phase 8).

**Entry:** Phase 5 exit met.

**Exit criteria:**
- [ ] Age I is completable end-to-end by all four classes with all main-quest branches tested.
- [ ] Each region has ≥ 1 procedural dungeon passing seed sweeps, its bosses passing boss scenario tests, and its narrative hooks validated.
- [ ] A test event can be scheduled, activated, observed in a run and rolled back on staging without a deploy.
- [ ] A content version can be activated and rolled back on staging with players in-flight unaffected.
- [ ] Higher tiers introduce at least one new mechanic each (not only stat scaling), verified by design review.
- [ ] First-time campaign length and endgame loop measured in playtests and recorded.

**Dependencies:** art/audio for two regions and ~10 bosses; continuity ledger discipline.
**Risks:** largest content phase — apply the cut-line early rather than late; region three is the designated lever.

---

## Phase 7 — Commercial Systems · size **L**

**Goal:** monetization that is cosmetic-only, verifiable and switchable — built and proven in test mode.

**Deliverables:** cosmetic definitions and rendering hooks (appearance layers, spell FX variants, portal effects, profile decorations); cosmetic inventory and loadouts; store UI; `commerce` module — hosted checkout sessions, signature-verified webhooks, idempotent processing, purchase history, entitlements, refunds and chargebacks, subscription lifecycle for supporter membership; season pass tracks (free/premium) on the Phase 6 season framework; advertising abstraction with a null provider (rewarded-ad flow testable with a fake provider); privacy-conscious analytics pipeline and dashboards for the metrics in `business/MONETIZATION_STRATEGY.md`; consent management; clear purchase disclosure UI.

**Out of scope:** activating real payments or any ad provider in production (requires separate owner approval, legal/tax review and provider compliance checks); regional pricing beyond a default set; gifting.

**Entry:** Phase 6 exit met; `MONETIZATION_STRATEGY.md` approved; payment provider test account available (configuration supplied by the owner — never committed).

**Exit criteria:**
- [ ] No purchase path can grant an entitlement from a client message alone (tests: forged success redirect, forged/unsigned webhook, replayed webhook, out-of-order events).
- [ ] Refund and subscription cancellation correctly revoke or expire entitlements in provider test mode.
- [ ] Automated check: no cosmetic or entitlement modifies any combat stat or drop rate.
- [ ] Reconciliation job matches provider test-mode records to the internal ledger with zero unexplained differences.
- [ ] Analytics events contain no unnecessary personal data (schema-reviewed) and respect consent.
- [ ] Production flags for payments and ads are **off** and demonstrably cannot be enabled without the audited admin action.

**Risks:** legal/tax complexity (engage advice before activation, not after); trust damage from aggressive placement (strategy doc constraints are exit criteria, not suggestions).

---

## Phase 8 — Administration and Live Operations · size **L**

**Goal:** operate the game safely without touching the database by hand.

**Deliverables:** `apps/admin-portal` on a separate origin with staff SSO + mandatory MFA and role-based permissions (Super Administrator, Security Administrator, Game Operations, Narrative Editor, Content Manager, Customer Support, Analytics Viewer); player lookup; suspension and recovery support flows; player reports queue and moderation actions; item-grant with reason + approval and full audit; quest-state inspection (read-only, with narrowly scoped repair actions); content version activation/rollback; event scheduling UI; loot configuration via content versions (never live edits); economy monitoring dashboards; purchase history and reconciliation views; server health, error and security-log views; release checklist tooling; immutable audit trail for every sensitive action; runbooks (incident, rollback, data restore, account takeover).

**Out of scope:** unrestricted data editing (explicitly never); in-portal content authoring beyond activation/scheduling (content is authored in the repo and validated in CI).

**Entry:** Phase 7 exit met.

**Exit criteria:**
- [ ] Permission matrix tests: every admin endpoint denies every role not explicitly allowed; ordinary player tokens are rejected at the network and application layers.
- [ ] Every sensitive action produces an audit event that cannot be altered or deleted through any application path (tested).
- [ ] Dual-control actions (item grants above threshold, entitlement grants, bans) cannot be completed by a single account.
- [ ] Backup restore rehearsal performed on staging and timed; results recorded.
- [ ] Runbooks exercised in a tabletop incident drill.

**Risks:** admin tooling becoming a privileged backdoor (least privilege, separate origin, audit, dual control — see `SECURITY_ARCHITECTURE.md`).

---

## Phase 9 — Public Beta · size **L** (plus fix time proportional to findings)

**Goal:** prove the product under real players before calling it launched.

**Activities and deliverables:** closed beta → open beta staged by invite waves; load testing to the launch concurrency target with bots plus real players; multiplayer soak tests; independent security review / penetration test and remediation; gameplay balancing from telemetry and feedback; full narrative review and proofreading; payment testing end-to-end in provider test mode, then a limited live pilot **only if approved**; browser compatibility matrix (Chrome, Firefox, Safari, Edge — current and previous; iOS Safari, Android Chrome); performance optimisation against budgets; accessibility pass (remappable controls, text scaling, colour-blind-safe telegraphs, reduced motion/flash); legal readiness (terms, privacy policy, age rating considerations, trademark/domain/store-name clearance for the working title); support processes; launch checklist and rollback plan.

**Out of scope:** new features; Age II content.

**Entry:** Phase 8 exit met; staging and production environments provisioned at tier T2.

**Exit criteria:**
- [ ] Load test sustains the agreed launch concurrency with tick p95 and API latency within budget; capacity plan and cost estimate updated from measurements.
- [ ] No open critical or high security findings; mediums have owners and dates.
- [ ] Crash-free session rate, reconnect success rate and run-completion rate meet targets agreed at phase start.
- [ ] Compatibility matrix passes on all listed browsers.
- [ ] Beta retention and feedback reviewed; owner makes an explicit **go / no-go** launch decision.
- [ ] Title clearance complete or the configurable title changed.
- [ ] Wipe policy for beta data decided and communicated before the first wave.

**Risks:** discovering fundamental issues late (mitigated by playtests in Phases 1, 3, 4, 6); cost spike during open beta (invite waves, tier triggers).

---

## Cross-phase tracks

| Track | Runs through | Notes |
|---|---|---|
| Art and audio production | Phases 1–6 | Always one phase ahead of need; placeholder-first; licensing register kept current |
| Writing and continuity | Phases 0–6, then live | Scripts continuity-checked before implementation; ledger updated with every content merge |
| Security | Every phase | Threat-model review at the start of Phases 2, 3, 7, 8; dependency scanning continuous |
| Performance | Every phase | Budgets checked in CI from M1.8; device tests each phase |
| Documentation | Every phase | `PROJECT_STATUS.md` per milestone; ADR per decision; phase report at each exit |

## Dependency summary

```mermaid
flowchart LR
    P0[0 Foundation] --> P1[1 Prototype]
    P1 --> P2[2 Accounts + backend]
    P2 --> P3[3 Multiplayer]
    P3 --> P4[4 RPG systems]
    P4 --> P5[5 Narrative]
    P5 --> P6[6 Content expansion]
    P6 --> P7[7 Commercial]
    P7 --> P8[8 Admin + live ops]
    P8 --> P9[9 Public beta]
    P1 -. combat-engine reused .-> P3
    P2 -. persistence, tickets .-> P3
    P6 -. season/event framework .-> P7
    P6 -. content activation .-> P8
```

Limited overlap is acceptable only where it does not weaken an exit criterion: art/writing for the next phase; Phase 8's audit-log foundation (built in Phase 2); Phase 7's cosmetic rendering hooks (may start during Phase 6).

## After launch

Post-launch work follows `business/LIVE_OPERATIONS_PLAN.md`: monthly content updates and seasonal updates built on the Phase 6 framework, then narrative expansions for Ages II–V, each planned as its own small roadmap (design → continuity check → content → validation → staging → activation) without committing to a cadence the team cannot sustain.
