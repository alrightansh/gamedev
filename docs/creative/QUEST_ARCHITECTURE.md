# THORNWAKE — QUEST ARCHITECTURE

> **Status:** Phase 0 draft, Canon v0.1, awaiting approval. **Spoilers:** complete. Internal only.
> **Authority:** expands `CANON_CORE.md` §10 and §13. Where this file and CANON_CORE disagree, CANON_CORE wins.
> **Ownership boundaries:** boss mechanics live in `BOSS_BIBLE.md`; character dossiers and the *titles and bodies* of personal questlines (`pq.*`) live in `CHARACTER_BIBLE.md`; faction questline bodies (`fq.*`) live in `FACTIONS_AND_RELIGIONS.md`. This file owns the narrative *system*, the Age I main campaign (`mq.a1.*`), launch side quests (`sq.*`), world events (`we.*`), and the flag register.
> **Nothing here is implemented.** This is a specification.

## Contents

1. Narrative system design
2. Dialogue system
3. Launch campaign — Age I, *The Awakening* (`mq.a1.01`–`mq.a1.34`)
4. Side quests (Emberwick, Briarmarch, Sibbelwood, Saltwrit Mere)
5. World events, secret areas, lore chambers, dungeon narratives
6. Faction and personal questline integration points
7. Decision / consequence register (all `flag.*`)
8. Future arcs — Ages II–V (outline only)
9. Pacing, playtime and anti-grind principles
10. Names introduced in this document

---

## 1. Narrative system design

### 1.1 Principles

1. **Narrative is data.** Quests, dialogue, journal text, lore entries and flags are content files validated by schema (`packages/content-validation`), interpreted by `packages/narrative-engine`. No quest logic in scene code.
2. **The server owns narrative state.** The client renders and sends *intents* ("choose option 2", "interact with `loc` object"). The server validates the intent against the current state and the definition, then commits.
3. **State is per character, scenes are per instance.** Every character has their own quest states, flags and Ledger. A dungeon instance stages one version of a scene for everyone in it (§1.8).
4. **Every transition is idempotent.** Replaying an event, reconnecting, or crashing a room can never reset, skip or double-pay a quest (§1.9).
5. **Decisions are few, recorded and readable later.** A decision writes a typed flag listed in §7. If a choice does not write a flag that some later content is expected to read, it is flavour and must be labelled as such.
6. **Class changes texture, never access.** Class-conditional content adds lines, readings and optional discoveries. It never gates a main-quest objective (CANON §8).
7. **Curiosity is paid in meaning, not power.** Optional discoveries award lore, Ledger entries, cosmetics and small conveniences; the best combat rewards remain on the critical path and in endgame.

### 1.2 Entities

| Entity | Kind | Purpose |
|---|---|---|
| `QuestDef` | static | A quest: metadata, prerequisites, a state graph of stages, rewards. |
| `StageDef` | static | A node in the quest graph: objectives, on-enter effects, outgoing transitions. |
| `ObjectiveDef` | static | A countable or boolean goal resolved from server events. |
| `DialogueDef` | static | A dialogue tree (§2). |
| `FlagDef` | static | Declaration of a persistent flag: type, allowed values, scope, reveal tier. |
| `LedgerEntryDef` | static | Journal text in Orrin's hand, unlocked by effects. |
| `LoreDef` | static | A discoverable lore item (inscription, memory, item text) with reveal tier. |
| `QuestState` | per character | Current stage, objective counters, branch taken, timestamps, def version. |
| `FlagValue` | per character (or account) | Current value of a flag. |
| `DecisionRecord` | per character, append-only | Who chose what, when, in which instance, with which party. |
| `NpcRelation` | per character | Disposition and relationship tags with an NPC. |
| `FactionStanding` | per character | Reputation integer and derived rank per faction. |
| `Discovery` | per character | Lore/secret found. Account-level mirror for the codex. |

Static = shipped in a versioned content manifest. Per-character = PostgreSQL rows (see `DATABASE_DESIGN.md`); never a single JSON blob.

### 1.3 Quest state machine

Quest-level lifecycle:

```
            prerequisites met            player accepts / auto
 LOCKED ───────────────────▶ AVAILABLE ───────────────────────▶ ACTIVE
                                                                   │
                         ┌──────────────── stage graph ────────────┤
                         ▼                                         ▼
                     COMPLETED(outcome)                        FAILED(reason)
                         │                                         │
                         └────────── terminal, immutable ──────────┘
 Any non-terminal state ──content retired──▶ SUNSET (auto-resolved by migration rule)
```

- **LOCKED → AVAILABLE** is derived, never stored: recomputed from prerequisites whenever flags or completions change.
- **ACTIVE** carries a `stageId`. Stages form a directed acyclic graph; a transition fires when its condition holds (objectives complete, dialogue choice made, flag set, timer in an instance).
- **Branching** is expressed as multiple outgoing transitions from a stage. The branch taken is stored (`branchPath: string[]`) so later content can ask "how", not only "whether".
- **COMPLETED** carries an `outcome` id (e.g. `spared`, `slain`). Outcomes are declared in the definition; most quests have one.
- **FAILED** exists only where failure is *story* (an escort dies and the world moves on). Main quests cannot fail; they checkpoint and retry. A failed side quest sets a flag and may open a different quest. No quest fails because of a disconnect.
- **Abandon** returns a side quest to AVAILABLE with objective counters cleared, unless a stage is marked `pointOfNoReturn`. Main quests cannot be abandoned.
- **Terminal states are immutable.** Nothing un-completes a quest. Corrections are made by forward migration and an audit record.

Objective types (closed set, extendable by schema version): `kill` (enemy id / family / tag, count), `defeat_boss`, `reach` (location volume), `interact` (object id), `talk` (npc, dialogue node), `collect` (item def, count; `consume` yes/no), `deliver`, `survive` (seconds in instance), `defend` (object hp > 0 until event), `discover` (lore id), `choose` (decision id), `flag` (expression), `escort`. Each objective may be `optional` and may be `hidden` until met.

### 1.4 Flags

- Types: `bool`, `int` (bounded), `enum` (declared values), `set<enum>`.
- Scope: `character` (default) or `account` (codex, cosmetic unlocks, "has seen the Age I coda").
- Flags are **write-once by default** (`mutable: false`). A decision flag, once set, changes only through an explicit `supersede` effect in a later quest, which appends a new `DecisionRecord` rather than editing the old one.
- Every flag has a `revealTier` (see `NARRATIVE_CONTINUITY.md` §2) so tools can stop early content from testing late knowledge.
- Naming: `flag.a<age>.<snake_case>` for campaign flags; `flag.<class>.<…>` for personal; `flag.sq.<region>.<…>` for side content.

### 1.5 Conditions and effects (shared by quests and dialogue)

A small, total expression language — no scripting:

```
Condition := all[..] | any[..] | not(c)
           | flag(id, op, value)            | quest(id, state [, outcome])
           | class(in [...])                | faction(id, op, n)
           | relation(npc, op, n | tag)     | discovered(lore id)
           | chapter(op, n)                 | party(size op n | hasClass c)
           | itemOwned(def, n)              | contentFlag(feature id)

Effect    := setFlag | incFlag | addToSet
           | startQuest | advanceQuest | completeQuest(outcome) | failQuest(reason)
           | rep(faction, ±n)   | relation(npc, ±n | addTag | removeTag)
           | grant(rewardTable) | ledger(entry id) | discover(lore id)
           | playBark | cutscene | spawn(encounter id) | teleport(loc)
```

All effects that touch persistence are executed inside one database transaction per trigger, with an idempotency key (§1.9).

### 1.6 The Ledger (journal)

The journal is diegetic: it is written in Orrin Tallow's hand (CANON §9, law 11–12).

- Every `LedgerEntryDef` has `voice: orrin` and is written in third person, past tense, warm, exact, a little too interested.
- **Law 11 is a writing constraint:** a Ledger entry may omit, and may be dated wrongly early, but must never state a falsehood as an account. The validator cannot check truth; reviewers must. Entries are tagged `reviewedForLaw11: true` before ship.
- **Pre-written entries** (reveal ladder step 1): an entry may carry `appearsBefore: <quest/stage>`; the client shows it in the Ledger, slightly faded, before the event. Budget for Age I: **exactly four** pre-written entries plus the coda page. Scarcity is the point.
- Entries have variants by flag and class (`variants[]` with conditions; first match wins).
- Entries are never deleted. In Hush content (Age IV) entries may be displayed *struck through by a different hand* — reserved; do not use before Age IV.
- Before `mq.a1.06` the player has no Ledger; UI shows a plain objective tracker with no prose. This absence is deliberate.

### 1.7 NPC relations and faction reputation

- `NpcRelation`: `disposition` −100…100 plus tags (`trusts`, `owes_debt`, `knows_you_are_unrooted`, `lied_to`, `grieving`…). Dialogue conditions read both.
- **Imperfect memory** (CANON §8): NPCs who knew a player character before the Thornwake use a `misremembers` tag set; their lines reference a detail slightly wrong. Authors pick from the character's "what they misremember" list in `CHARACTER_BIBLE.md`.
- `FactionStanding`: integer −3000…+3000 mapped to ranks (*Hunted, Unwelcome, Stranger, Known, Trusted, Sworn*). The baseline inter-faction matrix (CANON §7) defines *spill*: gaining with one faction moves standing with its enemies by `matrix × 0.25`, capped so that no single quest locks a faction out.
- No faction can be permanently locked out of its **first** questline step; later steps may lock on declared flags.

### 1.8 Co-op progression

**Model: personal truth, shared scene.**

| Situation | Rule |
|---|---|
| Whose story does the instance stage? | The **party leader's** state at instance creation selects stage variants (`storyContext`). It is frozen for the life of the instance. |
| Who gets quest credit? | Every member whose own state has the quest ACTIVE (or AVAILABLE with auto-accept) and satisfies prerequisites. Credit is evaluated per character on the server. |
| Member is **ahead** (already completed) | Joins as a *Witness*: full combat loot, no duplicate unique quest rewards, a small repeatable "second telling" reward once per day. Votes do not count. Their flags are untouched. |
| Member is **behind** (lacks prerequisites) | Joins as a *Guest* after a spoiler warning. Combat loot yes; no quest credit; dialogue shown without choices. They must reach it in their own story. |
| Chapter boundaries | Matchmaking groups by chapter by default. Private parties may mix freely under the Witness/Guest rules. |
| Kill/collect objectives | Shared: any eligible member's event credits all eligible members in the instance (within the room, no range check for kills; `reach`/`interact` are per player unless marked `shared`). |
| Personal quests (`pq.*`) | Only the owning character advances. Others see the scene and get class-flavoured reaction barks. Two characters of the same class (Echoes, CANON law 10) each advance their own copy; dialogue acknowledges the doubling only in Hush-thinned locations. |

**Decisions.** Each `DecisionDef` declares a `mode`:

- `personal` — private dialogue; each player chooses for themselves; the scene does not change (e.g. what you tell Father Emeric).
- `party` — one outcome is staged. Eligible members vote within 45 s; majority wins; the leader breaks ties; non-voters abstain. Before voting the UI states plainly: *"This will be written in your Ledger."* The outcome is recorded for every eligible member who did not opt out.
- **Opt-out:** before the vote closes, an eligible member may "stand apart". Their quest remains at the pre-decision stage; they finish the instance as a Witness and may make the choice in their own run. Nobody can force a decision into another player's save, and nobody can veto the party's scene.
- Solo players choose directly. Timers never auto-pick a morally weighted option; if no eligible votes are cast, the scene waits.

`DecisionRecord` stores: decision id, chosen option, mode, instance id, party member character ids, whether the character voted with or against the outcome. Later writing may use that ("You argued against it. I wrote that down too.").

### 1.9 Idempotency and reconnection

1. **Events, not counters.** The game server emits narrative events with a unique id: `evt:{instanceId}:{seq}`. The narrative engine applies each event to a character at most once (`applied_events` unique on `(character_id, event_id)`, pruned when the instance closes and its results are folded in).
2. **Checkpointed instance state.** A room holds in-memory objective deltas and flushes to PostgreSQL at checkpoints: stage change, boss defeat, decision, every 60 s, and on any player leaving. A crashed room loses at most the delta since the last checkpoint — and never a stage transition, because those are synchronous commits.
3. **Completion is a transaction.** `completeQuest` runs in one transaction: lock the `quest_state` row; verify stage and conditions against the definition version; write terminal state; write flags and `DecisionRecord`s; grant rewards through the inventory/currency ledgers with idempotency key `qc:{characterId}:{questId}`; append the Ledger entries. A unique constraint on `(character_id, quest_id)` terminal rows makes a second attempt a no-op that returns the first result.
4. **Reconnect** reloads state from the database and rejoins the room with the reservation token. The client never tells the server what stage it is in.
5. **Dialogue intents** carry `(dialogueSessionId, nodeId, optionId)`; the server rejects choices for nodes the session is not on. A dropped connection mid-dialogue resumes at the last committed node; effects on nodes fire once per session.
6. **Reward claims** that happen outside quest completion (world-event chests, daily "second telling") use keys of the form `{source}:{characterId}:{period}`.
7. **Clock:** all timers are server time. Client time is never trusted.

### 1.10 Versioning and backward compatibility

- Every definition carries `id`, `schemaVersion` (shape of the file) and `rev` (content revision, integer, increments on any change). The content manifest lists `id → rev → hash`.
- `QuestState` stores the `rev` it was last evaluated under.
- **Compatibility rules (enforced by the validator against the previous manifest):**
  1. Ids are never reused or renamed (CANON §13).
  2. A shipped stage id may not be deleted while any migration path lacks a mapping.
  3. Adding an objective to a shipped stage requires `optional: true` or a `migrate` rule.
  4. A shipped outcome id may not be removed. A shipped flag's enum values may be added to, never removed.
  5. Reward tables may change going forward; granted rewards are never clawed back.
- **Migrations** live beside the definition: `migrate: [{ fromRev, when: stage X, to: stage Y, effects: [...] }]`. Applied lazily on character load, in a transaction, recorded in `quest_state_migrations`.
- **Sunset:** a retired quest declares how each non-terminal state resolves (`complete with outcome`, `refund and remove`). Its flags remain readable forever.
- **Feature flags:** `contentFlag(...)` conditions let a quest ship dark and be activated server-side; deactivation freezes it (ACTIVE states pause, never fail).

### 1.11 Schema sketches

```ts
// packages/game-definitions/src/narrative.ts  (sketch — not final)
import { z } from "zod";

const Id = (p: string) => z.string().regex(new RegExp(`^${p}\\.[a-z0-9_.]+$`));

export const Condition: z.ZodType<any> = z.lazy(() => z.union([
  z.object({ all: z.array(Condition) }),
  z.object({ any: z.array(Condition) }),
  z.object({ not: Condition }),
  z.object({ flag: Id("flag"), op: z.enum(["eq","ne","gte","lte","has"]), value: z.any() }),
  z.object({ quest: z.string(), state: z.enum(["available","active","completed","failed"]),
             outcome: z.string().optional() }),
  z.object({ class: z.array(z.enum(["warden","druid","ravager","necromancer"])) }),
  z.object({ faction: Id("faction"), op: z.enum(["gte","lte"]), value: z.number().int() }),
  z.object({ relation: Id("npc"), tag: z.string() }),
  z.object({ discovered: Id("lore") }),
  z.object({ chapter: z.number().int(), op: z.enum(["gte","lte","eq"]) }),
  z.object({ contentFlag: z.string() }),
]));

export const Effect = z.discriminatedUnion("do", [
  z.object({ do: z.literal("setFlag"), flag: Id("flag"), value: z.any() }),
  z.object({ do: z.literal("rep"), faction: Id("faction"), delta: z.number().int() }),
  z.object({ do: z.literal("relation"), npc: Id("npc"), delta: z.number().int().optional(),
             addTag: z.string().optional(), removeTag: z.string().optional() }),
  z.object({ do: z.literal("ledger"), entry: Id("jrn") }),
  z.object({ do: z.literal("discover"), lore: Id("lore") }),
  z.object({ do: z.literal("grant"), table: z.string() }),
  z.object({ do: z.literal("startQuest"), quest: z.string() }),
  z.object({ do: z.literal("spawn"), encounter: z.string() }),
]);

export const Objective = z.object({
  id: z.string(),
  type: z.enum(["kill","defeat_boss","reach","interact","talk","collect","deliver",
                "survive","defend","discover","choose","flag","escort"]),
  target: z.string(),
  count: z.number().int().positive().default(1),
  optional: z.boolean().default(false),
  hidden: z.boolean().default(false),
  shared: z.boolean().default(true),
  text: z.string(),                       // localisation key
});

export const Stage = z.object({
  id: z.string(),
  objectives: z.array(Objective),
  onEnter: z.array(Effect).default([]),
  pointOfNoReturn: z.boolean().default(false),
  transitions: z.array(z.object({
    to: z.string(),                       // stage id, or "@complete:<outcome>" / "@fail:<reason>"
    when: Condition.optional(),           // default: all non-optional objectives done
    effects: z.array(Effect).default([]),
  })).min(1),
});

export const QuestDef = z.object({
  id: z.string().regex(/^(mq\.a[1-5]|fq\.[a-z]+|pq\.(warden|druid|ravager|necromancer)|sq\.[a-z_]+|we\.[a-z_]+)\.\d{2}$/),
  schemaVersion: z.literal(1),
  rev: z.number().int().positive(),
  title: z.string(), summary: z.string(),
  kind: z.enum(["main","faction","personal","side","world_event"]),
  chapter: z.number().int().optional(),
  giver: Id("npc").nullable(),
  prerequisites: Condition.optional(),
  autoAccept: z.boolean().default(false),
  abandonable: z.boolean().default(true),
  locations: z.array(Id("loc")),
  startStage: z.string(),
  stages: z.array(Stage).min(1),
  outcomes: z.array(z.string()).min(1),
  decisions: z.array(z.object({
    id: z.string(), mode: z.enum(["personal","party"]),
    options: z.array(z.object({ id: z.string(), text: z.string(), effects: z.array(Effect) })).min(2),
  })).default([]),
  rewards: z.record(z.string(), z.string()),   // outcome id -> reward table id ("*" = any)
  followUps: z.array(z.string()).default([]),
  revealTier: z.number().int().min(0).max(5),
  migrate: z.array(z.any()).default([]),
});

export const FlagDef = z.object({
  id: Id("flag"), type: z.enum(["bool","int","enum","set"]),
  values: z.array(z.string()).optional(), scope: z.enum(["character","account"]).default("character"),
  mutable: z.boolean().default(false), revealTier: z.number().int().min(0).max(5),
  setBy: z.array(z.string()), readBy: z.array(z.string()), doc: z.string(),
});
```

`loc.*` (locations) and `jrn.*` (Ledger entries) are id prefixes this document needs beyond the CANON §13 list. They are **proposed additions**, logged for amendment in `NARRATIVE_CONTINUITY.md`.

### 1.12 Example quest content file

```yaml
# content/quests/main/a1/mq.a1.03.yaml
id: mq.a1.03
schemaVersion: 1
rev: 1
title: "The Man Who Buried You"
summary: >
  At the bottom of the Tithe Road Catacombs a gravedigger is still digging.
  He buried every body on this road for a year. He buried you.
kind: main
chapter: 1
giver: null
autoAccept: true
abandonable: false
prerequisites: { quest: mq.a1.02, state: completed }
locations: [loc.tithe_road_catacombs.sextons_cut]
revealTier: 1
startStage: approach
outcomes: [sexton_laid_down]
stages:
  - id: approach
    objectives:
      - { id: reach_cut, type: reach, target: loc.tithe_road_catacombs.sextons_cut, text: q.mq_a1_03.reach_cut }
      - { id: read_markers, type: discover, target: lore.tithe_road.unlettered_markers,
          optional: true, hidden: true, text: q.mq_a1_03.read_markers }
    transitions:
      - { to: confront }
  - id: confront
    onEnter:
      - { do: spawn, encounter: enc.boss.sexton.intro }
    objectives:
      - { id: hear_him, type: talk, target: dlg.sexton.before_the_spade, text: q.mq_a1_03.hear_him }
    transitions:
      - { to: fight }
  - id: fight
    pointOfNoReturn: true
    objectives:
      - { id: defeat, type: defeat_boss, target: boss.sexton, text: q.mq_a1_03.defeat }
    transitions:
      - to: "@complete:sexton_laid_down"
        effects:
          - { do: setFlag, flag: flag.a1.sexton_laid_down, value: true }
          - { do: discover, lore: lore.sexton.burial_book }
          - { do: startQuest, quest: mq.a1.04 }
rewards:
  "*": rt.mq_a1_03
followUps: [mq.a1.04]
# No ledger effect: the player has no Ledger until mq.a1.06. Orrin's entry for
# this night (jrn.a1.03) is found already written when the Ledger is first opened.
```

### 1.13 Example dialogue content file

```yaml
# content/dialogue/emberwick/dlg.orrin.the_ledger.yaml
id: dlg.orrin.the_ledger
schemaVersion: 1
rev: 1
speakerDefault: npc.orrin_tallow
revealTier: 1
entry:
  - { node: first_meeting, when: { not: { flag: flag.a1.has_ledger, op: eq, value: true } } }
  - { node: idle }
nodes:
  first_meeting:
    lines:
      - "Sit, sit. Mind the ink — it's the good ink, I only get it out for occasions."
      - "You'll want to know how long. A year, near enough. I've been keeping your place."
    options:
      - { id: keeping_place, text: "Keeping my place in what?", goto: the_book }
      - { id: who, text: "Who are you?", goto: who_he_is }
      - id: class_warden
        when: { class: [warden] }
        text: "That's a Vigil clerk's ledger. Where did you get it?"
        goto: warden_ledger
      - id: class_necromancer
        when: { class: [necromancer] }
        text: "You write a mortuary hand. Nobody has taught that in my lifetime."
        goto: necromancer_hand
  who_he_is:
    lines:
      - "Orrin Tallow. I keep the Ledgerhouse. Somebody has to write down who came through, or it's as though they never did."
    options:
      - { id: back, text: "And the book?", goto: the_book }
  warden_ledger:
    lines:
      - "Is it? I buy what comes down the road, Ser. A great many things came down the road that night."
    effects:
      - { do: relation, npc: npc.orrin_tallow, addTag: noticed_by_warden }
    options:
      - { id: back, text: "…Go on.", goto: the_book }
  necromancer_hand:
    lines:
      - "Old habits. I learned from someone very particular about her letters."
    effects:
      - { do: relation, npc: npc.orrin_tallow, addTag: noticed_by_necromancer }
    options:
      - { id: back, text: "The book.", goto: the_book }
  the_book:
    lines:
      - "This is yours. I've started it for you — forgive the liberty. People like you lose things. Small things first."
      - "Whatever you do out there, come and tell me, and I'll set it down. Then it stays. That's all I want. Truly."
    options:
      - id: take
        text: "[Take the Ledger]"
        effects:
          - { do: setFlag, flag: flag.a1.has_ledger, value: true }
          - { do: ledger, entry: jrn.a1.03 }      # already written: the night of the Sexton
          - { do: ledger, entry: jrn.a1.06 }
        goto: end_taken
      - id: hesitate
        text: "Why would you do this for a stranger?"
        goto: why
  why:
    lines:
      - "Because no one else can. I don't say that to be grand. I say it because it's so."
    options:
      - { id: take2, text: "[Take the Ledger]", goto: the_book }
  end_taken:
    lines:
      - "There. Now you're somewhere."
    end: true
  idle:
    lines:
      - { when: { chapter: 4, op: gte }, text: "You've been underneath. I can always tell. Tell me how it looked." }
      - { text: "Anything to set down?" }
    end: true
```

Note for reviewers: every Orrin line above is true as an account (law 11). "I learned from someone very particular about her letters" refers to Tessaly; nothing in Age I may explain it.

---

## 2. Dialogue system

### 2.1 Structure

- A `DialogueDef` is a graph of **nodes**. A node has ordered **lines** (each optionally conditional, with speaker override, emote and VO key), optional **effects** (fire once per dialogue session on entry), and either **options**, a `goto`, or `end`.
- **Entry rules**: an ordered list of `(condition → node)`; first match wins. This is how one NPC greets a Warden who broke the Silence differently from one who kept it.
- **Options** have `id`, `text`, optional `when` (hidden if false), optional `requires` (shown but locked, with a diegetic reason such as *"[You do not read Vigil cant]"*), `effects`, `goto`.
- **Hubs**: nodes tagged `hub: true` are return points for "ask about…" topic lists. Topics are options whose `when` typically tests `discovered(lore.*)` — finding things in the world gives you things to ask.
- **Interjections**: in co-op, a node may declare `interject: [{ class, line }]`; a present party member of that class speaks the line as a bark. They are reactions, not choices.
- **Barks**: one-line, non-modal, attached to triggers (`onAggro`, `onPhase`, `onPlayerDown`, `onLowHealth`, `onDeath`, `ambient`). Boss combat dialogue is barks only — combat is never paused.
- **Localisation**: all text is by key in shipped content; the YAML above inlines English for readability in authoring. The build extracts keys.

### 2.2 Authoring rules

1. Three options is the norm; five is the cap. One of them should be a question.
2. No option is labelled good or evil. Consequences are previewed only when a party decision will be recorded.
3. Class-specific options are marked with the class sigil and never contain information required to finish the quest.
4. NPCs do not explain the cosmology. They explain what they believe, in their culture's voice (naming palettes, CANON §6).
5. An NPC who knew the character before the Thornwake gets at least one `misremembers` line.
6. Every dialogue that can set a §7 flag is listed against that flag's `setBy`.
7. Orrin: never lies; often omits; asks more than he tells; is the only NPC who never misremembers the player.

### 2.3 Boss barks

Per boss: `intro` (≤3 lines, skippable after first hearing), `phase[n]` (1 line each), `classReact` (1 line per class with a canon tie), `taunt` (pool of 4–6, 20 s cooldown), `onPlayerDown` (pool of 3), `death` (1–3 lines, never skippable the first time), `echo` (1 line if two of the same class are present — Hush-thinned arenas only). Boss bark text is owned by `BOSS_BIBLE.md`; this system only defines the slots.

---

## 3. Launch campaign — Age I: *The Awakening*

**Scope:** 7 chapters, 34 main quests, regions Briarmarch (with the Emberwick hub), Sibbelwood, Saltwrit Mere. **Reveal budget:** *You are dead. The Briar is the holy Tree. The gods can die.* Nothing beyond tier 1 may be stated (see `NARRATIVE_CONTINUITY.md` §4).

**Format.** Each quest lists: summary · start / prerequisites / locations · objectives · enemies · dialogue beats · lore · decisions → flags · rewards · follow-up / optional. Rewards name reward-table intent; numbers are set in balancing. "Coin" is a placeholder for the base currency.

**Class tags** in dialogue beats: `[W]` Warden, `[D]` Druid, `[R]` Ravager, `[N]` Necromancer.

---

### Chapter 1 — The Man Who Buried You

*Tutorial chapter. One dungeon: the Tithe Road Catacombs. No hub, no Ledger, no map. The player learns to move, strike, dodge and read telegraphs, and learns one fact.*

#### mq.a1.01 — What the Dirt Remembers
- **Summary:** You wake in a sealed burial niche, in a shroud stitched with care, with dirt in your mouth and no memory of lying down. Thornwood has cracked the wall. You climb out.
- **Start:** automatic (new character). **Prereq:** none. **Locations:** `loc.tithe_road_catacombs.lower_loculi`.
- **Objectives:** break out of the niche; take up the grave-goods laid beside you (class starting weapon); leave the loculi.
- **Enemies:** none, then two Pricklings (`enemy.briar_dead.prickling`) as a first fight.
- **Dialogue beats:** none spoken. Class-specific waking thought (one line): `[W]` "The boy. Where is the boy." · `[D]` "It answered. I remember that it answered." · `[R]` "Chains. There were chains." · `[N]` "I saw it reading. I must not forget that I saw it reading."
- **Lore:** grave-goods were chosen by someone who knew what you were (`lore.tithe_road.grave_goods`). The shroud's stitching is neat and recent.
- **Decisions → flags:** none.
- **Rewards:** starting weapon, shroud-wrap chest piece. **Follow-up:** `mq.a1.02`. **Optional:** other niches hold other shrouded dead, each with one personal object placed in the hands.

#### mq.a1.02 — The Tithe Road Below
- **Summary:** The catacombs run under the old pilgrim road. The Briar has come through the ceilings like roots through a cellar; the buried are getting up. You fight toward the sound of a spade.
- **Start:** automatic. **Prereq:** `mq.a1.01`. **Locations:** `loc.tithe_road_catacombs.ossuary_walk`, `.pilgrims_rest`.
- **Objectives:** cross the Ossuary Walk; light the three grave-lanterns (checkpoints; teaches interact); survive the collapse ambush (teaches dodge); find the way down.
- **Enemies:** Pricklings, Thornhusks (`enemy.briar_dead.thornhusk`), one Briar-hound.
- **Dialogue beats:** a voice below, between spade-strokes, counting: "…four hundred and six. Four hundred and seven. Lie *down*, I said." No reply is possible yet.
- **Lore:** wall plaques date burials by YC; the newest all read autumn 1,186 (`lore.tithe_road.plaque_dates`). The player does not yet know the current year.
- **Decisions → flags:** none.
- **Rewards:** first ability unlock; a lantern (light radius tool). **Follow-up:** `mq.a1.03`. **Optional:** secret niche `loc.tithe_road_catacombs.unpaid_niche` — an empty, prepared grave with a blank marker (see §5.2).

#### mq.a1.03 — The Man Who Buried You
- **Summary:** Brother-Sexton Hollin Marsh buried every corpse the Thornwake left on this road and has not stopped. The Briar is in him now; he is still doing his job. He recognises you, and is furious that you will not stay buried.
- **Start:** automatic. **Prereq:** `mq.a1.02`. **Locations:** `loc.tithe_road_catacombs.sextons_cut`.
- **Objectives:** reach the Sexton's Cut; hear him; defeat `boss.sexton`.
- **Enemies:** `boss.sexton`; raised Pricklings in phase 2.
- **Dialogue beats:** "I did you *properly*. Shroud, coin, word said over. You've no business being up." · on phase: "I'll do it again. I'll do it as many times as it takes." · death: "…I never got the count right. There was always one more than the book."
- **Lore:** `lore.sexton.burial_book` — his register. Every entry has a name except a run of entries marked only "paid for, in advance".
- **Decisions → flags:** none. Sets `flag.a1.sexton_laid_down`.
- **Rewards:** first rare item (class-appropriate), the Sexton's Spade (unique two-hander / off-hand focus variant by class). **Follow-up:** `mq.a1.04`. **Optional:** `lore.tithe_road.unlettered_markers`.

#### mq.a1.04 — A Name and a Date
- **Summary:** Behind the Sexton is the last row he dug. One marker carries your name and the date of the autumn tithe-feast, 1,186. You climb out through Saint Edrec's Chapel into a morning that is a year too late, and walk toward the only smoke on the road.
- **Start:** automatic. **Prereq:** `mq.a1.03`. **Locations:** `loc.tithe_road_catacombs.last_row`, `loc.saint_edrecs_chapel`, `loc.tithe_road.south_stretch`.
- **Objectives:** read your marker; climb to the chapel; walk the road to the Emberwick palisade.
- **Enemies:** scattered Pricklings on the road; none in the chapel.
- **Dialogue beats:** the marker text (class variant; name, "of" origin, date, and one line in the Sexton's hand, e.g. `[W]` "Vigil. Brought down from the hill. No one came for her."). In co-op each player sees their own marker; a second player of the same class sees an identical stone beside the first, and no one comments.
- **Lore:** **Revelation 1 — you died.** `lore.self.grave_marker`. The chapel's Aurenthal relic niche is empty and its lamp is cold.
- **Decisions → flags:** *personal, flavour, recorded:* take a rubbing of your marker, break it, or leave it → `flag.a1.grave_marker` (`rubbing|broken|left`). Read by Orrin, by the class personal chain, and in Age IV.
- **Rewards:** chapter XP; cosmetic "Grave-dirt" character aura (account). **Follow-up:** `mq.a1.05`. **Optional:** chapel register (`lore.chapel.register_1186`), the first writing sample for `sq.emberwick.01`.

---

### Chapter 2 — Emberwick

*Hub chapter. Systems open: Ledger, vendors, stash, party/matchmaking board, factions. Combat stays close to the walls.*

#### mq.a1.05 — Last Lantern on the Road
- **Summary:** Emberwick was a waystation; it is now a refugee town behind a palisade of doors and cart-beds. Captain Jessamy Roake of the Wakeful has a rule about things that walk out of the catacombs. The Ledger-Keeper talks her out of it.
- **Start:** `npc.jessamy_roake` (gate). **Prereq:** `mq.a1.04`. **Locations:** `loc.emberwick.south_gate`, `loc.emberwick.market_cross`.
- **Objectives:** approach the gate; answer Roake's three questions; follow the Ledger-Keeper inside.
- **Enemies:** none.
- **Dialogue beats:** Roake: "Name. Where from. And cut your palm — I want to see what comes out." (Red blood, no sap.) · "It's been a year. Nobody walks up that road. Nobody." · Orrin, arriving out of breath: "Captain — this one's expected. I've a page open."
- **Lore:** the current date: 1,187 YC. The word *Thornwake*. What the Briar did to Caer Aldren, as rumour.
- **Decisions → flags:** *personal:* how you answer Roake — truth ("I woke in a grave"), a lie, or silence → `flag.a1.roake_first_answer` (`truth|lie|silence`); seeds `relation(npc.jessamy_roake)`.
- **Rewards:** access to Emberwick; `rep.faction.wakeful` small. **Follow-up:** `mq.a1.06`. **Optional:** overhear refugees arguing about whether the Canopy has abandoned Veldrenn.

#### mq.a1.06 — The Ledger
- **Summary:** Orrin Tallow keeps the Ledgerhouse: a registry of everyone who has come down the road. He has started a book for you. He gives it to you as if it were nothing.
- **Start:** `npc.orrin_tallow`. **Prereq:** `mq.a1.05`. **Locations:** `loc.emberwick.ledgerhouse`.
- **Objectives:** speak with Orrin (`dlg.orrin.the_ledger`); take the Ledger; read the first pages.
- **Enemies:** none.
- **Dialogue beats:** see §1.13. "People like you lose things. Small things first."
- **Lore:** the Ledger UI unlocks. Its first entry describes the fight with the Sexton — written, by the ink, some days ago (**pre-written entry 1 of 4**). No NPC remarks on it. Do not highlight it.
- **Decisions → flags:** sets `flag.a1.has_ledger`. Class notice tags on Orrin (`noticed_by_warden`, `noticed_by_necromancer`).
- **Rewards:** the Ledger (journal, codex, quest log). **Follow-up:** `mq.a1.07`; unlocks `sq.emberwick.01`, `.09`. **Optional:** ask Orrin about the catacombs: "Brother Hollin was a careful man. I'd see him right, if you've the time." (No quest; a true statement.)

#### mq.a1.07 — What the Wakeful Hold
- **Summary:** A Briar bloom comes at the north palisade at dusk. You stand a wall with the Wakeful and meet, in one bad evening, most of the people who will want something from you.
- **Start:** `npc.jessamy_roake`. **Prereq:** `mq.a1.06`. **Locations:** `loc.emberwick.north_palisade`, `loc.emberwick.market_cross`.
- **Objectives:** hold the palisade through three waves (`defend`); burn the bloom's heart-stem; report; speak to any three of: Brenna Colt, Factor Piero Lank, Father Emeric Holloway, Hale Thornless, Sister Penitent Ruth, Tomasin Wick.
- **Enemies:** Pricklings, Thornhusks, Briar-hounds; a Tithe-bearer (mini-elite) carrying a harvest basket.
- **Dialogue beats:** Roake: "You fight like someone who isn't afraid of it. That's either very useful or very bad." · Emeric, blessing the dead: "Aurenthal sees. He sees even here. I have to believe the light is only late."
- **Lore:** Tithe-bearers *collect* — the Briar harvests, it does not merely kill. Introduces `we.emberwick.01`.
- **Decisions → flags:** none. Faction first-steps unlock (§6.1).
- **Rewards:** vendor access, stash, party board. **Follow-up:** `mq.a1.08`. **Optional:** Wick, shy, asks to look at your Ledger "for the lettering" → `sq.emberwick.01`.

#### mq.a1.08 — Unrooted
- **Summary:** You are killed, or you watch another like you be killed, and come back by the Wakeful's fire with something missing. Roake shows you what she keeps in the cooper's yard: a man who came back too many times.
- **Start:** `npc.jessamy_roake`. **Prereq:** `mq.a1.07`. **Locations:** `loc.emberwick.coopers_yard`, `loc.emberwick.chapel_tent`.
- **Objectives:** follow Roake to the cooper's yard; face the Hollow, Ansel Pike; hear Sister Penitent Ruth and Father Emeric disagree about what you are; return to Orrin.
- **Enemies:** none (Pike is caged and inert; he can be struck — he does not react).
- **Dialogue beats:** Roake: "Ansel Pike. Sergeant. Best I had. Came back eleven times. After the eleventh he didn't know my name. After the twelfth he didn't know his." · Ruth: "The Mother didn't want you. That's what you are. Something she spat out." · Emeric: "Or something she spared." · Orrin, on return: "Unrooted is the word people use. I'd not let it frighten you. I've written down what you've lost. It's not gone if it's written."
- **Lore:** **the Unrooted** defined in folk terms: cannot stay dead; lose memory; end as Hollows. First post-death Ledger entry appears: a small memory, lost (class variant; narrative only, CANON law 8).
- **Decisions → flags:** *personal:* tell Emeric you died → `flag.a1.emeric_knows_unrooted` (bool). Feeds his chain.
- **Rewards:** respawn at Wakeful fires (system unlock); `sq.emberwick.07` available. **Follow-up:** `mq.a1.09`. **Optional:** Pike's belongings (`sq.emberwick.07`).

#### mq.a1.09 — The Tithe Road
- **Summary:** Roake needs eyes north. Half a day up the road you find the convoy that never arrived on the night: prison-carts, chained dead, and waybills. People were being taken to Caer Aldren *before* the Briar came.
- **Start:** `npc.jessamy_roake`. **Prereq:** `mq.a1.08`. **Locations:** `loc.tithe_road.north_stretch`, `loc.tithe_road.the_carts`.
- **Objectives:** scout three waymarks; investigate the carts; recover the waybills; deal with the three chained prisoners the Briar has kept alive; return.
- **Enemies:** Thorn Vigil outriders (first appearance, `enemy.thorn_vigil.outrider`); Briar-dead.
- **Dialogue beats:** a prisoner, thorn through the wrist-chain, lucid: "They said pilgrims. They said the Under-Shrine. I'm a *baker*." · `[R]` standing at an empty set of manacles: "These were mine." · `[W]` on the waybill seal: "That's the Vigil's quartermaster seal. That's *our* seal."
- **Lore:** the waybills list "pilgrims for the Under-Shrine" with a countersign device of a closed hand (`lore.tithe_road.waybills`). First use of the word *Tithe* in its true sense.
- **Decisions → flags:** *party:* the kept prisoners — cut them free (they will bleed out, but as themselves), leave them rooted (alive, in pain, kept), or carry one back for Brenna/Ruth to attempt → `flag.a1.tithe_prisoners` (`freed|left|carried`).
- **Rewards:** chapter XP, a Vigil outrider's blade or equivalent; `rep.faction.wakeful`. **Follow-up:** `mq.a1.10`; `sq.briarmarch.06`. **Optional:** `[R]` only — your cart number scratched in the wood; begins `pq.ravager` thread.

---

### Chapter 3 — The Crown of Thorns

*First open region: the Briarmarch. Villages, hedged fields, the hill of Caer Aldren on every horizon.*

#### mq.a1.10 — Harrowfield
- **Summary:** The village of Harrowfield is alive, tidy and hedged in by Briar that parts for its people. They are not prisoners. They have been tithing voluntarily, one household a month, and they are angry that you have come to save them.
- **Start:** `npc.jessamy_roake`. **Prereq:** `mq.a1.09`. **Locations:** `loc.briarmarch.harrowfield`, `.harrowfield.threshing_floor`.
- **Objectives:** enter Harrowfield; speak with Reeve Alys Cotter; witness the count; defeat or evade the Tithe-Bearer of Harrowfield; learn where the tithe goes.
- **Enemies:** `elite.tithe_bearer_of_harrowfield`; Briar-hounds; (optionally) Harrowfield militia if provoked.
- **Dialogue beats:** Alys Cotter: "We lost four at the feast and none since. Emberwick loses that in a week. Tell me which of us is the fool." · A child: "My gran went up the hill. She's in the hedge now. She keeps the foxes off."
- **Lore:** the Briar *keeps* what it takes; villagers recognise the taken in the growth. First mention of Mother Agnes Tarrow.
- **Decisions → flags:** *party:* stop this month's tithe by force, let it proceed, or take the place of the chosen household's son for the walk up the hill (an Unrooted cannot be harvested — the Briar rejects you, and Harrowfield sees it) → `flag.a1.harrowfield` (`broken|permitted|stood_in`).
- **Rewards:** region map; `rep.faction.briarsworn` ± by choice. **Follow-up:** `mq.a1.11`; `sq.briarmarch.09`. **Optional:** the hedge has faces if you look (`lore.briarmarch.kept_faces`).

#### mq.a1.11 — The Open Hand
- **Summary:** The Thornwake Communion holds its services in a roofless tithe-barn. Mother Agnes Tarrow was the first living person the Briar took and let go. She wants to talk. She is gentle and persuasive, and she is not lying.
- **Start:** automatic on entering the barn precinct. **Prereq:** `mq.a1.10`. **Locations:** `loc.briarmarch.tithe_barn`.
- **Objectives:** attend or interrupt the service; speak with Agnes Tarrow; leave the barn (by her leave or through her congregation).
- **Enemies:** Briar-Sworn congregants and `elite.sister_oda` if the meeting turns; none if it does not. (`boss.first_pricked` is **not** fought here; see `BOSS_BIBLE.md` for her encounter gating.)
- **Dialogue beats:** Agnes: "Everyone you have ever buried is gone, child. Everyone *she* takes is still here. I can hear my husband in the east hedge. Can you say as much for yours?" · to an Unrooted: "Oh. Oh, you poor thing. She can't hold you at all, can she."
- **Lore:** the Communion's doctrine: to be harvested is to be kept. Agnes names the hill: "The Marshal keeps the old shrine now. He understands. He always did."
- **Decisions → flags:** *personal:* `flag.a1.agnes_parley` (`heard|refused|attacked`). `attacked` makes the Communion hostile region-wide and closes `fq.briarsworn` beyond step 1.
- **Rewards:** XP; if `heard`, a Briar-Sworn token that opens hedge-paths (shortcut network). **Follow-up:** `mq.a1.12`. **Optional:** Sister Penitent Ruth's daughter is in the congregation (`sq.emberwick.06`).

#### mq.a1.12 — Vigil Cant
- **Summary:** The outer wards of Caer Aldren are held by knights of the Oaken Vigil with thorn through their mail, keeping watch-rotas to the hour. They are not mindless. They are on duty.
- **Start:** `npc.jessamy_roake` or automatic at the Ward-Road. **Prereq:** `mq.a1.11`. **Locations:** `loc.caer_aldren.outer_wards`, `.ward_road`, `.almoners_gate`.
- **Objectives:** break three watch-posts; recover a Vigil order-slate; get it read (by a Warden in the party, by Ser Wymond if spared, or by Wick in Emberwick); find the way to the Gate.
- **Enemies:** Thorn Vigil footmen, crossbowmen, a sergeant; `elite.ser_wymond`.
- **Dialogue beats:** Wymond: "I swore to the Crown and then I swore to the Thorn, and do you know, they asked for the same thing." · `[W]` he half-knows her: "Corvane? No. Corvane was the tall one. Corvane *left*." · order-slate, once read: "By the Marshal's hand: the Silence holds. Admit no pilgrim who does not walk willingly. The Mother has no use for the dragged."
- **Lore:** the Vigil serves the Briar *under orders*, and the orders predate the Thornwake in their phrasing. Edmund Crayle named as Marshal.
- **Decisions → flags:** *party:* Ser Wymond — kill, or accept his yielded sword → `flag.a1.wymond` (`slain|yielded`). Feeds `sq.briarmarch.03`.
- **Rewards:** Vigil-pattern armour piece; the order-slate (key item). **Follow-up:** `mq.a1.13`. **Optional:** the Almoners' Gate postern leads to `sq.briarmarch.07`.

#### mq.a1.13 — The Gate-Thorn
- **Summary:** Ser Aldous Penn held the Great Gate on the night and did not leave it. The Briar grew him into the gate: he is the lock now. He is polite about it.
- **Start:** automatic at the Great Gate. **Prereq:** `mq.a1.12`. **Locations:** `loc.caer_aldren.great_gate`.
- **Objectives:** approach the Gate; defeat `boss.gate_thorn`; pass into the inner city.
- **Enemies:** `boss.gate_thorn`; Vigil crossbowmen on the wall-walk.
- **Dialogue beats:** "State your business in Caer Aldren. …I'm sorry. I'm obliged to ask. I can't seem to stop." · `[W]` "Captain. You came back up the stairs. They said you wouldn't." *(This line must stay ambiguous; it is true.)* · death: "Gate's open. Somebody log it. Somebody — the book's in the —"
- **Lore:** the gate-log (`lore.caer_aldren.gate_log`): the last entries on the night record tithe-carts admitted, the King's party descending, and "Sh.-Capt. Corvane and H.R.H. — *down*." For non-Warden players it is one line among many.
- **Decisions → flags:** none. Sets `flag.a1.gate_open`.
- **Rewards:** boss loot table; fast-travel point (Great Gate). **Follow-up:** `mq.a1.14`. **Optional:** the porter's lodge holds the second writing sample for `sq.emberwick.01`.

#### mq.a1.14 — The Hollow Court
- **Summary:** The inner city is a garden. The throne hall is empty, roofed in blossom, and the throne has been lifted out of the floor by something that came up beneath it. Vigil-Marshal Edmund Crayle speaks to you from the gallery, once, courteously, and leaves you the stairs.
- **Start:** automatic. **Prereq:** `mq.a1.13`. **Locations:** `loc.caer_aldren.inner_city`, `.throne_hall`.
- **Objectives:** cross the inner city; enter the throne hall; hear Crayle; find the Pilgrim Stair.
- **Enemies:** Thorn Vigil honour guard (after Crayle leaves); Thornhusks in court dress.
- **Dialogue beats:** Crayle: "You're one of the unkept. I've wondered what she'd make of you. Nothing, it turns out. That must be very lonely." · "His Majesty is at his devotions. Go down and see what a king is for." · `[W]` "Maelis." A long pause. "I am glad it was quick. I made certain it was quick." · `[R]` he looks a moment too long: "You've your mother's — no. No matter."
- **Lore:** Crayle believes; he is not mad. The throne's dais is a well-cap.
- **Decisions → flags:** *personal:* what you say to Crayle → `flag.a1.crayle_first_words` (`defiance|question|silence`); read at the finale.
- **Rewards:** XP. **Follow-up:** `mq.a1.15`. **Optional:** the royal nursery (`lore.caer_aldren.nursery`): a child's bed, a wooden knight, a Vigil captain's cloak folded on the chair.

---

### Chapter 4 — The Under-Vault

*One long dungeon in three tiers. The chapter's question is "what is the Vigil for"; its answer is "this".*

#### mq.a1.15 — The Pilgrim Stair
- **Summary:** Four hundred steps down under the throne, worn in the middle by eleven centuries of feet going one way. The walls are carved with the names of kings. The steps are not carved with anything.
- **Start:** automatic. **Prereq:** `mq.a1.14`. **Locations:** `loc.under_vault.pilgrim_stair`, `.landing_of_the_blood`.
- **Objectives:** descend the stair; pass three warded landings (each demands a clause of the Vigil oath — solved by combat, or spoken by a Warden); reach the last door.
- **Enemies:** Thorn Vigil Inner Ring; Tithe-bearers ascending with empty baskets.
- **Dialogue beats:** ward-voices: "*Obey the Crown.*" "*Guard the Blood.*" "*Keep the Silence.*" · `[W]` on the stairs, unprompted: she is humming. She does not know the tune's name. She stops. · at the last door, a great deal of old blood, and four Vigil swords laid neatly.
- **Lore:** `lore.under_vault.last_door` — somebody died here on the night, facing *up* the stairs.
- **Decisions → flags:** none.
- **Rewards:** XP; Inner Ring signet (key). **Follow-up:** `mq.a1.16`. **Optional:** `[W]` the humming triggers `pq.warden` thread; **pre-written entry 2 of 4** appears here for all classes: a Ledger line describing "the room of rolls" before you enter it.

#### mq.a1.16 — The Roll of Names
- **Summary:** Beyond the door is not a dungeon but an office. Shelves of tithe-rolls: every person given to the root since about the thirtieth year of the Covenant, entered in clerks' hands, countersigned by a king and a marshal each generation. It is very well organised.
- **Start:** automatic. **Prereq:** `mq.a1.15`. **Locations:** `loc.under_vault.roll_room` (lore chamber).
- **Objectives:** read three rolls (earliest, a famine year, the last); find the final entry; decide what to do with the rolls.
- **Enemies:** a Reliquary-pattern clerk construct that defends the shelves only if the rolls are removed or burned.
- **Dialogue beats:** the last entry: "T. Aldervane, H.R.H., aet. 9 — *received late*." · `[N]` "This is an index. Somebody meant these people to be *findable*." · `[R]` a roll from 1,186: your name, and against it, in a different ink, the closed-hand device.
- **Lore:** **the Root-Tithe** — its age (c. 30 YC), its regularity, the Vigil's role. `lore.under_vault.tithe_rolls`. The earliest roll's heading has a word scraped out, leaving "Th—" (reserved; do not expand).
- **Decisions → flags:** *party:* the rolls — carry them out for Princess-Regent Iselde, for Roake and the Wakeful (to be read aloud), for Wick (to be copied), or burn them → `flag.a1.tithe_rolls` (`to_iselde|to_wakeful|to_wick|burned`).
- **Rewards:** XP; a roll-case (quest item) unless burned. **Follow-up:** `mq.a1.17`. **Optional:** the earliest clerk's hand is the third sample for `sq.emberwick.01` (unavailable if burned before sampling — Wick's chain has a fallback sample; see §4.1).

#### mq.a1.17 — The Rooted King
- **Summary:** Aldric IV sits where his fathers knelt. The root has grown up through the throne-well and through him, and he has let it, because he was told the kingdom would stand as long as the line was *in* the root. He is the kingdom now. It is very quiet down here.
- **Start:** automatic. **Prereq:** `mq.a1.16`. **Locations:** `loc.under_vault.the_well`.
- **Objectives:** enter the Well; defeat `boss.rooted_king`.
- **Enemies:** `boss.rooted_king`; root-spawned Thornhusks wearing tithe-shifts.
- **Dialogue beats:** "We paid. Every year We paid. Tell them the King *paid*." · `[W]` "Corvane. You brought him. I knew you would; you were always the obedient one." · `[R]` "I had another boy. North. I never asked his name. It was kinder." *(True, unexplained; tier-2 payoff.)* · death: "Is it still standing? Tell Us it's still standing."
- **Lore:** the King believed the Tithe bought the realm's fortune; that belief is `lore.aldervane.the_bargain`. The root he sits in is pale-barked, gold-veined — identical to the "holy wood" of every Canopy altar.
- **Decisions → flags:** none. Sets `flag.a1.rooted_king_dead`.
- **Rewards:** regional boss loot; first legendary-eligible drop table; chapter cosmetic. **Follow-up:** `mq.a1.18`. **Optional:** a child's wooden knight is lodged in the root above head height.

#### mq.a1.18 — Holy Root
- **Summary:** With the King dead, the well opens downward and you see what the root is a root *of*. Crayle is already gone — out through the pilgrim-sally with a boy who walks beside him and leaves blossom in his footprints. You carry the news back to a town that prays to that tree.
- **Start:** automatic. **Prereq:** `mq.a1.17`. **Locations:** `loc.under_vault.the_well`, `loc.emberwick.chapel_tent`, `.market_cross`.
- **Objectives:** look down the well; find the sally-port and the two sets of tracks; return to Emberwick; report to Roake; meet Dame Petra Hallow, envoy of the Court-in-Exile; decide what Emberwick is told.
- **Enemies:** none on return; a Thorn Vigil rear-guard at the sally-port.
- **Dialogue beats:** Emeric, shown a sliver of the root: "That's altar-wood. That is consecrated — where did you *get* this?" · Petra Hallow: "Her Highness thanks you for your service to the Crown and asks that what you saw below remain, for now, a matter for the Crown." · Orrin: "You look as though you've seen the underside of something. Tell me exactly. Leave nothing out."
- **Lore:** **Revelation 2 — the Briar grows from the Mother-Bough.** The corruption and the holy Tree are one plant. Tobren Aldervane is alive and changed (the name *Thornling Prince* is a Wakeful coinage after this quest).
- **Decisions → flags:** *personal (recorded), with a public consequence chosen by the party leader's vote rule:* tell Emberwick the root is holy root, or keep the Silence as the envoy asks → `flag.a1.emberwick_told_root` (`told|kept_silence`). `told` shakes the chapel, strengthens the Communion's recruiting, hardens the Wakeful. `kept_silence` earns the Court's favour and a debt.
- **Rewards:** chapter completion; `rep` shifts (`faction.aldervane`, `faction.canopy`, `faction.wakeful`) by choice. **Follow-up:** `mq.a1.19`. **Optional:** `sq.emberwick.04` step 2 (Emeric); hand over or withhold the rolls per `flag.a1.tithe_rolls`.

---

### Chapter 5 — The Thousand-Leaf

*Second region: the Sibbelwood. The tracks go east into the forest. The forest is a person, in pieces.*

#### mq.a1.19 — Where the Road Goes Green
- **Summary:** Hale Thornless, a Kindred man who left the Wood and is despised for it, agrees to guide you in. He teaches you the rules: do not name what you are looking for; do not sleep under oak; if the path is easy, it is not yours.
- **Start:** `npc.hale_thornless`. **Prereq:** `mq.a1.18`. **Locations:** `loc.sibbelwood.eaves`, `.the_green_road`.
- **Objectives:** follow Hale through the Eaves; survive the path rearranging (`we.sibbelwood.01` tutorial); find Crayle's trail (blossom that does not belong to the Wood); reach the Low Tarn boundary stones.
- **Enemies:** Sibbel-kin (`enemy.sibbel_kin.*`: bramble-boar, lantern-moths, root-walkers).
- **Dialogue beats:** Hale: "You'll hear people say the Wood is kind. Those people are still in it." · `[D]` the Wood speaks under her hearing, many voices, one word: *down, down, down* — and then, distinctly, flinches from her.
- **Lore:** Briar blossom is *foreign* here; the Wood's own growth recoils from it. The Wood and the Briar are not allies.
- **Decisions → flags:** none.
- **Rewards:** region map (unstable: redraws); Hale as travelling contact. **Follow-up:** `mq.a1.20`. **Optional:** Ysmaric survey stone (`sq.sibbelwood.08`).

#### mq.a1.20 — Low Tarn
- **Summary:** Low Tarn is a lake-grove village that should have been swallowed years ago. Something antlered walks its bounds every night and nothing of the Wood crosses. The Marshal and the boy passed through; the Hart let them. It will not let you.
- **Start:** Grove-elder `npc.orrish_tarn`. **Prereq:** `mq.a1.19`. **Locations:** `loc.sibbelwood.low_tarn`, `.tarn_bounds`.
- **Objectives:** speak with the elder; witness a leaf-giving; learn why the Hart barred you (you carry no record — it cannot tell what you are); get past the Hart — by defeating `boss.tarnwatch_hart`, or by the sparing path (`sq.sibbelwood.02`).
- **Enemies:** `boss.tarnwatch_hart` (optional kill); Sibbel-kin outside the bounds.
- **Dialogue beats:** Orrish: "It was here before my grandmother. We don't ask it why. You don't ask the roof why." · `[D]` returning to her own grove: people know her, warmly, and have her brother's name wrong. · a villager on the boy: "He was polite. Things grew where he stood. The Hart *bowed*."
- **Lore:** leaf-giving: the old walk into the Wood to be taken up. The Kindreds consider this the good death.
- **Decisions → flags:** *party:* `flag.a1.tarnwatch_hart` (`slain|spared`). If slain, Low Tarn's bounds begin to fail (visible in later visits; world event frequency rises).
- **Rewards:** boss/secondary loot if slain; a Hart-token charm if spared (non-combat utility). **Follow-up:** `mq.a1.21`. **Optional:** `sq.sibbelwood.05`.

#### mq.a1.21 — The Moot of Hollows
- **Summary:** The Grove-Mothers meet inside a ring of hollow trees. Maedra Hollowroot argues the Wood must be defended to the last leaf-giver. Hale Thornless, admitted on your word, argues that the Kindreds should walk out while they can. Groves are going silent and nobody will say what that means.
- **Start:** `npc.maedra_hollowroot`. **Prereq:** `mq.a1.20`. **Locations:** `loc.sibbelwood.moot_of_hollows`.
- **Objectives:** attend the Moot; speak for one side, both, or neither; undertake the Moot's proof (clear a silent grove's approaches); return with what you saw.
- **Enemies:** Sibbel-kin maddened near the silent grove; `elite.unleafed_stag` on the approach.
- **Dialogue beats:** Maedra: "The Wood fed your grandmothers and it will feed on you. That is not cruelty. That is being part of something." · Hale: "An orchard feeds the apples too. Right up until." · `[D]` Maedra, privately: "You spoke *down*, child. I felt it in my teeth. Do not tell the Moot. I will carry that for you." *(She is protecting more than Liath; tier-1 content must not say what.)*
- **Lore:** "silent groves" — places the Wood has stopped speaking of. The Marshal asked the Moot for passage to "the oldest root in the Wood" and Maedra granted it.
- **Decisions → flags:** *party:* `flag.a1.moot_side` (`greenoath|leavers|neither`). Drives `fq.greenoath` branch and who stands with Emberwick at the finale.
- **Rewards:** `rep.faction.greenoath` ± ; Moot-right (vendor/crafting access). **Follow-up:** `mq.a1.22`. **Optional:** `sq.sibbelwood.03`.

#### mq.a1.22 — The Unspoken Glade
- **Summary:** The silent grove is not dead and not Briar-taken. It is pale, and soundless, and there are house-platforms in the trees with nothing on them — no rot, no ash, no things. Nobody in the Wood can tell you the village's name. When you ask, they forget the question.
- **Start:** automatic. **Prereq:** `mq.a1.21`. **Locations:** `loc.sibbelwood.unspoken_glade`.
- **Objectives:** enter the Glade (audio drops out; UI nameplates blank; colour drains); search the platforms; find the one object that remains (a child's whistle that makes no sound); survive what lives here; leave.
- **Enemies:** the Hushed (`enemy.hushed.*`, first appearance) — slow, pale, silent, unnamed on the HUD.
- **Dialogue beats:** none inside. Outside, Hale: "What glade?" Then, frowning: "…We were going somewhere." · Orrin, later, is the only NPC with a strong reaction: he puts down his pen. "Don't go back there. Please. I can't — there's nothing there to write."
- **Lore:** **the Hush**, unnamed (the word is not used in Age I by any NPC; the Ledger calls it "the quiet place"). It is the opposite of the Briar in every sensory respect. The Briar does not grow into it.
- **Decisions → flags:** none. Sets `flag.a1.entered_unspoken_glade`. Death here costs no extra and the usual Ledger loss-line does not appear — the page is simply blank.
- **Rewards:** the Soundless Whistle (key item; reserved for Age IV). **Follow-up:** `mq.a1.23`. **Optional:** a grey pilgrim sits at the Glade's edge, facing in. They have no nameplate and one line: "It's all right. It doesn't hurt. It's the only thing that doesn't." They are gone on return. (`lore.sibbelwood.grey_pilgrim`; identity reserved.) → `sq.sibbelwood.09`.

#### mq.a1.23 — Grove-Mother
- **Summary:** Maedra led the Marshal to the oldest root herself. She will not let you follow. She has done something to the boy at Crayle's asking — a grafter's work — and she believes she has bought the Wood a truce with what is under it.
- **Start:** automatic at the Heartgrove approach. **Prereq:** `mq.a1.22`. **Locations:** `loc.sibbelwood.heartgrove_approach`, `.grafting_house`.
- **Objectives:** confront Maedra; defeat `boss.grove_mother`; search the grafting-house.
- **Enemies:** `boss.grove_mother`; grove-wardens; grafted beasts.
- **Dialogue beats:** Maedra: "I have put living wood into dying children for forty years and every one of them lived. Do not tell me what I am." · `[D]` "You most of all should thank me." · death/yield: "It's under us, girl. It's under the *Wood*. She's known since before there were people. Why do you think she broke herself into so many pieces?"
- **Lore:** grafting — Greenoath craft of setting living wood in the dying. Tobren has been grafted with the Wood's own stock over the Briar: he is now of both. Crayle went on to the Heartgrove and then west, toward the Mere road.
- **Decisions → flags:** *party:* Maedra — kill or leave alive in the grafting-house → `flag.a1.maedra` (`slain|spared`). (`BOSS_BIBLE.md` owns whether a spare is offered on all `flag.a1.moot_side` values.)
- **Rewards:** secondary boss loot; grafter's knife (crafting unlock). **Follow-up:** `mq.a1.24`. **Optional:** `[D]` a grafting record with her birth-date and the note "stillborn — set" (`lore.druid.grafting_record`) → `pq.druid` thread.

#### mq.a1.24 — The Thousand-Leaf Choir
- **Summary:** In the Heartgrove the Wood has pulled enough of itself together to speak — hundreds of mouths in bark and beast and leaf-given faces, not in unison. It was woken by a king's grandson asking it a question. It is a goddess, a small piece of one, and it is terrified.
- **Start:** automatic. **Prereq:** `mq.a1.23`. **Locations:** `loc.sibbelwood.heartgrove`.
- **Objectives:** enter the Heartgrove; endure the Choir's questions; defeat `boss.thousand_leaf_choir`; hear what it says as it comes apart.
- **Enemies:** `boss.thousand_leaf_choir`; Leaf-given voices; Sibbel-kin.
- **Dialogue beats:** "*Who is that who is that there is no one there —*" (it cannot perceive the Unrooted clearly) · "**It is under us. It reads us.**" · `[D]` every mouth turns: "*Little piece. Little piece of me. Don't go down. Don't let it see us through you.*" · scattering: "*Scatter. Scatter. Be small again.*"
- **Lore:** the Sibbelwood is a shattered divine mind — **Sibbeleth**, named by the Choir itself and confirmed by Hale ("that's the old word; we just say the Wood"). She broke herself to hide. What she hides from is *below*. The gods are not what the Canopy teaches — but nothing yet says they can die.
- **Decisions → flags:** none. Sets `flag.a1.choir_scattered`.
- **Rewards:** regional boss loot; Greenspeech-themed set pieces; chapter cosmetic. **Follow-up:** `mq.a1.25`. **Optional:** **pre-written entry 3 of 4**: the Ledger already holds the Choir's line, "It is under us. It reads us," entered without comment and — the only time in Age I — with the ink blotted.

---

### Chapter 6 — Salt and Memory

*Third region: the Saltwrit Mere and Port Vey. A city, contracts, tone shift: brighter, busier, more dangerous to the self than to the body.*

#### mq.a1.25 — Following the Salt
- **Summary:** The Thorn Vigil eats, arms and moves. Somebody is paying. Crayle's quartermaster slates and the closed-hand waybills both lead to Tally-House credit drawn at Port Vey. Factor Piero Lank will write you an introduction, for a consideration.
- **Start:** `npc.piero_lank`. **Prereq:** `mq.a1.24`. **Locations:** `loc.emberwick.tally_stall`, `loc.saltwrit_mere.causeway`, `loc.port_vey.customs_stair`.
- **Objectives:** obtain Lank's letter (pay, owe, or use leverage from `sq.emberwick.05`); travel the Causeway; clear the customs stair; present the letter at the House of Marlo.
- **Enemies:** Brine-drunk (`enemy.brine_drunk.*`) on the Causeway; wreckers.
- **Dialogue beats:** Lank: "I don't ask who buys. Asking is a cost, and I keep my costs down." · customs clerk: "Anything to declare? Goods, coin, recollections of value?"
- **Lore:** memory-salt as currency; the League's contracts are sealed by both parties drinking a shared memory of the signing.
- **Decisions → flags:** *personal:* `flag.a1.lank_letter` (`paid|indebted|leveraged`). `indebted` creates a Tally-House debt marker read in `fq.tallyhouses`.
- **Rewards:** access to Port Vey (second hub-lite: vendors, memory market). **Follow-up:** `mq.a1.26`. **Optional:** `sq.saltwrit_mere.07` (the Tidal Rite).

#### mq.a1.26 — The Price of a Night
- **Summary:** Port Vey's memory market has cornered one commodity above all: the night of the Thornwake. Refugees sold what they saw to eat. Somewhere on these tables is someone else's memory of *your* death.
- **Start:** `npc.pearl_eyed_notary` (as market official; see `sq.saltwrit_mere.02` for the elite encounter). **Prereq:** `mq.a1.25`. **Locations:** `loc.port_vey.salt_exchange`, `.memory_market`.
- **Objectives:** search the market; identify the lot; acquire it; take the salt (playable memory vignette, 3–5 min, class-specific).
- **Enemies:** none in the market; a Tally-House recovery crew if you steal.
- **Dialogue beats / vignettes (owned in detail by `CHARACTER_BIBLE.md`; summarised here for sequencing):**
  - `[W]` a Vigil deserter's memory: seen from above, a Shield-Captain carrying a sleepy child *down* the Pilgrim Stair. The memory ends before the last door. It does not match what she remembers. It is not yet conclusive.
  - `[D]` a Low Tarn child's memory: Liath kneeling with her mouth to the ground — and the ground beginning to answer *before* she has spoken.
  - `[R]` a tithe-carter's memory: a manifest check; one prisoner marked, with the closed hand, "this one to be delivered whatever else is lost".
  - `[N]` no one sells his death. What is on the table, sold a month ago by "a girl, about eleven, very composed", is a memory of *a child's face seen by her father*. It is his. He can buy back his daughter's face.
- **Lore:** selling a memory removes it from the seller. Port Vey has a quarter full of people who sold the Thornwake and cannot say why they are refugees.
- **Decisions → flags:** *personal:* how you acquire it → `flag.a1.memory_price` (`coin|own_memory|stolen`). `own_memory` costs a named small memory (Ledger line; narrative only). Sets `flag.<class>.death_memory_taken` (owned by the class chain).
- **Rewards:** the class vignette; a memory-salt reliquary (trinket slot unlock). **Follow-up:** `mq.a1.27`. **Optional:** `sq.saltwrit_mere.03` — some of the Thornwake salt on sale is forged.

#### mq.a1.27 — The Undrowned
- **Summary:** The Vigil's supplies move on a blockade-runner, the *Patient Debt*, under Captain Tamsin Brine — who went into the Mere on the night of the Thornwake and came up again, and again. She is one of you. She has decided what to do with that, and it pays.
- **Start:** automatic (harbour lead from the House of Marlo's dock ledgers). **Prereq:** `mq.a1.26`. **Locations:** `loc.port_vey.low_harbour`, `loc.port_vey.the_patient_debt`.
- **Objectives:** find the *Patient Debt*; get aboard; confront Brine; defeat `boss.undrowned`; take the cargo ledger.
- **Enemies:** `boss.undrowned`; `elite.bosun_hake` if `sq.saltwrit_mere.01` is unresolved; Brine-drunk crew.
- **Dialogue beats:** Brine: "How many times have you gone under? I stopped counting at thirty. I don't remember my mother. I don't *mind*. That's the part that should worry you." · "The old man in your town writes you down, doesn't he. Nobody writes me down. Think about which of us is free." · on defeat she does not die; she laughs, goes over the rail, and the water closes.
- **Lore:** another Unrooted, further along the road to Hollow and at peace with it. The cargo ledger: the Vigil's paymaster is the **House of Marlo itself**, and the Tallymistress signs personally.
- **Decisions → flags:** none in main line. Sets `flag.a1.brine_met`. (Whether she recurs is a tier-2+ matter.)
- **Rewards:** secondary boss loot; the cargo ledger (key item). **Follow-up:** `mq.a1.28`. **Optional:** `sq.saltwrit_mere.06`.

#### mq.a1.28 — The Drowned Quarter
- **Summary:** Old Port Vey is under the new one: flooded streets where the first League families drank straight from the Mere. The House of Marlo's true counting-room is down there. So is its auditor.
- **Start:** automatic. **Prereq:** `mq.a1.27`. **Locations:** `loc.port_vey.drowned_quarter`, `.cistern_of_tallies`.
- **Objectives:** descend at low tide; navigate by tide-timer (areas flood on a cycle); defeat `boss.auditor_of_tides`; open the Cistern.
- **Enemies:** `boss.auditor_of_tides`; Brine-drunk; `elite.low_tide_choirmaster` (optional wing).
- **Dialogue beats:** the Auditor speaks in other people's sold voices, one sentence each: "*I remember — my wedding — your account is — in arrears — I remember — I remember —*" · wall inscription, League-founding era: "She did not die. She *gave*. Drink, and be given to."
- **Lore:** `lore.port_vey.dissolution_frieze` — the Tidewife walking into the water, 61 years before the Covenant, by the League's own reckoning. The Canopy teaches that Mereth Vey ascended. The frieze shows her *dissolving*.
- **Decisions → flags:** none.
- **Rewards:** secondary boss loot; Cistern key. **Follow-up:** `mq.a1.29`. **Optional:** `sq.saltwrit_mere.04`.

#### mq.a1.29 — The Brimming
- **Summary:** Tallymistress Corenza Marlo has drunk so many sealed memories that she is a parliament. She funded Crayle because one of the people in her promised him, and another of the people in her cannot bear to break a contract. She would like to be only herself. She would settle for being fewer.
- **Start:** automatic. **Prereq:** `mq.a1.28`. **Locations:** `loc.port_vey.cistern_of_tallies.the_brim`.
- **Objectives:** confront Corenza Marlo; defeat `boss.the_brimming`.
- **Enemies:** `boss.the_brimming`; decanted memories given shape.
- **Dialogue beats:** "Which of us do you want? We keep a list." · "The Marshal's credit is good. The Marshal's credit is *sealed*. I was there. I was both of us." · lucid, near the end: "Is this what She felt? All of us in her, and no room?" · death: "…Corenza. That one's mine. I'm almost sure."
- **Lore:** **Revelation 3 — the gods can die.** The Mere *is* Mereth Vey. The League has been drinking a goddess for twelve hundred years and trading the dregs. If one "ascended" god is a corpse in the water, the Ascension is a story.
- **Decisions → flags:** none in fight. Sets `flag.a1.brimming_dead`.
- **Rewards:** regional boss loot; legendary table; chapter cosmetic. **Follow-up:** `mq.a1.30`. **Optional:** Corenza's private tally: Crayle's contract names its purpose — "provisioning of a general tithe, on the anniversary".

#### mq.a1.30 — What the Water Was
- **Summary:** You return with a fact that ends religions and a date that ends a town: Crayle will make his Great Tithe at Emberwick on the anniversary of the Thornwake, and he has what he needs.
- **Start:** automatic. **Prereq:** `mq.a1.29`. **Locations:** `loc.port_vey.salt_exchange`, `loc.emberwick.market_cross`, `.chapel_tent`, `.ledgerhouse`.
- **Objectives:** settle the House of Marlo's succession question (hand the cargo ledger to the Exchange, to Lank, or keep it); return to Emberwick; warn Roake; choose what to tell Father Emeric; report to Orrin.
- **Enemies:** none.
- **Dialogue beats:** Emeric (if told): "No. The Tidewife *ascended*. It's in the Third Canticle. I have *sung* it." Then: "…Leave me the lamp." · Roake: "How many days." · Orrin: "A goddess in the water. Yes. I'd heard something of the kind." *(True.)*
- **Lore:** consolidates Revelation 3 for players who skipped the frieze.
- **Decisions → flags:** *personal:* `flag.a1.emeric_told_mere` (bool). *party:* `flag.a1.marlo_ledger` (`exchange|lank|kept`) — shapes Tally-House politics in Age II.
- **Rewards:** chapter completion; `rep.faction.tallyhouses` by choice. **Follow-up:** `mq.a1.31`. **Optional:** `sq.emberwick.04` step 3.

---

### Chapter 7 — The Wake

*Finale. One evening, one night, one morning. Everything set so far is read.*

#### mq.a1.31 — The Eve of the Tithe-Feast
- **Summary:** One year to the night. Emberwick has two days. You call in what you are owed, and find out what you owe.
- **Start:** `npc.jessamy_roake`. **Prereq:** `mq.a1.30`. **Locations:** `loc.emberwick.*`; brief returns to Harrowfield, Low Tarn, Port Vey by fast travel.
- **Objectives:** secure at least two of five allies (any more are optional and change the battle): Harrowfield; the Communion's neutrality; a Kindred party (Greenoath *or* leavers); Tally-House salt-fire; the Court-in-Exile's lances. Prepare the palisade. Spend the last evening.
- **Enemies:** none (optional skirmishes on errands).
- **Ally availability (reads flags):** Harrowfield requires `flag.a1.harrowfield` ≠ `broken` *or* `flag.a1.emberwick_told_root = told`; Communion neutrality requires `flag.a1.agnes_parley = heard`; Greenoath requires `flag.a1.moot_side = greenoath` and `flag.a1.maedra = spared`, leavers require `moot_side = leavers`; Tally-House requires `flag.a1.marlo_ledger` ≠ `kept`; the Court requires `flag.a1.emberwick_told_root = kept_silence` *or* `flag.a1.tithe_rolls = to_iselde`. At least two are always reachable on any path (validator rule).
- **Dialogue beats:** the last-evening scenes, one per hub NPC, each one line and one choice of whether to stay and listen. Orrin: "I'll be at the desk. I'd like to get it down while it's fresh."
- **Lore:** none new. This quest is consequence.
- **Decisions → flags:** `flag.a1.allies` (set of `harrowfield|communion|greenoath|leavers|tallyhouses|court`).
- **Rewards:** siege preparations (palisade upgrades visible in the next quest). **Follow-up:** `mq.a1.32`. **Optional:** personal chains' Age I closers gate here (`pq.*` integration, §6.2).

#### mq.a1.32 — The Tithing Field
- **Summary:** The Thorn Vigil comes down the Tithe Road in procession, not in assault: banners, censers of pollen, tithe-bearers with baskets, and in the middle a nine-year-old boy on a white horse with flowers opening where he looks. The Briar comes up *inside* the palisade to meet him.
- **Start:** automatic at dusk. **Prereq:** `mq.a1.31`. **Locations:** `loc.emberwick.tithing_field` (the old common south of the wall), `.north_palisade`, `.market_cross`.
- **Objectives (staged instance, 1–4 players, scales):** hold the palisade; cut out three root-heads erupting in the town; break the procession's guard; reach the boy's canopy. Allies from `flag.a1.allies` each remove a pressure or add a tool.
- **Enemies:** Thorn Vigil full order of battle; Tithe-bearers; Briar-dead; surviving elites from Chapter 3 by flag (`flag.a1.wymond = yielded` → he fights beside you and names targets in Vigil cant).
- **Dialogue beats:** Tobren, clear and small across the field: "Please don't fight. It doesn't hurt. I'll make sure it doesn't hurt." · Roake: "Hold. *Hold.* If you're going to die, do it where I can see you get up."
- **Lore:** the Great Tithe needs a living conduit of Aldervane blood grafted to both Briar and Wood: Tobren is a key cut to fit two locks.
- **Decisions → flags:** none; performance sets `flag.a1.emberwick_losses` (`light|heavy`) — narrative texture, no reward difference.
- **Rewards:** XP; siege cache. **Follow-up:** `mq.a1.33`. **Optional:** save named townsfolk (each a later Ledger line).

#### mq.a1.33 — Edmund Crayle
- **Summary:** The Marshal of the Oaken Vigil stands between you and the boy. He has kept an oath for forty years that he knows the true shape of, and he has never once believed he was doing wrong. He would like you to understand. He does not need you to.
- **Start:** automatic. **Prereq:** `mq.a1.32`. **Locations:** `loc.emberwick.tithing_field.the_canopy`.
- **Objectives:** defeat Edmund Crayle (major story antagonist encounter; see `BOSS_BIBLE.md`); decide Tobren's fate.
- **Enemies:** Edmund Crayle; Inner Ring; the field itself (root hazards).
- **Dialogue beats:** reads `flag.a1.crayle_first_words`. "Eleven hundred years of harvests. Not one famine in the Crownlands. Do the sum, and then tell me the number you'd have preferred." · `[W]` "You sang to him on the stairs. I heard you from the landing. I have never been prouder of anyone, and I have never been sorrier." · "You turned back at the door. That was the only disobedience of your life and it was too late to matter. I've thought about that every day." *(Warden's Age I truth lands here.)* · death: "Keep the Silence, somebody. Somebody has to."
- **Lore:** the Vigil was founded to administer the Tithe — in Crayle's words, without apology. He names no founder but Edrec.
- **Decisions → flags:** ***party, the Age I decision:*** `flag.a1.tobren_fate`:
  - `freed` — cut the graft. He lives, ordinary, damaged, and no kingdom's heir to anything that works. The root under Emberwick dies back.
  - `rooted` — leave him as he is and let him *choose* to hold the Briar quiet around Emberwick. The town is safe inside a hedge with a child at the centre of it. The Communion calls him a saint.
  - `given_to_wood` — (requires a Kindred ally) the Kindreds take him east. The Wood wants him very much. Nobody is sure why.
  - `mercy` — he asks, once, if it can stop. You make it stop.
  - `[W]` gains one further option on any branch: to swear a new oath to him, of her own wording → `flag.warden.new_oath` (owned by `pq.warden`).
- **Rewards:** Age I capstone loot; title; class set piece. **Follow-up:** `mq.a1.34`. **Optional:** Crayle's order-book (`lore.vigil.order_book`): forty years of tithe-nights in his hand, each ending "Done. God forgive the necessity." — until 1,150, after which the second sentence stops.

#### mq.a1.34 — The Day Before
- **Summary:** Morning. Emberwick stands or half-stands. You go to the Ledgerhouse to have it written down. Orrin is out — fetching ink, says the note. The Ledger on his desk is open at the account of last night. It is complete. It is dated the day before.
- **Start:** automatic. **Prereq:** `mq.a1.33`. **Locations:** `loc.emberwick.ledgerhouse`, `.market_cross`.
- **Objectives:** walk the town (consequence tableau by flags); enter the Ledgerhouse; read the page; show it to — or keep it from — Wick.
- **Enemies:** none.
- **Dialogue beats:** the page (**pre-written entry 4 of 4**, and the only one the game points at): an exact account, including your decision about Tobren, in the past tense, dated one day early. · Wick, if shown, goes white — not at the date. He unrolls a rubbing a salt-trader sold him, of a six-hundred-year-old boundary inscription from the Glass Barrens. "I thought it was the *style*. I thought he'd just been taught old. Look at the *g*. Look at how he finishes the line. It's not the same school. It's the same *hand*." · Orrin, returning, ink-bottle in hand, sees the Ledger open: "Ah." A pause. "I'm ahead of myself again. It's a failing." He does not explain. If pressed: "Everything in it is true. I can promise you that. I can't write the other kind."
- **Lore:** reveal-ladder step 2 (CANON §9). Nothing else. **Do not** name the Witness, Kesh's vizier, or anything of tier 2+.
- **Decisions → flags:** *personal:* `flag.a1.coda_page` (`shown_to_wick|kept|confronted_orrin`). All three lead into Age II; they change who trusts whom at its start.
- **Rewards:** Age I completion (account flag `flag.account.a1_complete`); endgame systems unlock (see §9.3); epilogue Ledger entry reflecting all major flags.
- **Follow-up:** `mq.a2.01` (future). Hooks planted: the Glass Barrens inscription (Age II); the closed-hand device and "another boy, north" (Age II); Emeric's faith (Age III); the grey pilgrim and the Soundless Whistle (Age IV); Tobren, on every branch but `mercy` (Age II onward) — and on `mercy`, his kept record (Age IV).
