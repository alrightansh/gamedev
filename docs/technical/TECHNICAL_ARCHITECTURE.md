# THORNWAKE — Technical Architecture

> **Status:** Design v0.1 (Phase 0, awaiting approval). **Nothing in this document is implemented.** Every statement describes intended design; verbs such as "is", "runs" and "validates" mean "will, once built".
> **Owners of adjacent detail:** security controls → `SECURITY_ARCHITECTURE.md`; identity, accounts and sessions → `ACCOUNT_ARCHITECTURE.md`; schemas, tables and migrations → `DATABASE_DESIGN.md`; phasing → `../DEVELOPMENT_ROADMAP.md`; decisions → `../adr/`.
> The game title and all proper nouns are content/config values (`GAME_TITLE`, content data). No code may hardcode them.

---

## 1. Goals, constraints and principles

### 1.1 Goals

| # | Goal | Measured by |
|---|---|---|
| G1 | Responsive, skill-based real-time combat in a browser | Input-to-visual latency ≤ 50 ms locally; 60 FPS budget (§11) |
| G2 | Fair 1–4 player co-op | Server-authoritative simulation; clients send inputs only |
| G3 | Years of content without code rewrites | Content is validated data; new quests/enemies/loot/events ship as content manifests |
| G4 | Durable, tamper-resistant progression | Transactional, append-only ledgers; idempotent grants (see `DATABASE_DESIGN.md`) |
| G5 | Low starting cost | Entire stack runs on one small host until real demand exists (§15) |
| G6 | Maintainable by a very small team | One language (TypeScript), one repo, few moving parts |

### 1.2 Hard constraints (from the brief and `CLAUDE.md`)

- Phaser 3 + TypeScript + Vite for the game; React for all out-of-game UI.
- Node.js + Colyseus game server; PostgreSQL 16; Redis only where necessary.
- Keycloak for identity (OIDC, authorization code + PKCE, backend-for-frontend).
- One modular-monolith platform API (Fastify), not a fleet of microservices.
- Clients are never trusted with damage, loot, currency, roles or ownership.

### 1.3 Design principles

1. **One simulation, two hosts.** The combat rules live in a framework-free deterministic package that runs unchanged in the browser (solo prototype, prediction) and on the server (authority). See ADR-0003.
2. **Data over code.** Enemies, abilities, items, rooms, quests, dialogue and events are data validated by schema. Code implements *mechanics*; content selects and parameterises them. See ADR-0008.
3. **Boundaries before services.** Modules have explicit interfaces, owners and database roles from day one; they become separate processes only when load or team size demands. See ADR-0005.
4. **Boring, replaceable infrastructure.** Containers, Postgres, a reverse proxy, a CDN. Nothing that cannot be run on a laptop with `docker compose up`.
5. **Deterministic tests first.** Anything involving randomness takes an injected seeded RNG and an injected clock.

---

## 2. System context

```mermaid
flowchart LR
    player([Player<br/>browser: desktop / mobile])
    admin([Staff<br/>ops, support, narrative])
    subgraph thornwake [THORNWAKE platform]
        sys[Game client, portals,<br/>game server, platform API]
    end
    idp[(Keycloak<br/>identity provider)]
    social[Google / Discord<br/>OAuth providers]
    mail[Transactional email<br/>provider]
    pay[Payment provider<br/>hosted checkout — Phase 7]
    ads[Ad provider<br/>behind abstraction — Phase 7]
    cdn[CDN / object storage<br/>static assets + content]
    obs[Error tracking /<br/>metrics / logs]

    player -->|HTTPS, WSS| sys
    admin -->|HTTPS, MFA| sys
    sys <-->|OIDC| idp
    idp <--> social
    idp --> mail
    sys -.->|signed webhooks| pay
    sys -.-> ads
    player -->|HTTPS| cdn
    sys --> obs
```

Dotted edges are designed-for but disabled until Phase 7 and explicit owner approval.

## 3. Containers

```mermaid
flowchart TB
    subgraph browser [Browser]
        gc[game-client<br/>Phaser 3 + React shell]
        ap[account-portal<br/>React SPA]
        adp[admin-portal<br/>React SPA]
    end

    subgraph edge [Edge]
        rp[Reverse proxy / TLS<br/>Caddy]
        cdn[CDN: static bundles,<br/>atlases, audio, content manifests]
    end

    subgraph app [Application tier]
        api[platform-api — Fastify<br/>modules: bff · account · player · character ·<br/>inventory · narrative · commerce · liveops · admin]
        gs[game-server — Colyseus<br/>LobbyRoom · PartyRoom · DungeonRoom]
        kc[Keycloak]
        wk[worker — same image as platform-api<br/>outbox, jobs, scheduled events]
    end

    subgraph data [Data tier]
        pg[(PostgreSQL 16<br/>schema per module)]
        kcdb[(PostgreSQL<br/>Keycloak database)]
        rd[(Redis<br/>optional: presence, rate limits)]
    end

    gc -->|HTTPS cookie session| rp
    ap --> rp
    adp --> rp
    gc -->|WSS + session ticket| rp
    gc --> cdn
    rp --> api
    rp --> gs
    rp --> kc
    api <-->|OIDC, admin API| kc
    gs -->|mTLS/service token<br/>internal HTTP| api
    api --> pg
    wk --> pg
    kc --> kcdb
    api -.-> rd
    gs -.-> rd
```

| Container | Runtime | Responsibility | Scales by |
|---|---|---|---|
| `game-client` | Browser | Rendering, input, prediction, HUD, menus | CDN |
| `account-portal` | Browser | Registration hand-off, profile, security settings, purchases history | CDN |
| `admin-portal` | Browser, separate origin, staff-only | Support, content activation, audit views | CDN + network restriction |
| `platform-api` | Node 22 LTS, Fastify | Everything persistent: accounts, characters, inventory, quest state, commerce, admin; also the BFF that holds OIDC tokens server-side | Stateless horizontal |
| `worker` | Same image, different entrypoint | Outbox dispatch, scheduled events, reconciliation, data-export jobs | Single instance with advisory-lock leader |
| `game-server` | Node 22 LTS, Colyseus | Real-time rooms; authoritative combat; emits *run results* to platform-api | Process per core; Redis presence when > 1 node |
| `keycloak` | Official image | Credentials, MFA, passkeys, social login, sessions | Rarely needs more than one node pre-launch |
| PostgreSQL | Managed or container | System of record | Vertical first |
| Redis | Container | Presence/matchmaking across nodes, rate-limit counters | Introduced only in Phase 3+ if required |

**Trust boundaries:** browser ↔ edge (untrusted); game-server ↔ platform-api (authenticated service-to-service, narrow internal API); platform-api modules ↔ PostgreSQL (one DB role per module, least privilege). Details in `SECURITY_ARCHITECTURE.md`.

---

## 4. Repository layout

Adapted from the brief's Part XIX. The brief's separate `services/*` are **modules inside `apps/platform-api`** (ADR-0005); the brief's `identity-integration` is the `bff` module plus `infrastructure/keycloak`.

```
/
├─ apps/
│  ├─ game-client/        Phaser 3 game + React shell (Vite)
│  ├─ account-portal/     React SPA: account dashboard (Vite)
│  ├─ admin-portal/       React SPA: staff tools (Vite, separate origin)
│  ├─ game-server/        Colyseus rooms, matchmaking, authoritative sim host
│  └─ platform-api/       Fastify modular monolith (+ worker entrypoint)
│     └─ src/modules/     bff, account, player, character, inventory,
│                         narrative, commerce, liveops, analytics, admin
├─ packages/
│  ├─ shared-types/       IDs, DTOs, network message schemas, enums
│  ├─ game-definitions/   Zod schemas for all content + typed loaders
│  ├─ combat-engine/      Deterministic simulation (no DOM, no Node APIs)
│  ├─ dungeon-gen/        Deterministic procedural dungeon generator
│  ├─ narrative-engine/   Quest state machine, dialogue runner, conditions
│  ├─ content-validation/ CLI: schema + cross-reference + reachability checks
│  ├─ ui-components/      Shared React components and design tokens
│  └─ config/             Shared tsconfig, eslint, vitest presets
├─ content/               Authoring source of truth for game data (JSON/YAML/MD)
│  ├─ regions/ enemies/ bosses/ abilities/ items/ affixes/ loot/
│  ├─ rooms/ dungeons/ quests/ dialogue/ lore/ factions/ characters/
│  ├─ seasons/ events/ strings/
│  └─ manifest.json       Content version + compatibility range
├─ assets/
│  ├─ source/             Aseprite/PSD/DAW sources (Git LFS)
│  ├─ sprites/ tilesets/ audio/ ui/   Export inputs for the atlas build
│  └─ LICENSES.csv        Licensing register (§10.6)
├─ infrastructure/
│  ├─ docker/             Dockerfiles, compose files
│  ├─ database/           Drizzle migrations, roles, seed scripts
│  ├─ keycloak/           Realm export (no secrets), themes
│  ├─ deployment/         Environment definitions, proxy config
│  └─ monitoring/         Dashboards, alert rules
├─ tools/                 atlas-build, content packer, load-test bots
├─ tests/e2e/             Playwright suites (incl. two-browser multiplayer)
└─ docs/
```

### 4.1 Package purposes and dependency rules

| Package | Purpose | May depend on | Must never depend on |
|---|---|---|---|
| `shared-types` | Branded ID types, network message Zod schemas, DTOs | `zod` only | anything else in the repo |
| `game-definitions` | Content schemas (Zod), inferred types, loader that turns a content bundle into frozen lookup tables | `shared-types` | Phaser, Node APIs, DB |
| `combat-engine` | The simulation | `shared-types`, `game-definitions` (types + loaded tables) | Phaser, React, Colyseus, DOM, `Date`, `Math.random`, I/O |
| `dungeon-gen` | Seed → dungeon layout | `shared-types`, `game-definitions` | same as combat-engine |
| `narrative-engine` | Pure quest/dialogue evaluation | `shared-types`, `game-definitions` | DB, network, Phaser |
| `content-validation` | CLI and library | `game-definitions`, `narrative-engine`, `dungeon-gen` | apps |
| `ui-components` | React components | `shared-types` | Phaser, API clients |
| apps | Composition roots | any package | **other apps** |

Enforced by ESLint `no-restricted-imports` / dependency-cruiser in CI. A rule violation fails the build. `combat-engine`, `dungeon-gen` and `narrative-engine` additionally lint-ban `Math.random`, `Date.now`, `performance.now`, `setTimeout` and floating global state.

---

## 5. Game client

### 5.1 Composition

```
index.html
└─ React root (shell)
   ├─ <Router>: Title · CharacterSelect · Hub menus · Settings · Store (Phase 7)
   ├─ <GameCanvas>  mounts exactly one Phaser.Game
   └─ <Hud>         React overlay: health, cooldowns, party frames, Ledger, inventory
```

- **React owns** everything that is a form, list or menu, and the in-game HUD overlay (DOM above the canvas, `pointer-events` gated).
- **Phaser owns** the world: tiles, actors, projectiles, telegraphs, particles, camera, world-space text (damage numbers).
- **Bridge:** a typed event bus + a small external store (Zustand) with selector subscriptions. The game writes HUD-relevant state at most 10 Hz (cooldowns interpolate client-side); React never reaches into Phaser objects. Commands from React to the game (use item, open portal) go through the same input-intent pipeline as key presses. See ADR-0002.

### 5.2 Phaser scenes

| Scene | Role |
|---|---|
| `BootScene` | Minimal preload (logo, loading bar), device capability probe, config fetch |
| `PreloadScene` | Loads the atlas/audio *pack* for the target region; progress → React |
| `HubScene` | Emberwick: non-combat movement, NPC interaction, party gathering |
| `DungeonScene` | Combat instance; hosts the `SimHost` (local or networked) |
| `FxScene` | Additive overlay: screen-space weather, vignette, Briar/Hush post effects |
| `DebugScene` | Dev-only: collision, nav grid, sim/render delta, net graphs |

`DungeonScene` contains no rules. It owns a `SimHost` interface with two implementations:

- `LocalSimHost` — runs `combat-engine` in the page (Phase 1 solo prototype; also used for offline tests).
- `NetSimHost` — Phase 3: sends inputs to the Colyseus room, runs a predicted copy of the local player, applies authoritative snapshots.

Both expose the same `getRenderState(alpha)` and `pushIntent(intent)`. Swapping hosts is the entire single-player → multiplayer migration on the client.

### 5.3 Grid, coordinates and isometric projection

- **World model is a square grid** in *world units* (1 unit = 1 tile edge). The simulation knows nothing about isometry.
- **Projection** (classic 2:1 dimetric): `screenX = (wx − wy) × 32`, `screenY = (wx + wy) × 16 − wz × 32`. Tile diamond footprint: **64×32 px**. Inverse projection maps pointer → world on the ground plane.
- **Internal render resolution:** 480×270 base, integer-scaled (×2 to ×8) to the viewport with letterboxing; `pixelArt: true`, `roundPixels: true`. Camera position snapped to whole source pixels after smoothing to avoid shimmer.
- **Layers per room:** `floor` (static, baked to a RenderTexture per chunk), `floorDecal`, `telegraph` (ground-plane shapes), `actors` (depth-sorted), `overhead` (arches, canopy; fade when occluding the player), `fx`, `worldUI`.

### 5.4 Depth sorting

- Sort key for anything in `actors`: `depth = (wx + wy) × 1000 + wz × 10 + bias`. Assigned once per frame from interpolated world position.
- Walls and tall props are split into per-tile column sprites so a single key per sprite is always correct; no multi-tile sprite participates in sorting.
- Static props set depth once. Only moving actors and projectiles update depth each frame.
- Occlusion: actors behind `overhead`/tall wall sprites get a silhouette pass (pre-rendered outline frame) so the player is never lost.

### 5.5 Input abstraction

```
Device adapters ──► InputMapper ──► Intent frame ──► SimHost.pushIntent()
 keyboard+mouse      (rebindable)    { seq, move:{x,y}, aim:{x,y},
 gamepad                              buttons: bitfield, tick }
 touch
```

- **Intent frame** is the only thing the simulation (and, later, the server) ever receives. `move` and `aim` are quantised unit vectors (int8 ×2 each); `buttons` is a bitfield: `basic`, `dodge`, `ability1..4`, `interact`, `potion`.
- **Keyboard/mouse:** WASD move (screen-relative, converted to world axes), mouse aim, LMB basic, Space dodge, Q/E/R/F abilities, 1 potion. All rebindable; bindings stored locally and (Phase 2) in profile settings.
- **Touch:** left virtual stick (move), right-side ability cluster with drag-to-aim; auto-aim assist toward nearest valid target within a cone when no aim drag is active. UI scales by safe-area and DPR.
- **Gamepad:** same mapper, twin-stick. Not a Phase 1 deliverable but the abstraction must not preclude it.
- Input buffering: an action pressed within 120 ms before it becomes legal is queued (one slot). This lives in the engine, not the client, so prediction and authority agree.

### 5.6 Asset loading

- Assets ship as **packs**: `core` (UI, player classes, common FX), one per region, one per boss. Each pack = one or more texture atlases + audio sprite + a JSON pack manifest with content hashes.
- `core` loads at boot; region pack on entering the region; boss pack is prefetched when the party enters the dungeon's penultimate depth.
- All files are content-hashed and served `Cache-Control: immutable`; `index.html` and manifests are `no-cache`.
- Texture format: PNG (indexed where possible) at launch; WebP lossless evaluated later. Audio: Ogg/Opus primary, AAC/M4A fallback for Safari.

### 5.7 Object pooling and frame hygiene

- Pools (Phaser `Group` with `maxSize` and `createCallback`) for: projectiles, hit sparks, damage numbers, telegraph shapes, loot drops, particles emitters, enemy view objects per archetype.
- Simulation entities and view objects are separate: an entity despawn returns its view to the pool; no `destroy()` during a room.
- Zero per-frame allocation target in `update()` paths: reuse vectors, avoid closures and array spreads in hot loops. A dev-only allocation sampler flags regressions.
- Particle budget: global cap (default 600 live particles desktop / 250 mobile), with per-effect priority; low-priority emitters are thinned first. Quality tiers: `low | medium | high`, auto-selected from a 3-second frame-time probe, user-overridable.

---

## 6. Combat engine (`packages/combat-engine`)

### 6.1 Shape

```ts
createSim(defs: LoadedDefinitions, init: SimInit): Sim
sim.step(inputs: ReadonlyMap<EntityId, IntentFrame>): void   // advances exactly one tick
sim.snapshot(): SimSnapshot        // serialisable full state
sim.restore(s: SimSnapshot): void
sim.drainEvents(): SimEvent[]      // hits, deaths, loot rolls, phase changes, sfx cues
sim.hash(): number                 // state checksum for determinism tests
```

- **Fixed timestep: 30 Hz** (`TICK_MS = 33.333…`, tracked as integer tick count). Rendering interpolates between the last two sim states with `alpha`.
- **No wall clock.** All durations in content are authored in milliseconds and converted to ticks at load (`ceil(ms / TICK_MS)`).
- **Deterministic RNG:** PCG32 (or xoshiro128**) with *named substreams* derived from the run seed: `combat`, `loot`, `ai`, `spawn`. A consumer in one stream cannot perturb another, so adding a cosmetic roll never changes loot.
- **Numeric determinism:** positions and velocities use fixed-point integers (1/256 world unit); damage and stats use integers (basis points for percentages). No trig at runtime — directions come from a 256-entry lookup table. This keeps client prediction and server authority bit-identical across JS engines; determinism is a *test and prediction* aid, not a lockstep netcode requirement.
- **Iteration order** is by ascending `EntityId` everywhere; no `Map`/`Set` iteration whose order depends on insertion from non-deterministic sources.

### 6.2 Entity/component model

A light ECS: entities are integer ids; components are plain structs in typed stores; systems are ordered functions.

| Component | Contents |
|---|---|
| `Transform` | position (fixed-point), facing index, z |
| `Body` | radius, mass class, collision layer/mask |
| `Mover` | desired velocity, speed stat, knockback impulse, root/slow flags |
| `Health` | hp, maxHp, shield, invulnerableUntilTick |
| `Stats` | base attributes + computed derived stats (dirty-flagged) |
| `Abilities` | slots → ability id, cooldown-ready tick, charges, cast state |
| `StatusBag` | active status instances (id, stacks, expiresTick, sourceId, snapshot values) |
| `Team` | faction for targeting (`players`, `hostile`, `neutral`) |
| `AIState` | behaviour id, current node, blackboard, threat table |
| `BossState` | phase index, phase timers, enrage tick, scripted-sequence cursor |
| `Hitbox` | transient shape, owner, payload, already-hit set, lifetime |
| `Telegraph` | shape, windup ticks, owner, linked hitbox def |
| `Projectile` | velocity, pierce, lifetime, payload |
| `LootSource` | loot table id, level, rolled flag |
| `PlayerLink` | player slot, last processed input seq |

**System order per tick:** `Input → AI → AbilityCast → Movement → Collision → Telegraph → Hitbox/Projectile → Damage → Status → Death/Loot → BossPhase → Cleanup → EventFlush`.

### 6.3 Abilities (data-driven)

An ability definition is a timeline of *effects*; code implements effect types, content composes them.

```jsonc
{
  "id": "ability.warden.shield_bash",
  "cooldownMs": 6000, "cost": { "resource": "resolve", "amount": 20 },
  "cast": { "windupMs": 150, "activeMs": 100, "recoveryMs": 250,
            "movementLock": "windup+active", "cancelWindow": "recovery:dodge" },
  "effects": [
    { "atMs": 150, "type": "hitbox", "shape": { "kind": "cone", "range": 1.8, "angleDeg": 90 },
      "damage": { "scale": [["attackPower", 1.4]], "type": "physical" },
      "apply": [{ "status": "status.stagger", "durationMs": 1200 }],
      "knockback": 2.0 }
  ],
  "tags": ["melee", "control"]
}
```

Effect types at launch: `hitbox`, `projectile`, `telegraphedHitbox`, `dash`, `applyStatus`, `heal`, `shield`, `summon`, `spawnZone`, `modifyResource`, `teleport`, `emitEvent`. Shapes: `circle`, `cone`, `rect`, `line`, `ring`.

- **Basic attacks** are abilities with zero cooldown and a combo chain (`next` id + chain window).
- **Cooldowns** store the ready tick; cooldown-reduction is applied when the cooldown starts (snapshotted), never retroactively.
- **Cast state machine:** `idle → windup → active → recovery → idle`, with declared cancel windows. Dodge may cancel recovery by default; abilities opt in to more.

### 6.4 Dodge

- Dodge is an ability with special handling: fixed distance dash (default 3.0 units over 9 ticks), **i-frames on ticks 1–6**, 1 charge (talents can add), ~900 ms recharge, small recovery.
- I-frames set `Health.invulnerableUntilTick`; damage and hostile status application check it. Ground zones entered *after* i-frames end still apply.
- Collision during dodge: passes through actors, blocked by walls; ends early on wall contact.
- A "perfect dodge" event is emitted when a hit would have landed during i-frames (hooks for talents, legendary effects and feedback).

### 6.5 Damage pipeline

```
base = Σ(stat × scale) + flat
→ × (1 + increased%)                       (additive bucket)
→ × Π(more multipliers)                    (multiplicative bucket)
→ crit? × critMultiplier                   (roll on `combat` stream; chance capped by content)
→ mitigation: armour (physical) / resistance (typed), both diminishing-return curves
→ × vulnerability / damage-taken modifiers
→ shield absorb → hp
→ on-hit triggers (status application, leech, legendary procs — depth-limited to 2)
```

Damage types: `physical`, `thorn` (Briar), `hush`, `tide`, `ember`, `grain` (necromantic). Typed damage exists so regions demand different defences rather than bigger numbers. All curve constants live in `content/balance/*.json`.

### 6.6 Status effects and damage-over-time

- Definition: `id`, `kind` (`buff | debuff | control | dot | aura`), `stacking` (`refresh | stack(max) | independent | strongest`), `durationMs`, `tickEveryMs`, stat modifiers, per-tick effects, `tags`, `dispelType`.
- **DoT snapshotting:** damage per tick is computed when applied (from the applier's stats at that moment) and stored on the instance. Refresh re-snapshots. This is deterministic and resists stat-swap abuse.
- **Control diminishing returns:** hard control on bosses is converted to a `stagger` meter; on elites, repeated stuns within 10 s have halved then zero duration.
- Launch status set: `bleed`, `thornrot` (Briar DoT, stacking), `hushed` (silence + cooldown slow), `stagger`, `stun`, `root`, `slow`, `vulnerable`, `fortified`, `haste`, `oathbound` (Warden), `frenzy` (Ravager), `marked`, `burning`.

### 6.7 Telegraphs

Every enemy attack that can deal more than a trivial hit is authored as a `telegraphedHitbox`: a ground shape visible for `windupMs` (minimum 350 ms for elites, 500 ms for boss heavy attacks at base difficulty), then a hitbox. The telegraph is a sim entity, so the server and all clients agree on its timing; the client only chooses how to draw it (fill sweep, Briar-red vs Hush-white palette). Higher difficulty tiers may shorten windups within authored bounds and add *new* patterns — never invisible attacks.

### 6.8 Enemy AI

- Behaviour is a small data-described state machine per archetype (`idle → alert → approach → attackSelect → attack → recover → reposition`), with archetype parameters (preferred range, aggression, leash, group role).
- Attack selection is weighted by range, cooldown and group tokens (limit of simultaneous melee attackers per player keeps fights readable).
- Pathing: grid A* with string-pulling on the room nav grid; flow-field toward players for swarms (Pricklings). Recomputed at most every 6 ticks per agent, staggered by entity id.
- Threat: per-enemy table; damage and taunts add, distance decays. Deterministic tie-break by entity id.

### 6.9 Boss phase state machines

```jsonc
{
  "id": "boss.sexton",
  "phases": [
    { "id": "p1_digging", "until": { "hpBelowPct": 65 },
      "pattern": { "kind": "weighted", "moves": ["spade_sweep", "grave_toss", "summon_pricklings"] } },
    { "id": "p2_open_graves", "onEnter": ["invuln:1500", "script:collapse_floor", "dlg:sexton_p2"],
      "until": { "hpBelowPct": 30 },
      "pattern": { "kind": "sequence", "moves": ["lantern_swing", "grave_toss", "briar_burst", "spade_sweep"] },
      "arena": { "enableHazards": ["open_grave"] } },
    { "id": "p3_last_rites", "onEnter": ["script:lantern_out", "dlg:sexton_p3"],
      "pattern": { "kind": "weighted", "moves": ["frenzied_dig", "briar_burst", "grave_toss_triple"] },
      "enrageAfterMs": 180000 }
  ]
}
```

- Transitions: hp thresholds, timers, add deaths, scripted flags. Transitions are evaluated at a safe point (never mid-cast unless `interrupting: true`).
- Phase `onEnter` actions come from a fixed vocabulary (`invuln`, `script`, `dlg`, `spawn`, `arena`, `music`). `script:*` ids resolve to registered engine routines; content cannot inject code.
- Combat dialogue is an emitted `SimEvent` carrying a dialogue id; the client resolves text (and class-specific variants) through the narrative engine.
- Co-op scaling: boss hp and stagger scale per player by content-defined curves; mechanics that require N targets declare `minPlayers` and substitute solo variants.

### 6.10 Attributes, items, affixes, legendary effects

- **Primary attributes:** `might`, `finesse`, `resolve`, `insight`. **Derived stats** computed from attributes + gear + passives + statuses through a single modifier pipeline: `(base + Σflat) × (1 + Σincreased) × Π(more)`, per stat key.
- **Modifier** = `{ stat, op: flat|increased|more, value, condition? }`. Everything — affixes, passives, skill-tree nodes, statuses, set bonuses — is a list of modifiers plus optional *triggers*.
- **Affixes:** definition has `tiers[]` with level gates and roll ranges, `slotMask`, `group` (one per group per item), `weight`. An item instance stores the affix id, tier and the rolled integer — never a derived stat.
- **Legendary effects:** `trigger` (`onHit`, `onCrit`, `onDodge`, `onPerfectDodge`, `onKill`, `onStatusApplied`, `onAbilityUsed{tag}`, `everyMs`) + `conditions` + `effects` (same vocabulary as abilities) + internal cooldown. A small set of *bespoke* effects may register an engine hook by id; each must have a deterministic test.
- **Skill trees and passives:** nodes are modifier lists or ability unlock/augment references. Respec is a platform-api operation; the engine only receives the resolved build.
- The engine receives a fully **resolved loadout** from the host (client in Phase 1; platform-api via game-server from Phase 3). It never reads inventories.

---

## 7. Procedural dungeon generation (`packages/dungeon-gen`)

### 7.1 Inputs and outputs

`generate(dungeonDef, seed, tier, partySize) → DungeonLayout` — pure and deterministic. The same inputs always produce the same layout on client and server; in multiplayer only the server generates and the layout is sent to clients.

### 7.2 Modular room definitions

A room is authored once (Tiled → exported JSON, validated) and reused:

```jsonc
{
  "id": "room.catacomb.ossuary_hall_a",
  "tileset": "tileset.tithe_catacombs",
  "size": [14, 10],
  "types": ["combat", "elite"],
  "exits": [ { "side": "N", "offset": 6, "width": 2 }, { "side": "E", "offset": 4, "width": 2 }, { "side": "S", "offset": 6, "width": 2 } ],
  "layers": { "floor": "...", "walls": "...", "collision": "...", "nav": "..." },
  "spawnZones": [ { "id": "a", "rect": [2,2,4,3], "tags": ["front"] }, { "id": "b", "rect": [9,5,3,3], "tags": ["flank"] } ],
  "hazardSlots": [ { "id": "h1", "rect": [6,4,2,2], "allows": ["briar_patch", "open_grave"] } ],
  "propSlots": [...], "loreSlots": [ { "id": "l1", "pos": [12,1] } ],
  "weight": 10, "minDepth": 0, "maxDepth": 99
}
```

### 7.3 Room types (Part IX)

| Type | Rule |
|---|---|
| `entrance` | Exactly one; safe; party spawn |
| `combat` | Majority of the critical path; encounter from composition tables |
| `elite` | ≥ 1 on critical path at tier ≥ 1; named-elite chance from the dungeon's elite pool |
| `treasure` | Off the critical path; guarded or trapped |
| `secret` | Hidden connector (breakable wall, Rootspeech/class-gated *bonus* flavour only); never required |
| `lore` | Lore chamber; one authored `lore.*` discovery, weighted toward undiscovered entries for the party |
| `hazard` | Combat-light traversal built around environmental hazards |
| `rest` | Optional checkpoint/vendor shrine before the boss |
| `boss` | Exactly one; fixed authored arena; always terminal |

### 7.4 Algorithm: graph, then layout

1. **Graph.** From the dungeon definition's grammar, build an abstract graph: a critical path `entrance → [combat|hazard|elite]{n} → rest? → boss` with `n` drawn from the tier range, then attach side branches (treasure, lore, secret) at random critical nodes, with a bounded branch depth. Guarantee quotas (e.g. ≥ 1 lore, ≥ 1 elite, ≤ 2 treasure).
2. **Room selection.** For each node pick a room definition matching type, depth and required exit count, weighted, with no immediate repeats.
3. **Layout.** Place rooms on a coarse cell grid by depth-first walk: try each compatible exit pairing and orientation; reject overlaps; backtrack up to a bounded attempt budget. Connect exits with short generated corridor segments from corridor tiles.
4. **Population.** For each combat/elite node choose an encounter (see §7.5); fill hazard slots; fill prop slots; assign loot sources and lore discoveries. Uses the `spawn` RNG substream.
5. **Validation.** Flood-fill reachability from entrance to boss over the collision grid; every non-secret room reachable; every spawn zone on walkable tiles; total encounter budget within tier bounds. On failure, retry with `seed' = hash(seed, attempt)`; after N attempts fall back to the dungeon's authored *fallback layout* and log the seed.
6. **Output.** `DungeonLayout { rooms[], corridors[], doors[], collisionGrid, navGrid, encounters[], hazards[], lootSources[], loreDiscoveries[] }`.

CI runs the generator across thousands of seeds per dungeon and tier (property test): zero validation failures tolerated without fallback, and fallback rate must stay below a threshold.

### 7.5 Encounter composition tables

Encounters are bought with a **threat budget**, not hand-listed:

```jsonc
{
  "id": "enc.catacombs.t0",
  "budget": { "base": 10, "perDepth": 2, "perExtraPlayer": 6 },
  "pool": [
    { "enemy": "enemy.prickling",   "cost": 1, "weight": 10, "packSize": [3,6], "role": "swarm" },
    { "enemy": "enemy.thornhusk",   "cost": 4, "weight": 5,  "max": 3,         "role": "bruiser" },
    { "enemy": "enemy.briar_hound", "cost": 3, "weight": 4,  "role": "flanker" },
    { "enemy": "enemy.tithe_bearer","cost": 6, "weight": 2,  "max": 1,         "role": "caster" }
  ],
  "rules": [ "maxRoles:caster:1", "requireRole:swarm|bruiser" ],
  "waves": { "count": [1,2], "trigger": "onCleared|onTimer" }
}
```

Higher difficulty tiers switch tables and add **tier mechanics** (new enemy abilities, elite affixes such as *Rooted*, *Pollen-shrouded*, *Hushed aura*, arena modifiers) rather than only scaling health and damage.

### 7.6 Environmental hazards

Hazards are sim entities defined in content: `briar_patch` (slow + thornrot), `open_grave` (pit: forced reposition + damage), `pollen_cloud` (obscures telegraph visuals within, never removes them), `hush_well` (silences abilities, drains colour), `falling_masonry` (telegraphed), `tide_surge`. Hazards affect enemies too unless tagged otherwise.

### 7.7 Narrative relevance

Each dungeon definition carries `narrative: { questHooks[], loreTable, bossDialogueSet, environmentalStorySlots[] }`. The generator guarantees that quest-required rooms/objects for any *active* party quest are present (required-node injection), so procedural layout can never block a quest.

---

## 8. Multiplayer (`apps/game-server`)

### 8.1 Rooms and lifecycle

| Room | Lifetime | Purpose |
|---|---|---|
| `LobbyRoom` | Long-lived | Online presence for a region shard of the hub; party listing; matchmaking queue entry |
| `PartyRoom` | While a party exists | Membership (≤ 4), leader, invite code, ready state, dungeon/tier selection |
| `DungeonRoom` | One per dungeon run | Authoritative simulation of one instance |

```mermaid
sequenceDiagram
    participant C as Client
    participant A as platform-api
    participant G as game-server
    C->>A: POST /game/tickets {characterId, intent: joinParty|createParty}
    A-->>C: ticket (signed, single-use, 60 s TTL, bound to account+character)
    C->>G: joinOrCreate(PartyRoom, {ticket})
    G->>A: POST /internal/tickets/redeem
    A-->>G: {accountId, characterId, resolvedLoadout, questContext, entitlements(cosmetic)}
    Note over C,G: party forms, leader starts run
    G->>G: create DungeonRoom(seed, dungeonId, tier, contentVersion)
    G-->>C: seat reservation for DungeonRoom
    C->>G: consumeSeatReservation → state sync + layout
    loop every tick (30 Hz sim)
        C->>G: input frames
        G-->>C: state patches (20 Hz) + events
    end
    G->>A: POST /internal/runs/{runId}/result (idempotent)
    A-->>G: committed grants
    G-->>C: run summary (authoritative rewards)
```

Ticket design and validation rules are specified in `ACCOUNT_ARCHITECTURE.md`; the game server never sees OIDC tokens.

**DungeonRoom lifecycle:** `onCreate` (generate layout, create sim) → `onAuth` (ticket/seat) → `onJoin` (spawn player entity from resolved loadout) → simulation loop → `onLeave` (see §8.7) → run end (boss dead, wipe policy, or abandon) → result handoff → `onDispose`. `autoDispose` is disabled until the result handoff is acknowledged or queued durably.

### 8.2 Tick and patch rates

- Simulation: **30 Hz** fixed, driven by a drift-corrected accumulator (`setInterval` + catch-up cap of 3 ticks).
- State patches: **20 Hz** (`patchRate = 50 ms`).
- Client input send: one frame per sim tick, batched up to 2 per packet, each tagged with a sequence number; the last 3 frames are redundantly resent to tolerate loss on a reliable-ordered transport stall.
- Client render: display rate, interpolating remote entities ~100 ms in the past.

### 8.3 Synchronised state schema (Colyseus `@colyseus/schema`)

```
DungeonState
├─ tick: uint32            ├─ phase: "running"|"bossIntro"|"cleared"|"wiped"
├─ players: Map<sessionId, PlayerState>
│    { entityId, characterId(public), classId, name, x, y (int16 fixed), facing,
│      hp, maxHp, shield, resource, castAbility, castStartTick,
│      statusIds[], downed, connected, lastInputSeq, cosmetics{} }
├─ enemies: Map<entityId, EnemyState>
│    { defId, x, y, facing, hp, maxHp, castAbility, castStartTick, statusIds[], eliteAffixes[] }
├─ telegraphs: Map<id, { shape, x, y, dir, startTick, fireTick, palette }>
├─ projectiles: Map<id, { defId, x, y, vx, vy, spawnTick }>
├─ hazards: Map<id, {...}>   ├─ doors: Map<id, { open }>
├─ loot: Map<id, { x, y, visual, ownerSessionId }>     // personal loot; no item stats here
└─ boss: { defId, phaseId, hpPct, staggerPct, enrageTick }
```

- Only what a client needs to *draw and predict* is in the schema. AI blackboards, RNG state, threat tables and unrevealed rooms stay server-only.
- One-shot occurrences (hit confirmations, damage numbers, dialogue cues, loot awarded) are **messages**, not state.
- Positions are int16 fixed-point (1/32 unit) in the schema to minimise deltas.

### 8.4 Messages

| Direction | Type | Payload (validated with shared Zod schema) |
|---|---|---|
| C→S | `input` | `{ seq, tick, moveX, moveY, aimX, aimY, buttons }[]` |
| C→S | `interact` | `{ targetId }` |
| C→S | `pickup` | `{ lootId }` |
| C→S | `chatQuick` | `{ emoteId | pingType, x, y }` (no free text in instances at launch) |
| C→S | `ping` | `{ t }` |
| S→C | `layout` | Dungeon layout (once on join, compressed) |
| S→C | `events` | Batched `SimEvent[]` for the tick range |
| S→C | `lootAwarded` | `{ lootId, itemInstancePreview }` — to the owner only |
| S→C | `runSummary` | Authoritative rewards after commit |
| S→C | `pong` / `notice` | Latency; server notices (shutdown, reconnect window) |

Every inbound message is schema-validated, size-capped and rate-limited per client; violations increment a strike counter and disconnect on threshold. Input frames are additionally sanity-clamped (unit-length move vector, sequence monotonicity, at most `ticksElapsed + slack` frames accepted). Abuse controls are owned by `SECURITY_ARCHITECTURE.md`.

### 8.5 Prediction and reconciliation

- **Predicted locally:** own movement, own dodge, own cast *animation start*. The client runs the same `combat-engine` movement/collision code on its own entity.
- **Not predicted:** damage dealt or taken, enemy state, loot, status application. Hit feedback uses "soft confirmation": swing FX play immediately; damage numbers and enemy reactions appear on server event (typically < 100 ms).
- **Reconciliation:** each patch carries `lastInputSeq` for the local player. The client rewinds its entity to the authoritative position, replays unacknowledged inputs, and if the resulting error is < 0.25 units it blends over 100 ms; larger errors snap.
- **Remote entities:** snapshot interpolation with a 100 ms buffer; extrapolate at most 150 ms before freezing.
- **Dodge fairness:** i-frames are evaluated on the server at the tick the dodge input is *processed*. To keep this fair under latency the server applies bounded lag compensation: a dodge input is treated as having started up to `min(rtt/2, 100 ms)` earlier when testing hits against that player. This is the only lag-compensated mechanic.

### 8.6 Interest management

With ≤ 4 players per instance and room-by-room dungeons, full broadcast would be affordable, but to bound bandwidth and hide information:

- Enemies/hazards in rooms that no player has entered are not in the synced schema at all (spawned into the sim on activation).
- Colyseus state views (`StateView`) filter per client: entities in the client's current room and adjacent open rooms.
- Loot is per-player (`ownerSessionId` filter): a player only receives their own drops.

### 8.7 Matchmaking, parties, leadership

- **Private party:** leader creates a `PartyRoom`; the server issues a 6-character invite code (unambiguous alphabet, bound to the party, expiring with it, rate-limited lookups). Friends-list invites arrive in Phase 2/3 via platform-api notifications.
- **Public matchmaking:** queue keyed by `(dungeonId, tier, contentVersion, region)`; fill parties greedily up to 4 with a max-wait before starting short-handed or offering solo. No skill rating at launch.
- **Leadership:** leader selects dungeon/tier and starts runs; leadership transfers explicitly or automatically to the longest-present member if the leader disconnects past the grace window. Kick requires leader action outside combat (or majority vote in public parties).
- **Scaling beyond one process:** Colyseus `RedisPresence` + `RedisDriver` with a process-per-core layout and seat reservations routed by the proxy. Not introduced until one node is measurably insufficient.

### 8.8 Reconnection and disconnection

- On unexpected leave the room calls `allowReconnection(client, 120 s)`. The player entity stays in the sim, flagged `connected: false`: it stops acting, becomes untargetable after 3 s (fades to an "Echo" outline), and encounter scaling is not reduced mid-fight.
- The client stores the reconnection token in memory + `sessionStorage`; on reload it re-authenticates via the BFF cookie session, obtains a *resume ticket*, and reconnects. On success it receives a full state sync and resumes.
- After the window expires the seat is released; the player's already-awarded loot remains theirs (it was committed or is included in the run result with their participation record).
- Consented leave: immediate removal; the run continues for the others; rejoin is not offered unless the party invites again before the boss.
- Server shutdown (deploy): rooms receive a `notice`, stop accepting new runs (drain), and are given a drain deadline; see §14.4.

### 8.9 Loot validation and persistence handoff

- **Loot is rolled on the server** from the run's `loot` RNG substream and content loot tables, per eligible player (personal loot). A drop exists as a *pending grant* inside the room; the schema exposes only its visual.
- Pickup requires proximity and ownership checks in the sim.
- **Handoff:** the room sends platform-api an idempotent **run result** keyed by `runId`: participants, timings, kills, boss outcome, quest-relevant events, and the full list of pending grants (item definition id, rolled affixes/tiers/values, currency amounts, XP). platform-api re-validates against content (definition exists in `contentVersion`, rolls within tier ranges, quantities within per-run caps), then commits in one transaction across inventory/currency/progression/quest state. Interim checkpoints (boss kill, each elite) are sent as partial results with the same `runId` and monotonically increasing `checkpointSeq`, so a crash loses at most the progress since the last checkpoint.
- If platform-api is unreachable the game-server persists the result to a local durable queue and retries with backoff; the client is shown "rewards pending" rather than a fabricated success.
- Transactional rules, ledgers and idempotency keys are specified in `DATABASE_DESIGN.md`.

---

## 9. Narrative engine and content pipeline

### 9.1 Content directory

Authoring format: JSON (machine-heavy data) and YAML (dialogue, quests — friendlier to writers), one definition per file, file path mirrors id. Long prose (lore entries, item descriptions) lives in `content/strings/<locale>/` keyed by id so text changes never touch logic.

### 9.2 Schemas (`packages/game-definitions`)

Zod schemas are the single source of truth for both validation and TypeScript types (`z.infer`). Definition kinds at launch: `region`, `dungeon`, `room`, `encounterTable`, `enemy`, `boss`, `ability`, `status`, `hazard`, `item`, `affix`, `legendaryEffect`, `lootTable`, `recipe`, `class`, `skillTree`, `quest`, `dialogue`, `npc`, `faction`, `factionRelation`, `loreEntry`, `journalEntry`, `chapter`, `achievement`, `event`, `season`, `cosmetic`, `featureFlag`, `balance`.

Every definition has `id` (convention in `CANON_CORE.md` §13), `schemaVersion`, `sinceContentVersion`, optional `deprecatedIn`, optional `flag`.

### 9.3 Narrative engine (`packages/narrative-engine`)

Pure functions over definitions + a player's *narrative state*:

- **Narrative state:** `questStates: Map<questId, { stage, objectives, startedAt, completedAt, outcome }>`, `flags: Map<flagId, value>`, `decisions[]`, `factionRep`, `npcRelations`, `loreDiscovered`, plus read-only context (`classId`, `level`, `contentVersion`).
- **Condition language** (data, not code): `all|any|not`, `flag(id) op value`, `quest(id).stage|outcome`, `class in [...]`, `faction(id).rep op n`, `npc(id).relation`, `lore(id).discovered`, `item(id).owned`, `event(id).active`.
- **Quest model:** stages with objectives (`kill`, `collect`, `reach`, `interact`, `talk`, `defeatBoss`, `decision`, `custom:<registeredId>`), transitions guarded by conditions, **branches** recorded as `outcome` values, effects on transition (`setFlag`, `grantReward(ref)`, `adjustRep`, `startQuest`, `unlockLore`, `journal`). Stage transitions are monotonic: a completed quest can only change through an explicit versioned migration, never by replaying events.
- **Dialogue model:** node graph (`line`, `choice`, `branch`, `action`, `end`); every node may carry conditions and **variants** selected by class, flags or faction standing (first match wins, mandatory default). Boss combat barks are dialogue nodes addressed by id.
- **API:** `availableQuests(state)`, `applyEvent(state, event) → { state', effects[] }`, `resolveDialogue(state, dialogueId, nodeId) → node`, `chooseOption(...)`.

**Authority:** the client runs the engine for presentation only. platform-api runs the same engine when applying events (from run results or hub interactions) and is the sole writer of narrative state. Party play: main-quest milestones advance for every member who meets the prerequisites; personal quests advance only for their owner; decisions in a shared instance are made by the quest owner (personal) or party leader after a vote prompt (main), and each member's *own* recorded decision is what later content reads.

### 9.4 Validation CLI (`packages/content-validation`)

`pnpm content:validate` — runs locally and as a required CI job. Checks (Part XV):

| Check | Method |
|---|---|
| Schema validity | Zod parse of every file |
| Duplicate content identifiers | Global id index |
| Broken references (quest, NPC, item, enemy, dialogue, lore, flag, ability, room) | Typed reference fields resolved against the index |
| Unresolved character/NPC references | Speaker and `startNpc` ids must exist and be placed in a region |
| Missing dialogue | Every dialogue ref and every `choice` target resolves; every variant set has a default; every string id has text in the base locale |
| Impossible prerequisites | Prerequisite graph cycle detection; SAT-lite check that each quest's condition set is satisfiable given flag domains |
| Unreachable quest states | Graph search from the initial stage over transitions; each stage and each declared `outcome` must be reachable; each non-terminal stage must have an exit |
| Missing rewards | Each completing transition of a quest marked `rewarded` grants a resolvable reward; loot tables non-empty with positive total weight |
| Contradictory lore references | Lore entries declare structured `facts` (`subject`, `predicate`, `value`, `certainty: canon|claimed`); two `canon` facts with the same subject+predicate and different values fail; `claimed` facts must name a source faction. Cross-checked against the continuity ledger (`NARRATIVE_CONTINUITY.md`). |
| Open-mystery guard | Entries tagged with a mystery id from `CANON_CORE.md` §12 may not carry `certainty: canon` without an approved amendment id |
| Class gating | No main-quest stage may require a specific class (core campaign must be completable by all) |
| Balance sanity | Affix ranges ascending by tier; encounter budgets solvable; ability timings ≥ minimum telegraph windows |
| Dungeon generation | Seed sweep per dungeon/tier (§7.4) |
| Compatibility | No shipped id removed or renamed; `deprecatedIn` used instead |

Output: human-readable report + machine-readable JSON; non-zero exit on any error; warnings are budgeted (cannot increase without approval).

### 9.5 Versioned manifests and live content

- `tools/content-pack` compiles `content/` into an immutable **content bundle**: `bundle-<semver>-<hash>.json(.br)` split into `client` (no hidden data: no loot weights, no undiscovered lore text, no boss scripts beyond what must be drawn) and `server` parts, plus `manifest.json`:
  `{ contentVersion, schemaVersion, minClientBuild, minServerBuild, bundles: {client, server}, hashes }`.
- Bundles are uploaded to object storage/CDN. A `content_versions` record (see `DATABASE_DESIGN.md`) marks which version is **active** per environment.
- **Activation** is a server-side switch: platform-api serves the active manifest; game-server pins a run to the content version it started with; clients fetch the matching client bundle. New rooms use the new version; existing rooms finish on the old one.
- **Compatibility rules:** additive changes are minor versions; anything that alters meaning of persisted state requires a major version and a data migration script reviewed like a schema migration. Item instances store definition id + rolls, so rebalancing ranges never corrupts existing items (out-of-range legacy rolls are preserved and flagged `legacy`).
- **Rollback:** re-activate the previous version (one admin action, audited). Rollback is safe by construction for additive content; definitions introduced by the rolled-back version that players already own are resolved through a retained *tombstone* definition set so inventories never reference unknown ids.

### 9.6 Feature flags and server-controlled events

- Flags are content-adjacent data with server-side evaluation: `{ id, default, rules[] (environment, percentage, account cohort, staff) }`. The client receives only resolved booleans. Flags gate code paths; content definitions reference a flag via `flag`.
- **Events** (`content/events`): `{ id, window: {start, end} | manual, effects: [enableEncounterTable, enableQuest, lootModifier, hubDecor, vendorStock] }`. The `liveops` module's scheduler activates/deactivates them; activation state is pushed to game-servers and clients via the manifest poll (60 s) — no client clock is trusted.
- Seasons are long events with a progression track definition; see `../business/LIVE_OPERATIONS_PLAN.md`.

---

## 10. Art and audio pipeline

### 10.1 Global visual rules

- Detailed 16-bit-era pixel art; hard pixels, no sub-pixel rotation or non-integer scaling of sprites; no blur/bloom on world art (additive FX allowed).
- Light source convention: top-left, 45°. Characters use a 1-px dark outline (tinted, not pure black) so they read against busy tiles.
- **Master palette:** 64 colours shared by all world art, plus two reserved signal ramps that nothing else may use:
  - **Briar ramp** — saturated crimson → gold → wet green (danger from the Tree).
  - **Hush ramp** — near-white desaturated violet/grey (danger from the Still).
  Telegraphs use only these ramps so threat type is legible at a glance. Each region gets a 16–24 colour sub-palette drawn from the master.
- Colour-blind safety: telegraph shapes carry distinct fill patterns in addition to hue; verified with simulated deuteranopia/protanopia in review.

### 10.2 Tile and sprite specifications

| Asset | Spec |
|---|---|
| Ground tile | 64×32 diamond on a 64×64 cell (room for raised edges) |
| Wall column | 64 wide × 96–128 tall, one tile footprint, anchor at footprint centre-bottom |
| Player character | 64×64 frame, ~40 px tall figure, anchor at feet (32, 56) |
| Standard enemy | 48×48 or 64×64 frame |
| Elite / large enemy | 96×96 frame |
| Boss | 128×128 to 256×256 frame; may be multi-part (body + independent limbs/FX) |
| Projectile / FX | 16×16 to 64×64; ground FX authored in iso perspective |
| Item icon | 32×32; UI icons 16×16 and 24×24 |
| Portrait | 96×96 (dialogue), 48×48 (party frame) |

**Directions:** characters and humanoid enemies are drawn in 5 directions (S, SW, W, NW, N) and mirrored for the other 3. Simple enemies may use 4 diagonal directions.

**Animation list — player class (per direction):** `idle` 4–6 frames · `run` 8 · `dodge` 6 · `basic1/2/3` 5–7 each · `ability1..4` 6–10 each · `hit` 2 · `downed` 6 · `revive` 6 · `interact` 4. Target 10–12 fps playback; attack *active* frames are tagged so art and hitbox timing are aligned by data, not by eye.

**Animation list — enemy:** `idle`, `move`, `attack*` (each with tagged windup/active/recovery frames), `hit`, `stagger`, `death`, optional `spawn`.

### 10.3 Source, export and atlas build

- Source of truth: Aseprite files under `assets/source/` (Git LFS), with standard tag names matching animation ids and slices for anchors/hit origins.
- `tools/atlas-build` (CI + local): Aseprite CLI export → trim → pack with extrusion (2 px) into power-of-two atlases ≤ 2048×2048 (mobile-safe) → emit Phaser atlas JSON + an **animation manifest** (frame lists, durations, tagged event frames, anchors) → group into packs (§5.6) with content hashes.
- The build fails on: missing required animations for a definition, frame-size violations, colours outside the master palette (tolerance list for FX), unregistered files, missing licence rows.

### 10.4 Asset metadata

Each asset has a sidecar `*.meta.json`: `id`, `kind`, `author`, `licenseId`, `sourceFile`, `paletteId`, `frameSize`, `anchor`, `animations`, `usedBy[]` (definition ids), `status` (`placeholder | draft | final`). Placeholder art is allowed in development and blocked from production builds by the atlas build.

### 10.5 Audio direction summary

- **Pillars:** wood, breath and silence. The Tree sounds *organic and close* (creaking timber, sap, bowed strings, low reeds, human voice). The Hush sounds like *absence* (filtered highs, dropped reverb tails, sub-audible pressure, sounds that end too early).
- **Adaptive music:** each track is authored in layers (ambient bed → tension → combat → boss phases) mixed by the client from sim events. Boss phase changes are `SimEvent`s, so music transitions are synchronised across the party.
- **Region identities:**

| Region | Palette |
|---|---|
| Emberwick (hub) | Solo fiddle, hearth, quill scratching as a quiet rhythmic motif (the Ledger) |
| Briarmarch | Detuned church organ, bowed saw, thorn-creak percussion, a distorted Veldrenn court hymn |
| Tithe Road Catacombs | Close stone reverb, shovel-on-earth rhythm, a single lantern-hum drone |
| Sibbelwood | Layered breathy voices that never quite form words, wooden flutes, insect swells, sudden total quiet |
| Saltwrit Mere | Glass harmonica, ship timbers, tolling buoy bells, overlapping whispered memories panned wide |
| Hush-wells (anywhere) | Progressive low-pass and loss of stereo width as depth increases; UI sounds thin out too |

- **Boss identities** follow a rule: one signature instrument or sound per boss, derived from who they *were* (Sexton: spade and a hummed burial hymn; Rooted King: a coronation fanfare slowed until it groans; the Thousand-Leaf Choir: many voices, one of them the player class's own motif; the Brimming: every other boss motif, half-remembered, underwater).
- **Technical:** Ogg/Opus 96–128 kbps music, 64–96 kbps SFX in audio sprites; SFX voices capped (32 desktop / 16 mobile) with priority; loudness target −16 LUFS integrated for music, consistent SFX peak normalisation; all audio respects separate Master/Music/SFX/Voice sliders and browser autoplay unlock.
- A full `AUDIO_DIRECTION.md` is a Phase 1 deliverable (see roadmap); this section is the binding summary until then.

### 10.6 Licensing register

`assets/LICENSES.csv`: `licenseId, assetGlob, author, source, license, proofPath, commercialUse, attributionRequired, notes`. Rules: only original work or assets with a recorded commercial-use licence; no ripped or "found" assets; AI-generated assets, if ever used, are recorded as such with the tool and terms. Fonts and audio libraries are in the same register. CI fails if any shipped asset lacks a row.

---

## 11. Performance budgets

Reference devices: **Desktop-mid** (4-core 2019 laptop, integrated GPU, Chrome/Firefox/Safari current−1) and **Mobile-mid** (2021 mid-range Android, Chrome; iPhone 11, Safari).

### 11.1 Frame budget

| Metric | Desktop-mid | Mobile-mid |
|---|---|---|
| Target frame rate | 60 FPS (16.6 ms) | 60 FPS target, 30 FPS floor |
| Sim step (client, per 33 ms tick) | ≤ 2 ms | ≤ 4 ms |
| Render + depth sort | ≤ 8 ms | ≤ 12 ms |
| Draw calls per frame | ≤ 150 | ≤ 80 |
| Active actors on screen | 60 | 35 |
| Live particles | 600 | 250 |
| GC pause (p99) | < 4 ms | < 8 ms |
| JS heap | < 300 MB | < 180 MB |
| Texture memory | < 256 MB | < 128 MB |

### 11.2 Load budget

| Metric | Budget |
|---|---|
| Shell JS (React + router, gzip) | ≤ 180 KB |
| Game JS chunk (Phaser + engine, gzip) | ≤ 650 KB, lazy-loaded after the title screen is interactive |
| `core` asset pack | ≤ 6 MB |
| Region pack | ≤ 8 MB each |
| Time to interactive title (desktop, 10 Mbps) | ≤ 3 s |
| Time from "Play" to controllable character (warm cache) | ≤ 5 s |

Budgets are enforced by a CI bundle-size check and a Lighthouse/Playwright timing check on the staging build.

### 11.3 Network budget (per player, in a 4-player boss fight)

| Direction | Budget |
|---|---|
| Upstream (inputs) | ≤ 3 kbit/s |
| Downstream average | ≤ 40 kbit/s |
| Downstream peak (1 s) | ≤ 120 kbit/s |
| Tolerated RTT for intended feel | ≤ 150 ms; playable to 250 ms |

### 11.4 Server capacity (planning estimates, to be replaced by load-test results in Phase 3)

- Target ≤ 1.5 ms average sim cost per room tick (4 players, ~40 active enemies) ⇒ a room consumes ~5% of one core at 30 Hz.
- Planning figure: **~15 concurrent rooms per vCPU** with headroom, ~60 concurrent players per vCPU; ~25 MB RSS per room.
- platform-api: stateless; planning figure 300 req/s per vCPU for typical read/write mix. PostgreSQL connection pool per instance ≤ 20; PgBouncer introduced only when instances × pool approaches the server limit.

---

## 12. Testing strategy

"Done" never means "the UI appears to work" (brief Part XVII).

| Layer | Tooling | Scope |
|---|---|---|
| Static | `tsc --noEmit` (strict), ESLint, dependency rules | All packages |
| Unit | Vitest | Engine systems, damage pipeline, status stacking, affix rolling, quest transitions, dialogue variant selection, condition evaluation |
| Deterministic simulation | Vitest + recorded input scripts | **Golden replays:** fixed seed + scripted intents → `sim.hash()` at checkpoints must match stored values. **Cross-host parity:** the same replay under Node and headless Chromium must produce identical hashes. **Property tests:** random inputs never yield NaN, negative hp overflow, out-of-bounds positions or entities inside walls. |
| Boss mechanics | Scripted bot scenarios against the engine | Each boss: phase transitions fire at thresholds, enrage occurs, every telegraphed attack is avoidable by a scripted dodge, solo and 4-player variants complete |
| Dungeon generation | Seed sweeps (§7.4) | Reachability, quotas, budget bounds, fallback rate |
| Content | `content-validation` CLI | §9.4 |
| Integration (API) | Vitest + Testcontainers (PostgreSQL, Keycloak) | Module boundaries, migrations up/down, transactional grants, idempotency, authorization matrix, ticket issue/redeem, session revocation |
| Integration (realtime) | Vitest + `@colyseus/testing` | Join with ticket, input → state, reconnection window, leader transfer, loot ownership, run-result handoff and retry |
| End-to-end | Playwright | Flows below; **two independent browser contexts** for multiplayer |
| Security | See `SECURITY_ARCHITECTURE.md` | Authz boundary tests, forged run results, replayed tickets, webhook signature tests, dependency scanning, DAST against staging |
| Load | Headless bot clients (`tools/loadbots`) + k6 for HTTP | Phase 3 onward; mandatory in Phase 9 |
| Visual | Playwright screenshots of fixed-seed scenes | Catch depth-sort and layout regressions (tolerant diff) |

### 12.1 The 13-step end-to-end scenario

Runs against an ephemeral full stack (compose) with a mail-catcher. Steps and the phase in which each becomes automatable:

| # | Step | Assertion | Available from |
|---|---|---|---|
| 1 | Register an account | Keycloak user created; no enumeration leak in responses | Phase 2 |
| 2 | Verify email | Link from mail-catcher; unverified accounts cannot create characters | Phase 2 |
| 3 | Log in | Cookie session established; no tokens in JS-accessible storage | Phase 2 |
| 4 | Create a character | Row persisted; name rules enforced | Phase 2 |
| 5 | Enter a dungeon | Ticket redeemed; room joined; layout received | Phase 3 (local-only variant in Phase 1) |
| 6 | Invite another player | Second browser context joins via invite code; both see each other | Phase 3 |
| 7 | Defeat enemies | Server-side kills; both clients converge on state | Phase 3 |
| 8 | Collect an item | Personal loot visible only to its owner; grant committed | Phase 3 |
| 9 | Equip an item | Equipment change persisted; stats recomputed server-side | Phase 4 (basic in Phase 3) |
| 10 | Complete a quest | Quest state advanced exactly once | Phase 5 (stub quest in Phase 3) |
| 11 | Disconnect | Abrupt context close mid-run; reconnection window honoured | Phase 3 |
| 12 | Log back in | New session; old session listed/revocable | Phase 2 |
| 13 | Verify progression saved | Character, inventory, equipment, quest state identical to pre-disconnect; quest did not reset | Phase 3+ |

Test determinism: the stack accepts a `TEST_RUN_SEED` in non-production environments only (compile-time flag, absent from production builds) so dungeon, encounters and loot are reproducible.

---

## 13. Observability

- **Logs:** structured JSON (pino) to stdout from every service; fields: `ts, level, service, env, version, requestId, traceId, accountId (hashed where not needed), roomId, runId, msg`. No secrets, tokens, emails or message bodies. Correlation id flows browser → proxy → API → game-server.
- **Metrics:** Prometheus-format endpoint per service (internal only). Key series: HTTP rate/latency/error by route; DB pool usage and query latency; rooms active; players connected; sim tick duration histogram; ticks behind; patch bytes per client; reconnections; run-result handoff latency/failures/queue depth; loot grants per hour; content version active; login failures (from Keycloak events).
- **Client telemetry (privacy-conscious, sampled):** FPS percentiles, load timings, device class, error reports with source maps. No free text, no precise location; analytics design is owned by `../business/` documents and `SECURITY_ARCHITECTURE.md`.
- **Error tracking:** Sentry-compatible SDK on clients and servers (self-hostable GlitchTip as the low-cost option), release-tagged.
- **Alerts (initial):** tick duration p95 > 25 ms for 5 min; handoff queue depth > 0 for 10 min; API 5xx > 1% for 5 min; DB connections > 80%; disk > 80%; certificate expiry < 14 days; backup job failure.
- **Health:** `/healthz` (liveness), `/readyz` (dependencies) on every service; game-server exposes drain state.
- Tracing (OpenTelemetry) is wired at the HTTP layer from the start but exported only when a collector exists.

---

## 14. Environments, Docker and CI/CD

### 14.1 Environments

| Env | Purpose | Data | Identity | Payments/ads |
|---|---|---|---|---|
| `dev` (local) | Daily development | Seeded, disposable | Local Keycloak with test realm | Disabled (fake adapter that always declines) |
| `ci` | Ephemeral per pipeline | Fresh migrations each run | Ephemeral Keycloak | Disabled |
| `staging` | Release candidates, QA, load tests | Synthetic only — never production copies | Separate realm, separate secrets | Provider *test mode* only, from Phase 7 |
| `production` | Players | Real, backed up, encrypted | Production realm | Enabled only after owner approval and legal review |

Configuration is by environment variables validated at boot with Zod (service refuses to start on invalid config). Secrets come from the platform secret store, never from the repo; `.env.example` documents names only.

### 14.2 Docker

- Multi-stage Dockerfiles per deployable (`platform-api`/`worker`, `game-server`), built from the monorepo with `turbo prune` for small contexts; distroless or slim Node base; non-root user; read-only root filesystem; healthchecks.
- Static apps (`game-client`, portals) build to artefacts uploaded to object storage/CDN; a tiny Caddy image serves them in `dev`/`staging`.
- `infrastructure/docker/compose.dev.yml`: postgres, keycloak (+ realm import), mailpit, redis (profile-gated), platform-api, worker, game-server, caddy. One command to a working stack; `compose.e2e.yml` overlays test settings.

### 14.3 CI pipeline (GitHub Actions)

| Stage | Trigger | Jobs |
|---|---|---|
| 1. Verify | Every push/PR | Install (pnpm, frozen lockfile) → lint → dependency-rule check → typecheck → unit tests → content validation → secret scan |
| 2. Integrate | PR + main | Integration tests (Testcontainers) → deterministic replay + cross-host parity → dungeon seed sweep (reduced on PR, full nightly) |
| 3. Build | PR + main | Build all apps → bundle-size budget → atlas build → Docker images → SBOM + dependency/image vulnerability scan |
| 4. E2E | PR (smoke) + main (full) | Compose stack → Playwright (incl. two-browser multiplayer) → artefacts (traces on failure only) |
| 5. Deploy staging | Merge to main | Push images by digest → run migrations (expand phase) → deploy → smoke tests |
| 6. Release | Manual approval on a tagged build | Promote the *same* digests to production → migrations → staged rollout → post-deploy checks → automatic rollback on failed checks |

Turborepo remote/local cache keeps PR feedback fast; only affected packages run.

### 14.4 Controlled production release

- **Immutable promotion:** production runs exactly the image digests and content bundle that passed staging.
- **Migrations:** expand → deploy → contract across releases; no destructive change in the same release that stops using a column (see `DATABASE_DESIGN.md`).
- **platform-api:** rolling restart behind the proxy; old and new versions must be compatible for one release.
- **game-server:** new processes start alongside old; old processes enter **drain** (accept no new rooms, finish or time out existing runs — deadline 45 min, with in-game notices), then exit. Client/server protocol carries a `protocolVersion`; mismatched clients are prompted to reload at a safe point.
- **Clients:** hashed assets; the shell polls the manifest and offers a reload when `minClientBuild` advances.
- **Rollback:** previous digests and previous content version remain deployable; rollback is one pipeline action.
- Every production deployment and content activation writes an audit event (see `SECURITY_ARCHITECTURE.md`).

---

## 15. Infrastructure cost tiers

**All figures are rough planning estimates in USD/month, not quotes.** They assume commodity VPS pricing, self-hosted Keycloak, and exclude salaries, art/audio production, legal, payment-provider fees and taxes. Re-estimate from measured load before each tier change.

| Tier | Trigger | Topology | Estimate |
|---|---|---|---|
| **T0 — Development** | Phases 0–2 | Local Docker; GitHub free tier CI; static preview on a free CDN tier | **$0–15** (domain, optional small preview host) |
| **T1 — Closed alpha** | Phase 3–6; tens of concurrent players | One 4 vCPU / 8 GB VPS running everything in compose (proxy, API, worker, game-server, Keycloak, Postgres); off-host encrypted backups to object storage; free-tier CDN, email and error tracking | **$40–90** |
| **T2 — Public beta** | Phase 9; low hundreds concurrent | 2 app hosts (API+Keycloak / game-servers), managed PostgreSQL with PITR, small Redis, CDN, transactional email plan, error tracking plan, uptime monitoring | **$250–600** |
| **T3 — Launch** | ~1–3k concurrent | 2–3 API instances, 4–8 game-server hosts (autoscaled by rooms), HA managed PostgreSQL + read replica, Redis, CDN egress, log retention, WAF/DDoS tier | **$1,500–4,000** |

Dominant variable costs at scale: game-server CPU and CDN/egress. Levers: region packs and caching (egress), interest management and patch rate (CPU/bandwidth), consolidating low-population hours onto fewer hosts. Third-party dependencies and their free-tier limits are tracked in `PROJECT_STATUS.md` when introduced.

---

## 16. Risks and mitigations

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Cross-engine numeric drift breaks prediction parity | Medium | Medium | Fixed-point integers, lookup-table trig, CI parity test (Node vs Chromium); prediction limited to own movement so drift degrades gracefully |
| R2 | Mobile browsers miss the frame budget | High | Medium | Quality tiers, actor/particle caps, baked floors, 30 FPS floor; test on real mid-range devices from Phase 1 |
| R3 | Combat feels laggy over real networks | Medium | High | Predict movement and dodge, soft-confirm hits, bounded dodge lag compensation, regional hosting at T3; netem-based latency tests in CI from Phase 3 |
| R4 | Scope overwhelms a small team | High | High | Strict phases and cut-line (`DEVELOPMENT_ROADMAP.md`); vertical slice before breadth; content as data |
| R5 | Art volume (4 classes × directions × animations) | High | High | 5-direction mirroring, shared rigs/palettes, placeholder-first pipeline with production gate, commission only after animation lists are frozen |
| R6 | Content schema churn breaks saved data | Medium | High | Ids immutable; instances store ids + rolls; versioned manifests; tombstones; compatibility check in validator |
| R7 | Duplication/exploit via run-result handoff | Medium | High | Idempotent `runId` + `checkpointSeq`, server-side re-validation and caps, append-only ledgers, anomaly metrics (see security and database docs) |
| R8 | Room crash loses a run | Medium | Medium | Checkpointed partial results; durable local queue; crash-loop alerting |
| R9 | Keycloak operational burden | Medium | Medium | Realm-as-code, pinned versions, upgrade rehearsal on staging; managed OIDC provider remains a drop-in alternative because apps depend only on standard OIDC |
| R10 | Procedural layouts feel samey or occasionally broken | Medium | Medium | Authored rooms with strong identity, quotas, seed sweeps, authored fallback layout, hand-placed set-piece rooms on the critical path |
| R11 | Colyseus/Phaser major-version changes | Low | Medium | Engine and rules are framework-free; adapters (`SimHost`, room classes, scenes) are thin; versions pinned and upgraded deliberately |
| R12 | Monolith boundaries erode | Medium | Medium | Lint-enforced module imports, per-module DB roles, module public interfaces reviewed like APIs |
| R13 | Hidden data leaks through the client bundle | Medium | Medium | Client/server bundle split in the content packer; test that client bundle contains no loot weights or gated lore text |
| R14 | Cost growth ahead of revenue | Medium | High | Tiered triggers (§15); no tier change without measured need |

---

## 17. Open technical questions (to resolve by ADR before the phase that needs them)

1. WebSocket only vs. adding WebTransport for unreliable input/state (Phase 3 measurement decides; default WebSocket).
2. Whether `HubScene` is a networked social space at launch or a private instance with party members only (affects T2/T3 cost).
3. Tiled as the room editor vs. a minimal in-repo editor (Phase 1 uses Tiled).
4. Localisation pipeline and font strategy for pixel fonts with non-Latin scripts (before Phase 5 string freeze).
5. Hosting provider selection and regions (before T1).
6. Whether Redis is required at T1/T2 or can be deferred to T3 (default: defer).
