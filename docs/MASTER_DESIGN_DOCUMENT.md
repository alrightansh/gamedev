# THORNWAKE: The Age of the Unrooted — Master Design Document

> **Status:** Phase 0 draft v0.1, awaiting owner approval. Nothing described here is implemented.
> **Role of this document:** the single overview that ties creative, design, engineering and commercial plans together. Depth lives in the linked documents; where they disagree with this one on lore, `creative/CANON_CORE.md` wins; on engineering, the relevant `technical/` document and ADRs win.

---

## 1. Product statement

THORNWAKE is a free-to-play, browser-based dark-fantasy action RPG: isometric 2.5D, detailed 16-bit pixel art, responsive real-time combat, procedural dungeons with authored narrative, and online co-op for 1–4 players. It is built to be a long-running product — a world players return to because they want to *understand* it, not because a timer told them to.

| | |
|---|---|
| Genre | Action RPG / isometric dungeon crawler / online co-op |
| Platform | Modern desktop and mobile browsers (no install) |
| Session shape | 10–25 minute dungeon runs; 30–90 minute story sessions |
| Party | 1–4, drop-in via invite code or matchmaking; fully soloable |
| Business model | Free to play; cosmetics, optional season pass, optional supporter membership, sparing opt-in ads. No pay-to-win, no loot boxes. |
| Launch scope | Campaign Age I (*The Awakening*): three regions, four classes |

### Pillars

1. **A world worth understanding.** Ancient, contradictory, reconstructed by the player from many unreliable sources. Curiosity is always rewarded with meaning, not just loot.
2. **Bosses are people.** Every major encounter is a character in the mythology with a motive the player can understand and a death that changes what the player knows.
3. **Combat you can feel.** Readable telegraphs, a committed dodge, short cooldowns, skill over stats. Deaths should feel earned and instructive.
4. **Trustworthy by construction.** Server-authoritative play, a real identity service, an auditable economy, monetization that never touches power.
5. **Built to grow.** All content is versioned data. New quests, enemies, events and regions ship without rewriting systems, and never contradict canon.

### What THORNWAKE is not

Not a good-versus-evil story. Not a grind treadmill of inflating numbers. Not a recreation of any existing game: the listed inspirations (Elden Ring, The Witcher, Dark Souls, Bloodborne, Diablo, Path of Exile) are references for *qualities* — layered lore, environmental storytelling, memorable bosses, item text, build depth — and nothing of theirs is reused.

## 2. The creative identity in brief

Full detail: `creative/CANON_CORE.md` (spoilers), `creative/WORLD_BIBLE.md`, `creative/COSMOLOGY.md`, `creative/HISTORICAL_TIMELINE.md`, `creative/FACTIONS_AND_RELIGIONS.md`.

**The premise players are told.** A year ago, on the night now called the Thornwake, the holy World Tree's roots erupted through the kingdom of Veldrenn as a devouring briar. You died that night. Today you climbed out of your own grave. You are *Unrooted*: something cut you loose from the Tree, and now you cannot stay dead — and each time you return, you remember a little less.

**The truth players uncover.** The Tree is a thorn in the side of a timeless stillness; the world is the wound around it. Its heartwood is the afterlife, and the afterlife is a larder of memory for the one frightened thing that planted it. The "corruption" is two opposed forces — the Tree's hunger (the Briar) and the wound healing shut (the Hush). The gods were its fruit, and mortals murdered them and have ruled in their names for twelve centuries. The kindly archivist who writes your journal has been present at every turning point in history.

**Why it sustains years of content.** The mythology is a ladder of reinterpretations. Each campaign Age overturns the meaning of the last without invalidating it: *the corruption is evil → the corruption is holy → the gods are dead → paradise is a mouth → the other corruption is mercy → what do we owe the dead?* Seven living civilizations, two lost ones, thirteen factions and a deliberately maintained register of open mysteries give writers room to work.

**Themes.** Memory and identity; the price of being remembered; faith maintained as mercy or as fraud; oaths and what they are for; whether preservation is love or appetite.

### Tone and presentation

Grave, humane, specific. Dry humour from people under pressure, never winks at the audience. Lore arrives sideways — in item text, graves, ledgers, songs, the way a room was left — and no character ever delivers the whole truth. Visually: muted, earthy world palettes cut by vivid magic. The Briar is *lush* (crimson sap, gold pollen-light, wet green); the Hush is *absent* (pale, desaturated, silent). The two must be legible at a glance and opposite in every sense.

## 3. Player characters

Full dossiers: `creative/CHARACTER_BIBLE.md`.

The four launch classes are four named protagonists with fixed histories and personal questlines; appearance is customised through cosmetics. Duplicate classes in a party are canon ("Echoes").

| Class | Character | Tradition | Combat identity | Personal question |
|---|---|---|---|---|
| **Warden** | Ser Maelis Corvane, oathbreaking shield-captain | Oathcraft / Oathbreak | Sword and shield; block-and-punish, stances, party protection | What is an oath for, when those you swore to were unworthy? |
| **Druid** | Liath Fenmoor, forbidden Rootspeaker | Greenspeech / Rootspeech | Mid-range control; thorn and beast forms, growth zones | What does it mean to preserve a nature that is not kind? |
| **Ravager** | Dregan Vosk, the Oathless | The Red Inheritance | Twin axes; momentum, risk-for-damage, the Hunger meter | Whose revenge is this — and whose hunger? |
| **Necromancer** | Lector Isidore Kell, disgraced scholar | Grainreading | Summoner-caster; "Readings" of the dead, memory as a resource | Is a person their memories? Who owns the dead? |

Class changes *how* the story is read — unique introductions, dialogue, personal quests, boss interactions, alternate outcomes, endings — never *whether* the core campaign can be completed.

## 4. Gameplay

### 4.1 Core loop

**Hub (Emberwick)** → accept quests, craft, talk, read the Ledger → **enter a region or dungeon** (solo or party) → fight, explore, discover → **boss / revelation** → loot, quest and lore progress persist → return changed.

Three nested loops: *moment* (dodge, read, punish — seconds), *run* (a dungeon with a narrative purpose — minutes), *chapter* (a region's truth — hours). Endgame adds a fourth: *mastery* (difficulty tiers with new mechanics, boss hunts, builds, collections).

### 4.2 Combat

- Real-time, server-authoritative, simulated at a fixed tick in a deterministic engine shared by client and server.
- Per class: a basic attack chain, four active abilities on short cooldowns, one ultimate, a dodge with brief invulnerability and a recovery cost, and a class resource that expresses the fiction (Oath, Verdance, Hunger, Recollection).
- Every dangerous enemy action is telegraphed (ground decal, wind-up animation, audio cue). Damage that cannot be read is a bug.
- Status effects and damage-over-time are few, distinct and visible: *Bleed*, *Thornbound* (root), *Pollen-blind*, *Brine-drunk* (confusion), *Hushed* (silence — abilities locked, colour drains), *Oathmarked*.
- Critical hits, attributes, passives, skill trees, affixes and legendary effects are all data definitions evaluated by the engine.
- Controls: keyboard + mouse first; touch (virtual stick + ability buttons) and gamepad through one input abstraction.

### 4.3 Progression

- **Attributes:** Might, Grace, Resolve, Insight — each useful to every class in a different way.
- **Skill trees:** three branches per class, each tied to an aspect of the character's story (e.g. Warden: *Vigil*, *Bulwark*, *Oathbreak*). Free respec; builds are for experimenting.
- **Equipment:** tiers Common → Fine → Rare → Relic → Legendary. Affixes roll from data tables; legendaries carry one rule-changing effect and a piece of the world's story.
- **Crafting and enchanting:** materials come from specific places and enemies; recipes are discovered; enchanting re-rolls or adds affixes at a transparent cost. No real-money shortcuts.
- **Death:** you return at the last waystone. No loss of items or experience. The cost is narrative — and the game keeps track.

### 4.4 Dungeons

Procedurally assembled from authored, modular rooms (combat, elite, secret, lore chamber, treasure, hazard, boss) using a seeded graph-then-layout generator. Every dungeon has a reason to exist in the story and at least one lore chamber that tells part of it. Detail: `technical/TECHNICAL_ARCHITECTURE.md`.

### 4.5 Endgame

Independent, parallel reasons to keep playing, none of which is "the same room with more health": difficulty tiers that add mechanics; named-boss hunting; legendary discovery; crafting mastery; faction reputation; seasonal challenges; achievements; cosmetic collection; group leaderboards. Detail: `business/LIVE_OPERATIONS_PLAN.md`.

### 4.6 Multiplayer

1–4 players per instance. Private parties by invite code, optional matchmaking, party leadership, reconnection into a running instance, graceful handling of leavers, per-player loot validated and granted by the server. Shared campaign milestones advance for everyone present who is eligible; personal quests and decisions stay per-player. Detail: `technical/TECHNICAL_ARCHITECTURE.md`, `creative/QUEST_ARCHITECTURE.md`.

## 5. Campaign and content plan

Detail: `creative/QUEST_ARCHITECTURE.md`, `creative/BOSS_BIBLE.md`.

| Age | Title | Regions | Delivery |
|---|---|---|---|
| I | The Awakening | Briarmarch · Sibbelwood · Saltwrit Mere | **Launch** — complete campaign with a real ending and hooks |
| II | The Forgotten Thrones | Glass Barrens · Karrowmark | Narrative expansion |
| III | The Godless Covenant | Aurenhold · Vessarine | Narrative expansion |
| IV | The Hollowing | Kharn Dorrach · altered earlier regions | Narrative expansion |
| V | The Unrooted | The Underroot | Narrative expansion; multiple endings |

The five Ages are long-term arcs and are not compressed into launch. Launch delivers Age I in seven chapters — from *The Man Who Buried You* to *The Wake* — with six launch bosses of full narrative weight, faction questlines, four personal questlines (opening acts), side quests that interlock, world events and secrets.

Boss roster (planned, all Ages): 6 regional primaries, 12 secondary bosses, 20 elite named enemies, 5 major story antagonists, 1 overarching antagonist revealed over years.

Narrative state uses a hybrid model: shared campaign milestones, per-character personal stories, optional faction allegiance, discoverable lore, and persistent decision flags that later Ages read. Decisions matter without forking the game into separate campaigns.

## 6. Technology

Detail: `technical/TECHNICAL_ARCHITECTURE.md`, `docs/adr/`.

- TypeScript monorepo. **Client:** Phaser 3 + Vite, React for out-of-game UI. **Game server:** Node.js + Colyseus, server-authoritative. **Platform API:** a modular monolith with strict module boundaries. **Data:** PostgreSQL (schema per module, migrations, ledgers), Redis only where needed. **Identity:** Keycloak (OIDC, PKCE, passkeys, MFA) behind a backend-for-frontend.
- A deterministic combat engine package is shared by client and server, so the Phase 1 single-player prototype and the Phase 3 authoritative server run the same rules.
- All game content is schema-validated data with a validation CLI in CI and a continuity ledger for lore.
- Docker for reproducible environments; CI with lint, type-check, tests, dependency scanning and build verification. Infrastructure is sized to real demand, starting minimal.

## 7. Accounts, security and trust

Detail: `technical/ACCOUNT_ARCHITECTURE.md`, `technical/SECURITY_ARCHITECTURE.md`, `technical/DATABASE_DESIGN.md`.

Identity, account management, player profile, game sessions, character persistence, inventory, payments/entitlements and administration are separate concerns with explicit permissions, even while they share infrastructure. No custom cryptography; no tokens in browser JavaScript; no trust in client-supplied roles, balances or ownership; no card data stored; every inventory, currency and reward change is transactional and ledgered; every sensitive admin action is authorised and immutably audited.

## 8. Business model

Detail: `business/MONETIZATION_STRATEGY.md`.

The whole game and its story are free. Revenue comes from cosmetics, an optional season pass with a real free track, an optional supporter membership, and sparing opt-in advertising that never interrupts play. Nothing sold changes combat power. Payment integrations stay disabled until tested and legally reviewed. Success is measured by retention and trust first, revenue second.

## 9. Live operations

Detail: `business/LIVE_OPERATIONS_PLAN.md`.

Three update tiers — monthly content, seasonal updates, narrative expansions — delivered through versioned content manifests, feature flags, server-controlled events and rollback. A role-based internal admin portal supports operations, support, narrative and security work. Cadence is a target sized to the team, not a promise.

## 10. Development plan

Detail: `DEVELOPMENT_ROADMAP.md`. Live state: `../PROJECT_STATUS.md`.

| Phase | Outcome |
|---|---|
| 0 | Creative and technical foundation (these documents) — **current** |
| 1 | Gameplay prototype: Warden, Briar-dead, Tithe Road Catacombs, Brother-Sexton Hollin Marsh |
| 2 | Accounts and backend foundation |
| 3 | Multiplayer |
| 4 | RPG systems; all four classes |
| 5 | Narrative implementation (Age I) |
| 6 | Content expansion and endgame |
| 7 | Commercial systems |
| 8 | Administration and live operations |
| 9 | Public beta |

Rule of the roadmap: one fully playable character and one polished dungeon before any breadth.

## 11. Top risks

| Risk | Mitigation |
|---|---|
| Scope far exceeds a small team | Strict phases; launch = Age I only; explicit cut-line in the roadmap; content as data |
| Original pixel art volume | Asset standards and atlas pipeline early; placeholder art through Phase 3; commission or license with a recorded licence register |
| Netcode feel in a browser | Shared deterministic engine, prediction/reconciliation designed in from Phase 1, two-browser tests from Phase 3 |
| Lore drift over years | Canon core + continuity ledger + automated content validation |
| Monetization eroding trust | Published trust charter; cosmetic-only; go/no-go gates before activation |
| Security incident | Standards-based identity, server authority, ledgers, audits, incident runbooks |
| Name/trademark conflict | Title configurable everywhere; clearance required before commercial release |

## 12. Open decisions for the owner

1. Approve (or redirect) the central mythology in `creative/CANON_CORE.md` — everything else hangs from it.
2. Confirm fixed named protagonists per class (recommended, required by the dossier depth requested) versus player-named characters.
3. Confirm launch scope: Age I, three regions, four classes.
4. Confirm the technical baseline in `CLAUDE.md` (notably the modular-monolith platform API and Keycloak).
5. Art sourcing approach: in-house, commissioned or licensed packs as a bridge.
