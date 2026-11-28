# THORNWAKE — Live Operations Plan

> **Status:** Phase 0 plan, awaiting approval. **Nothing in this document is implemented.** There is no live service, no admin portal, no content pipeline and no player base yet.
> **Cadence statements are targets contingent on team capacity, never promises.** Numbers marked **[A]** are planning assumptions to be validated.
> **Related:** `MONETIZATION_STRATEGY.md`, `docs/creative/CANON_CORE.md` (canon and reveal ladder), `NARRATIVE_CONTINUITY.md` (continuity ledger and amendment process), `QUEST_ARCHITECTURE.md`, `docs/technical/TECHNICAL_ARCHITECTURE.md`, `SECURITY_ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `docs/DEVELOPMENT_ROADMAP.md`.
> Live-ops tooling is built in **Phase 8**; the content-data foundations it relies on (manifests, schemas, validation, flags) are laid from Phase 1 onward.

---

## 1. Purpose and principles

THORNWAKE is meant to be operated for years. This plan defines how content, events, balance and support run after launch without burning out the team or contradicting the canon.

1. **Respect player time.** New mysteries, mechanics and stories — not longer bars. No daily-login pressure.
2. **Content is data.** Quests, dialogue, enemies, loot, events and seasons ship as validated, versioned data, activated by the server. A code deploy is the exception.
3. **Everything is reversible.** Every release has a tested rollback. Player-owned state is never destroyed by a rollback.
4. **Canon is protected.** No content ships without a continuity check. Reveals follow the ladder in `CANON_CORE.md` §9; live events never jump it.
5. **Honest cadence.** We announce what is finished or nearly so, not what we hope to make.
6. **Least privilege, full audit.** Operators can do what their role needs, every sensitive action is recorded immutably, and no tool permits unrestricted edits to player data.
7. **Small team first.** Every process here must be runnable by one to three people (§14). Anything that needs more is marked.

## 2. Update tiers and cadence

### 2.1 The three tiers

| Tier | Target cadence | Typical contents | Delivery | Requires |
|---|---|---|---|---|
| **Monthly content update** | About monthly **[A]**, skipped without apology when capacity is short | New side quests; new lore discoveries (inscriptions, item descriptions, Ledger entries); enemy variants within existing families; a limited-time challenge; crafting recipes; balance changes; bug fixes | Data-only manifest where possible; small client patch if needed | Content validation, continuity check, staging soak |
| **Major seasonal update** | About every 12 weeks **[A]** (10–14) | One new named boss; one new dungeon or a substantial new dungeon wing; a seasonal questline; a cosmetic collection; a seasonal event/world event set; one new gameplay mechanic or difficulty-tier mechanic; season progression track | Manifest + client/server release | Full regression, load check, security review of any new endpoints, comms plan |
| **Major narrative expansion** | When ready; planning assumption no more than one per year **[A]** | A campaign Age or large part of one: new region(s), civilization, faction(s), major story revelation, new dungeon tier, endgame system; possibly a new character | Major versioned release | Continuity amendment review, beta/test-realm period, migration plan, localisation if applicable |

### 2.2 Cadence rules

- A tier's cadence is **reviewed after each release** against actual effort. If two consecutive releases slip, the cadence target is lengthened rather than quality cut.
- **No pre-selling.** Nothing is sold for a season or expansion that is not content-complete in staging.
- **Freeze windows:** no content activation in the final 24 hours before a weekend or holiday unless someone is on call **[A]**.
- **Maintenance:** security patches and exploit fixes ship outside the cadence, immediately.
- **Seasons may be re-runs.** A lightly refreshed season is an acceptable response to low capacity; say so plainly.

## 3. Content pipeline

```
Authoring → Validation → Continuity review → Staging → Flagged release → Monitoring → (Rollback)
```

| Stage | What happens | Owner role | Exit criteria |
|---|---|---|---|
| **1. Authoring** | Content written as data files under `content/` (quests, dialogue, lore, enemies, loot tables, events, seasons, cosmetics) on a branch. Every item has a stable id per `CANON_CORE.md` §13. | Narrative Editor / Content Manager | Peer-readable draft; ids allocated; referenced assets exist or are stubbed with a tracked ticket. |
| **2. Validation** | `content-validation` CLI in CI: schema (Zod), duplicate ids, broken references, impossible prerequisites, unreachable quest states, missing dialogue/rewards, unresolved character references, loot-table weight sanity, cosmetic-has-no-stats rule, reward budget limits. | Automated; author fixes | CI green. No warnings waived without a recorded reason. |
| **3. Continuity review** | Check against `CANON_CORE.md` and the continuity ledger: dates, names, who knows what, law of metaphysics obeyed, reveal-ladder position, open mysteries untouched. New facts are appended to the ledger in the same change. Store items checked for spoilers. | Narrative Editor (a second person where the team allows; otherwise a checklist plus 24-hour cooling-off re-read) | Ledger entry merged with the content. Any canon amendment follows the process in `NARRATIVE_CONTINUITY.md`. |
| **4. Staging** | Manifest built and deployed to staging. Automated tests (quest state transitions, loot generation with fixed seeds, boss mechanics, two-browser multiplayer smoke). Manual playthrough of new content, solo and in a party, on desktop and mobile browser. Save-compatibility test with snapshots of older player states. | Game Operations + QA | Test checklist signed; performance within budget; rollback rehearsed on staging. |
| **5. Flagged release** | Manifest published to production **inactive**. Activation by feature flag / schedule: internal accounts → small percentage → everyone. Time-boxed events activated by the server clock. | Game Operations (Content Manager for pure-data changes within guardrails) | Activation audit event recorded; comms published. |
| **6. Monitoring** | Watch §11 dashboards for a defined window (assumption: 2 hours active, 48 hours heightened **[A]**): error rates, disconnects, completion rates, economy inflow/outflow, reward anomalies, support tickets. | Game Operations | No alarm thresholds breached; or go to 7. |
| **7. Rollback** | Deactivate flag or repoint to the previous manifest. Player-owned state handled per §4.6. Post-incident note within a few days. | Game Operations (Super Administrator for anything touching player data) | Service healthy; incident logged; root cause tracked. |

**Definition of done for a content release:** validated, continuity-logged, staged, tested in a party, comms written, rollback rehearsed, owner sign-off for seasonal tier and above.

## 4. Live content infrastructure (requirements)

Technical design lives in `TECHNICAL_ARCHITECTURE.md`; data model in `DATABASE_DESIGN.md` (content versions). This section states what live-ops needs from them.

### 4.1 Versioned content manifests

- A **manifest** is an immutable, content-addressed bundle: a list of definition files with hashes, a semantic content version, the minimum/maximum compatible client and server builds, and the schema version of each definition type.
- Manifests are built by CI from `content/`, signed, and stored. Production holds many; exactly one is **active** per environment (plus per-flag overlays).
- Server and client agree on the manifest id at session start; a mismatch triggers a client content refresh, never a silent divergence.
- The game server loads definitions only from a manifest, never from ad-hoc database edits.

### 4.2 Data-driven definitions

| Definition | Contains | Notes |
|---|---|---|
| Quests | States, objectives, prerequisites, branches, flags set, rewards, follow-ups | State machine validated for reachability |
| Dialogue | Trees, conditions (class, flags, reputation), speaker ids | Class-specific lines are data, not code |
| Enemies / elites / bosses | Stats, abilities, AI behaviour references, phases, telegraph timings | Behaviours are code primitives composed by data |
| Loot tables | Weighted entries, conditions, tier scaling, pity/bad-luck rules if any | Configurable without deploy, within guardrails (§4.3) |
| Items / affixes / legendaries | Static definitions; player-owned instances reference definition id + version | |
| Dungeon rooms / generators | Modular room definitions, encounter compositions, hazards | Seeded generation |
| Events / world events | Schedule, activation conditions, modifiers, rewards | Server-clock driven |
| Seasons | Tracks, tiers, challenges, dates | See §4.5 |
| Cosmetics / store catalogue | SKUs, contents, availability windows | No gameplay fields permitted |
| Lore / journal | Discoveries, Ledger entries, item descriptions | Continuity-ledger linked |

### 4.3 Configurable loot tables with guardrails

- Loot changes are data changes that go through the pipeline. A **fast path** exists for emergency corrections (§10.3).
- Validator enforces: weights sum sanely; no unreleased item referenced; per-activity **reward budget** ceilings (expected value per minute within a configured band); legendaries cannot exceed configured drop ceilings without a Super Administrator override recorded as an audit event.
- Every drop is generated server-side with a logged seed and table version, so a bad table's effects can be identified exactly afterwards.

### 4.4 Event scheduling and server-controlled activation

- Events have `starts_at`, `ends_at` (UTC), optional recurrence, target audience (all / percentage / internal / region), and the manifest overlay they activate.
- Activation is evaluated by the server only. The client clock is never trusted; the client is told what is active.
- Scheduled items are visible on an admin calendar with who scheduled them; changes within **[A]** 24 hours of start require a second approver for seasonal-tier content.
- Ending an event never removes earned rewards; unclaimed rewards auto-deliver to an in-game mailbox/stash equivalent.

### 4.5 Seasonal progression

- A season is a definition: id, dates, tier table, challenge list, free and premium reward SKUs.
- Season XP is awarded server-side from the same gameplay events that feed analytics; challenge completion is evaluated server-side.
- Progress is per account and persists after season end (legacy pass rule, `MONETIZATION_STRATEGY.md` §6.2).
- Season rollover is a scheduled, rehearsed operation with a staging dry run against a copy of production-shaped data.

### 4.6 Content version compatibility

- **Never rename or reuse ids.** Deprecated content is flagged `retired`, not deleted; player state referencing it must still load.
- **Additive by default.** Changes to a shipped quest's state machine are additive; if a breaking change is unavoidable, a **migration** maps every old state to a new one and is tested against stored player states.
- **Item instances pin a definition version**; stat changes are applied by explicit, logged rebalance rules, not by silently changing meaning.
- **Rollback and player state:** rolling back a manifest never deletes player-owned items or quest progress earned under the newer manifest. Items from rolled-back content become *dormant* (kept, unusable, clearly labelled) until the content returns or a compensating grant is decided.
- Clients older than a manifest's minimum build are prompted to refresh; the browser client makes this cheap.

### 4.7 Feature flags

- Server-evaluated flags with types: release (on/off), percentage rollout, audience (internal, supporters' test realm, region), kill switch.
- Every flag has an owner, a description and an expiry/review date. Stale flags are removed monthly.
- Flag changes are audit events. Kill switches (store, each ad placement, matchmaking, specific dungeons, trading if it ever exists, each event) are operable by Game Operations without a deploy.

### 4.8 Rollback mechanisms

| Layer | Rollback method | Target time **[A]** |
|---|---|---|
| Event / feature | Flip flag | Minutes |
| Content | Reactivate previous manifest | Minutes |
| Client build | Repoint CDN to previous build | Minutes |
| Server build | Redeploy previous image; rooms drain | < 30 min |
| Database schema | Forward-fix preferred; migrations written expand-then-contract so the previous server build still runs | Planned per migration |
| Player data | Never bulk-restored casually: targeted, audited corrections from ledgers; full restore from backup is a last-resort disaster procedure | Case by case |

## 5. First-year content plan (sketch)

A direction, not a commitment. It assumes launch ships the Age I campaign (*The Awakening*) with the Briarmarch and Sibbelwood, and the Saltwrit Mere at or shortly after launch, as the roadmap decides. Season names are working titles. Every season's free content includes its story.

**Reveal discipline for year one.** Live content may deepen what Age I establishes — the player is Unrooted; the Briar grows from the holy Tree; gods can die — only *after* the relevant campaign chapter has been live long enough that most active players have seen it. Seasons must **not** advance the overarching-antagonist ladder beyond rung 2, must not confirm anything in `CANON_CORE.md` §12, and must not reveal Age II truths early. Hints that reward close readers are welcome; statements are not.

| Period | Working title | Theme and region | Seasonal questline (free) | New boss / dungeon | Mechanic introduced | World events / limited-time challenges |
|---|---|---|---|---|---|---|
| **Launch window** | *The Wake* | Age I campaign itself | — | Launch content | — | Stabilisation: fixes, balance, quality of life only. No season. |
| **Season 1** (free track only) | **The Long Burial** | Briarmarch; the Tithe Road and its dead | The catacombs keep filling: who is still burying people, now that the Sexton is gone? A story about Emberwick's ordinary survivors and what they owe the dead. | A named Briar-dead boss in a new catacomb wing (new entry added to the roster via the continuity process) | **Burial rites:** optional mid-run objectives (lay a body to rest under pressure) that change the room's later encounters | *Tithe-Night Vigil* world event: defend refugee camps along the road. Challenge: clear a catacomb run with no player deaths — framed in fiction as "losing nothing". |
| **Season 2** | **Leaf-Fall** | Sibbelwood; the Kindreds' leaf-giving season | Elders walking into the Wood are not arriving. Follows the Greenoath/dissenter split through one grove's choice; consequences recorded as faction reputation. | A Sibbel-kin boss in a shifting grove dungeon | **Living rooms:** dungeon rooms whose layout regrows between visits within a run; hazards that respond to noise/ability use | *The Moot of Hollows* event: players' collective choices (aggregated server-side) tilt which grove vendor stock appears next month. Challenge: *Speak Softly* — runs with restricted ability usage. |
| **Season 3** | **Low Tide** | Saltwrit Mere; Port Vey's drowned quarter exposed by an unnatural ebb | Something in the exposed quarter is selling memories that belong to no one living. A debt-and-contract mystery with the Tally-Houses. | A Brine-drunk boss in a tidal dungeon | **Tide clock:** rooms flood and drain on a visible timer, changing routes and enemy sets | *Auction of the Unclaimed* event: bid Marks (earned currency only) on lore-bearing memory fragments — journal entries, not power. Challenge: tidal speed routes with group leaderboard. |
| **Season 4** | **Glass on the Wind** | Emberwick and the southern roads; prelude to Age II | Glass-fine dust is arriving on the south wind, and refugees who have never been south are saying a single unfamiliar name in their sleep. Ends pointing at the Glass Barrens. | A travelling named boss hunted across existing regions | **Named-boss hunting** system debut (§6.2) | *Caravan South* event: escort and scouting activities that unlock prologue lore for the expansion. Challenge: hunt contracts. |
| **Expansion 1** (when ready) | **Age II — The Forgotten Thrones** | Glass Barrens of Kesh-Amaruth, then Karrowmark | Campaign Age II | Regional bosses per `BOSS_BIBLE.md` | New dungeon tier; an endgame system (§6) | — |

Notes:

- Season 4's dream-spoken name is the one name everyone already remembers from Kesh-Amaruth; this uses public in-world knowledge and the Age I coda, and reveals nothing new about *why*.
- Any new named boss or NPC a season introduces is added to the canon through `NARRATIVE_CONTINUITY.md` before authoring starts.
- Monthly updates between seasons: a handful of side quests and lore discoveries in the season's region, one enemy variant, recipes, balance.
- If capacity is short, Seasons 2–3 can merge or lengthen; Season 4 can be cut to a short event. Expansion timing is "when it is good".

### 5.1 Recurring calendar ideas (in-world, reusable)

| In-world occasion | Basis | Reusable event shape |
|---|---|---|
| **Tithe-feast / Wake-night** (autumn) | Anniversary of the Thornwake | Sombre remembrance event; lantern cosmetics earnable; defence activities |
| **Leaf-giving** (late autumn) | Kindred custom | Forest event with moral-choice framing |
| **Canopy feast days** (seven through the year) | Church calendar, one per Bough | Small themed challenges; devotional cosmetics earnable |
| **Reckoning-tide** (spring) | Saltwrit contract-settlement festival | Economy/crafting event, earned-currency sinks |
| **The Red Moot** (midwinter) | Karrowmark gathering | Combat trials; available once Karrowmark is live |

## 6. Endgame systems plan

Several **independent** progression tracks so that no single bar defines a player's reason to log in. Built mainly in Phases 4 and 6; this section is the live-ops view.

### 6.1 Dungeon difficulty tiers — new mechanics, not just bigger numbers

Stat scaling per tier is deliberately modest and capped. Each tier adds a **rule**.

| Tier (working name) | Fiction | Mechanical addition |
|---|---|---|
| **I — Wakeful** | The world as found | Baseline. |
| **II — Thorned** | The Briar is thicker here | Elites gain a second affix; Briar growth hazards spread over time in long fights. |
| **III — Overgrown** | The Tree is paying attention | Enemy families mix; rooms have objectives (protect, interrupt, burn the growth) that alter boss arenas. |
| **IV — Quieted** | The Hush has touched this place | Silence zones suppress one ability slot while inside; enemies lose telegraph *sound* (visual telegraphs remain — fairness rule). |
| **V — Unrecorded** | Sequence is failing | Echo encounters: a recorded copy of a party member's recent actions fights alongside enemies; room order may repeat with changes. |
| **Trials** (rotating) | Named, hand-authored modifiers | Weekly fixed-seed runs for leaderboards (§6.10). |

Fairness rules for all tiers: every damaging attack keeps a readable visual telegraph; no unavoidable damage; higher tiers reward **different** things (cosmetic trophies, crafting catalysts, lore) more than strictly better stats. Tiers IV–V are narratively tied to later Ages and unlock with the corresponding content, not at launch.

### 6.2 Named boss hunting

- Elite named enemies (`CANON_CORE.md` §11) and seasonal additions appear as **hunts**: tracked through clues in the world, with a short investigation step before the fight.
- Each has a small unique loot table, a journal entry and a lore fragment; killing all in a region completes a regional hunt-book (achievement + earned cosmetic).
- Rotations are scheduled server-side; hunts respect party play (shared credit, personal loot rolls validated server-side).

### 6.3 Rare equipment collection

- A **codex** tracks every unique and legendary discovered per account, with its item description revealed on first find. Collection completion is its own goal, with lore as the reward.

### 6.4 Equipment crafting and enchanting

- Deterministic crafting first: known recipes, known outcomes, material cost. Limited, bounded randomness in affix rolls with a visible range and a deterministic "target one affix" option to avoid slot-machine loops.
- No paid involvement of any kind. Monthly updates add recipes; seasons add a material and a crafting station mechanic at most.

### 6.5 Legendary item discovery

- Legendaries have **authored acquisition stories** where possible: a questline, a hidden room, a boss condition — plus a drop path so they are not solely secret-dependent.
- Legendary effects change how an ability plays rather than adding raw numbers.
- Discovery state is account-wide in the codex; the first discovery on a server/season may be celebrated in a non-identifying way unless the player opts in to being named.

### 6.6 Seasonal challenges

- Weekly and season-long challenges (accumulating; no daily chores). Mix of solo, party, exploration and lore-finding challenges so non-combat-optimisers progress too.

### 6.7 Faction reputation

- Reputation per faction with ranks; earned through faction quests and themed activities. Unlocks faction vendors, earned cosmetics, dialogue and optional quests. Some factions are mutually opposed (data-driven matrix from `FACTIONS_AND_RELIGIONS.md`); opposing ranks are slowed, not locked forever, so no player is permanently shut out by an early choice unless the quest explicitly said so.

### 6.8 Cosmetic collection

- Wardrobe with earned and purchased cosmetics clearly distinguished. Prestige cosmetics are earn-only (`MONETIZATION_STRATEGY.md` C11).

### 6.9 Achievement progression

- Categories: campaign, exploration/lore, combat mastery, co-op, collection, seasonal (archived, not deleted). Achievements grant titles, Wicks and profile items — never power.
- No achievements that reward toxic or exclusionary behaviour (e.g. kicking players), or absurd repetition counts.

### 6.10 Group leaderboards

- Fixed-seed weekly Trials: time and score, by party size and by class composition. Separate solo board.
- Server-authoritative results only; run replays/logs retained for top entries; anomaly detection before a result is listed; delayed publication window to allow review.
- Opt-in display names; friends-only view by default **[A]**. Rewards are cosmetic participation bands, not rank-exclusive power.
- Season reset archives boards.

## 7. Administration portal specification

A separate internal application (`apps/admin-portal`), built in Phase 8. Requirements only; nothing exists.

### 7.1 Access model

- Not reachable by ordinary players: separate origin, staff identity realm/group in the identity provider, **mandatory MFA (phishing-resistant where possible)**, network restriction (VPN/allow-list or identity-aware proxy), short sessions, re-authentication for sensitive actions.
- Authorisation is role-based and enforced **server-side in the platform API's admin module**; the portal UI is only a client. Roles come from the identity provider's signed claims, never from client input.
- Every admin API call is attributed to a named individual. No shared accounts. Service accounts cannot perform human-only actions.
- Production player data is modified only through **specific, bounded actions** (below). There is no generic table editor, no raw SQL console, and no "edit any field" form.

### 7.2 Roles

| Role | Purpose |
|---|---|
| **Super Administrator** | Break-glass and role assignment. Very few people. Cannot act alone on dual-control actions. |
| **Security Administrator** | Security logs, session revocation, security holds, audit review. |
| **Game Operations** | Server health, flags, event activation, releases, loot hot-fixes within guardrails. |
| **Narrative Editor** | Narrative content authoring/review, quest-state inspection (read). |
| **Content Manager** | Content manifests, event scheduling, loot configuration via the pipeline. |
| **Customer Support** | Player lookup, reports, account recovery support, bounded goodwill grants. |
| **Analytics Viewer** | Aggregated dashboards only. |

### 7.3 Permission matrix

R = read · W = act · 2 = requires second approver (dual control) · — = no access. Sensitive reads (**R\***) are themselves logged and show masked personal data by default.

| Capability | Super Admin | Security Admin | Game Ops | Narrative Editor | Content Manager | Support | Analytics |
|---|---|---|---|---|---|---|---|
| Player lookup (profile, characters, status) | R\* | R\* | R\* | — | — | R\* | — |
| View account email / linked providers (masked; unmask logged) | R\* | R\* | — | — | — | R\* (unmask with ticket ref) | — |
| Account suspension / unsuspension | W2 | W | — | — | — | W (temporary, ≤ limit **[A]**); longer = 2 | — |
| Permanent ban | W2 | W2 | — | — | — | propose | — |
| Account recovery support (trigger verified recovery flow; never set passwords or read credentials) | W2 | W | — | — | — | W (identity checklist enforced) | — |
| Session/device revocation | W | W | — | — | — | W (on user request) | — |
| Player reports queue | R | R | R | — | — | W | — |
| Item / currency grant (compensation, error correction) | W2 | — | W2 | — | — | W within small cap **[A]**; above cap = 2 | — |
| Item grant audit (view all grants) | R | R | R | — | — | R (own) | — |
| Item / currency removal (exploit clean-up) | W2 | — | W2 | — | — | — | — |
| Quest state inspection | R | — | R | R | R | R | — |
| Quest state correction (unstick via predefined repair actions only) | W2 | — | W | — | — | request | — |
| Content activation (manifest/flag) | W | — | W | propose | W (data-only, non-economy); economy/seasonal = 2 | — | — |
| Event scheduling | W | — | W | R | W | — | — |
| Loot configuration | W2 | — | W (hot-fix within guardrails, logged) ; else 2 | — | W via pipeline | — | — |
| Economy monitoring | R | R | R | — | R | — | R (aggregate) |
| Purchase history inspection | R\* | R\* | — | — | — | R\* | — |
| Refund initiation (through provider) | W2 | — | — | — | — | W within policy; outside policy = 2 | — |
| Entitlement grant / revoke (manual) | W2 | — | — | — | — | propose | — |
| Payment reconciliation | R/W | R | — | — | — | — | R (aggregate) |
| Game server health | R | R | R/W (drain, restart rooms) | — | R | — | R |
| Error monitoring | R | R | R | — | R | — | — |
| Security logs | R | R | — | — | — | — | — |
| Admin audit log | R | R | R (own domain) | — | — | R (own actions) | — |
| Release management | W2 | — | W (prod = 2) | — | propose | — | — |
| Role assignment | W2 | propose/approve | — | — | — | — | — |
| Data export / deletion request processing | W2 | W | — | — | — | W (queue only) | — |

### 7.4 Capability notes and guardrails

| Capability | Guardrails |
|---|---|
| Player lookup | Search by player id or display name; email search restricted and logged. Personal data masked until explicitly unmasked with a reason. Rate-limited to prevent bulk scraping. |
| Suspension | Reason code and evidence reference mandatory; duration from the sanctions ladder (§8.2); player notified automatically with appeal route. |
| Account recovery support | Staff can only *initiate* the identity provider's verified recovery flow after an identity checklist; they cannot view or set credentials, bypass MFA silently, or change the account email without a cooling-off period and notification to the old address. High-risk recoveries are dual-controlled. |
| Item / currency grants | Predefined grant types only (compensation pack, specific lost item restore, purchase fix). Amount caps per role, per day, per target account. Every grant is a ledger transaction linked to an audit event and a ticket. Staff cannot grant to their own accounts or to accounts linked to them. |
| Quest state | Read-only inspection of states, flags and decisions. Corrections only via named repair actions shipped with the content (e.g. "re-grant missed quest item", "advance from known-stuck state X to Y"). No arbitrary flag editing in production. |
| Content activation / events / loot | Only validated, signed manifests can be activated. Economy-affecting changes need a second approver. Hot-fix path exists but is bounded by validator guardrails and auto-creates a follow-up ticket. |
| Economy monitoring | Dashboards of currency inflow/outflow by source, item creation rates, top-holder outliers, sudden distribution shifts, grant totals by staff member. Alerts on anomalies. |
| Purchases / reconciliation | Read purchase and entitlement history; initiate refunds via provider API within policy; reconciliation discrepancies listed with resolution workflow. No card data exists to see. |
| Server health / errors | Room counts, tick time, disconnect rate, queue times, error groupings. Game Ops can drain/restart rooms, never edit room state. |
| Security logs | Authentication anomalies, credential-stuffing indicators, admin-access events. Read-only; exported to tamper-evident storage. |
| Release management | Promotion staging → production requires green CI, a named approver other than the author, and a rollback target recorded. |

### 7.5 Dual control

- Actions marked **2** create a *pending action* that a **different** authorised person must approve within a time limit; it then executes exactly as proposed. Proposer and approver are both recorded.
- **Solo-operator mode** (team of one): dual control is replaced by a *mandatory delay plus self-review* (assumption: 15–60 minutes **[A]** depending on action), a required written justification, and automatic notification to the owner's out-of-band channel. This is weaker and is recorded as such; move to true dual control as soon as a second trusted person exists.
- **Break-glass:** a Super Administrator may bypass in an emergency; this raises an immediate alert, requires a post-hoc review, and is rate-limited.

### 7.6 Immutable audit events

Every admin action and sensitive read emits an audit event.

| Field | Content |
|---|---|
| `event_id`, `occurred_at` | UUIDv7, server time |
| `actor` | Staff identity, role at time of action, session id, source IP class |
| `action` | Enumerated action type and version |
| `target` | Account/character/content/flag id |
| `reason`, `ticket_ref` | Mandatory for sensitive actions |
| `before` / `after` | Minimal diff or references to ledger transactions (no secrets, no full personal data) |
| `approval` | Approver identity and time for dual-controlled actions |
| `outcome` | Success/failure and error class |
| `integrity` | Hash chained to the previous event |

- Append-only: the application's database role has insert-only rights on the audit store; no update or delete path exists in the API. Periodic export to separate, write-once storage. Hash chain verified on a schedule.
- Retention per legal advice; audit reads of the audit log are themselves logged.
- Weekly review **[A]**: grants, unmask events, break-glass uses, failed admin logins.

## 8. Customer support and moderation

### 8.1 Channels and expectations

| Channel | Use | Target first response **[A]** |
|---|---|---|
| Account-portal support form (authenticated) | Account, purchase, bug, appeal | 2 business days (small team); payment issues prioritised |
| In-game report | Player behaviour, names, cheating | Triage within 3 business days; severe categories faster |
| Public known-issues page | Deflects duplicates | Updated with each incident |
| Security contact | Vulnerability reports | Acknowledge within 3 business days |

Targets are published only once they are being met.

### 8.2 Player reports and sanctions ladder

Report categories: harassment/hate, cheating/exploiting, offensive display name, real-money trading/fraud, spam/scam, other. Reports capture server-side context automatically (party, time, relevant logs); reporters need not supply evidence for server-observable facts.

| Step | Typical trigger | Action |
|---|---|---|
| 0 | First minor issue, e.g. borderline name | Forced rename / warning |
| 1 | Repeated or clear minor violation | Formal warning; chat/social restriction if those features exist |
| 2 | Continued violation | Temporary suspension (short) |
| 3 | Serious or repeated | Temporary suspension (long); leaderboard removal |
| 4 | Severe: hate speech, threats, deliberate large-scale exploit abuse, payment fraud, account selling | Permanent ban (dual control) |

- Severity can skip steps; severe safety issues are escalated immediately and, where legally required, reported.
- **Exploits:** players who report an exploit promptly are not sanctioned for incidental use; exploited gains are removed via audited ledger corrections.
- Automated detection flags for review; **no automated permanent bans**.
- Sanctions apply to the account; evading sanctions escalates.

### 8.3 Appeals

- One appeal per sanction via the portal, reviewed by someone other than the original decider where the team allows (otherwise after a cooling-off period by the same person with the owner notified).
- Decision and reasoning category recorded; overturned sanctions are fully reversed and noted to improve rules.
- Appeal target **[A]**: 7 business days.

### 8.4 Support playbooks (to be written in Phase 8)

Lost item claim (verify from item ledger; restore only what the ledger shows); stuck quest (named repair action); purchase not delivered (check provider event → reprocess idempotently); unauthorised purchase (refund policy + security review + session revocation); compromised account (security hold, verified recovery, session revocation, audit of recent changes); data export/deletion request.

## 9. Community and communication

| Artefact | Cadence | Rules |
|---|---|---|
| **Patch notes** | Every release, at or before activation | Complete: all balance changes with before/after values, all known behaviour changes. No stealth nerfs. Story content described without spoilers. |
| **Known-issues list** | Live document | Each issue: status, workaround, expected fix window if known ("unknown" is acceptable). |
| **Status page** | Live | Incidents, maintenance windows. Automated where possible. |
| **Roadmap** | Updated per season | Three columns: *Shipping next* (content-complete), *In development* (no dates), *Exploring* (may never happen). No dates beyond the next release. |
| **Development diary** | Occasional | Honest process posts; supporter early access to diaries is fine, but nothing that affects play is supporter-only. |
| **Post-incident notes** | After significant incidents | What happened, impact, what we changed. Compensation stated clearly. |
| **Balance rationale** | With balance patches | Why, with the data category that motivated it. |

Communication rules:

- Under-promise. Announce features when they are in staging.
- Say "we got this wrong" plainly when we did.
- Never use community posts for lore *answers* to open mysteries; lore is found in the game.
- Moderated official spaces with published rules; staff do not argue with players in public threads.
- Monetization changes are announced before they take effect, with the reason.

## 10. Incident and rollback runbooks

Severity: **S1** service down, data loss risk, security or payment integrity · **S2** major feature broken or economy-affecting · **S3** degraded/minor. One person is incident lead; everything is timestamped in an incident log. Detailed step-by-step versions are written when the systems exist; these are the required shapes.

### 10.1 Outage (S1)

1. **Detect:** health checks / error-rate / disconnect alarms, or player reports.
2. **Declare** and post "investigating" on the status page within **[A]** 15 minutes.
3. **Stabilise:** if a recent release is suspected, roll back first (flag → manifest → build), investigate after. If infrastructure: fail over or restart per layer; drain rooms gracefully when possible.
4. **Protect data:** confirm database health and that in-flight dungeon rewards are either committed or cleanly not granted (transactions make this binary). Never hand-patch live data during the incident.
5. **Recover** and verify with a smoke test (login, join party, clear a room, loot persists).
6. **Communicate** resolution; compensate only if the incident cost players something concrete (e.g. lost run rewards → standard compensation pack via audited bulk grant, dual-controlled).
7. **Post-incident note** and tracked fixes.

### 10.2 Duplication / economy exploit (S1–S2)

1. **Contain immediately:** kill-switch the affected system (specific vendor, crafting recipe, dungeon, trading if it exists) rather than the whole game where possible.
2. **Preserve evidence:** snapshot relevant ledgers and logs; do not let clean-up overwrite them.
3. **Scope:** query item/currency ledgers for the exploit signature (creation without matching source, impossible rates). Identify affected accounts and quantities.
4. **Fix** root cause; add a regression test that reproduces the exploit.
5. **Clean up:** remove duplicated goods via audited, dual-controlled ledger corrections; downstream goods crafted from them handled by policy (remove or neutralise). Avoid full server rollback unless the economy is unrecoverable — it punishes everyone.
6. **Sanctions** per §8.2: deliberate large-scale abusers sanctioned; incidental users corrected only; reporters thanked.
7. **Re-enable** behind a percentage flag; watch economy dashboards.
8. **Communicate:** what was exploited (without a how-to), what was removed, what changed.

### 10.3 Bad loot table (S2)

1. **Detect:** reward-budget alarms, item creation-rate anomaly, player reports.
2. **Stop the bleed:** reactivate the previous manifest or disable the affected activity by flag.
3. **Scope:** drops are logged with table version and seed, so the exact set of items produced by the bad table is queryable.
4. **Decide** (owner/Game Ops, recorded):
   - *Too generous, minor:* let players keep; fix forward.
   - *Too generous, economy-distorting:* convert affected items to their intended equivalents via audited correction, with a goodwill gesture.
   - *Too stingy:* compensate affected runs via targeted grants from run records.
5. **Fix** the table through the pipeline (emergency fast path: validation + one reviewer + staging smoke, not skipped entirely).
6. **Add a validator rule** so the same class of error fails CI next time.

### 10.4 Payment incident (S1)

Variants: purchases paid but not delivered; entitlements granted without payment; webhook outage; suspected forged events; provider outage.

1. **Contain:** disable the store by kill switch if integrity is in doubt (entitlement *use* of already-owned items continues).
2. **Do not grant from client state.** Reprocess from the provider's event history only; idempotency makes replays safe.
3. **Reconcile:** run reconciliation for the window; list paid-not-delivered and delivered-not-paid.
4. **Correct:** deliver missing entitlements; revoke unpaid ones (with a courteous notice — the player may be blameless).
5. **Security review** if forgery or key exposure is suspected: rotate webhook secrets/API keys, review access logs, engage the provider.
6. **Communicate** to affected players individually; public note if widespread. Notify authorities/players if personal data was involved, per legal obligations.
7. **Post-incident** fixes and test additions.

### 10.5 Security incident (pointer)

Account-takeover waves, credential stuffing, admin-account compromise and data breaches follow the incident response section of `SECURITY_ARCHITECTURE.md`. Live-ops role: kill switches, forced session revocation at scale, player communication.

## 11. Live KPIs and health dashboards

Definitions of business KPIs are in `MONETIZATION_STRATEGY.md` §13. Dashboards planned:

| Dashboard | Key signals | Example alarm thresholds **[A]** (tune after beta) |
|---|---|---|
| **Service health** | Concurrent users, rooms, server tick time, room creation failures, reconnect success rate, API latency/error rate, DB connections, queue depth | Tick time over budget for sustained period; error rate spike; reconnect success drop |
| **Client health** | Load time, FPS distribution by device class, crash/JS error rate, asset load failures | Error rate above baseline after a release |
| **Gameplay** | Dungeon start/complete/abandon by dungeon and tier, boss attempts and phase reached, deaths by cause, class pick/win spread, party-size mix, time-to-first-dungeon for new accounts | Completion rate for any activity moving sharply after a change |
| **Economy** | Currency inflow/outflow by source and sink, net inflation, item creation by rarity, crafting volume, top-holder outliers, admin grant totals | Inflow from any single source exceeding budget; legendary creation rate above ceiling |
| **Progression / season** | Level distribution, campaign chapter funnel, season tier distribution, challenge completion | Median tier far off pacing plan |
| **Narrative** | Quest accept/complete funnels, decision splits, stuck-state counts, lore discovery rates | Any quest state with players accumulating and not leaving (possible blocker) |
| **Retention / audience** | DAU/MAU, D1/D7/D30, returning players, churn, session length | Reviewed weekly, not alarmed |
| **Commerce** | Purchases, refunds, chargebacks, webhook failures, reconciliation discrepancies, subscription events, spend concentration | Any webhook failure backlog; discrepancy count > 0 unresolved for a day |
| **Trust & safety** | Report volume by category, time to action, sanctions, appeals and overturn rate | Queue age over target |
| **Security** | Failed logins, lockouts, suspicious sessions, admin access, rate-limit hits | Defined in `SECURITY_ARCHITECTURE.md` |

Review rhythm: service health continuously (alerts); gameplay/economy after each release and weekly; retention/commerce weekly; a monthly written health summary appended to `PROJECT_STATUS.md` once live.

## 12. Balance-change process

1. **Triggers:** data (pick rates, completion rates, time-to-kill, death causes, build diversity), qualitative feedback, exploit reports, new-content interactions.
2. **Principles:**
   - Fix degenerate or oppressive outliers quickly; let merely strong things live a while.
   - Prefer buffing weak options to nerfing fun ones, within the reward budget.
   - Never invalidate a player's build without a route to adapt (free respec with significant skill changes).
   - Co-op first: a class is judged by party contribution as well as solo clear speed.
   - No change that benefits a purchasable item, because none have stats.
3. **Proposal:** short written change note — problem, evidence, change, expected effect, how success is measured.
4. **Implementation as data** in definitions; deterministic simulation tests (`combat-engine`) cover changed abilities with fixed seeds.
5. **Review:** second reader where available; test-realm exposure for large changes.
6. **Release** with the monthly update (or hot-fix for degenerate cases), fully listed in patch notes with before/after values and rationale.
7. **Follow-up:** check the success measure after two weeks **[A]**; revert or iterate.
8. **Legendary/unique changes** follow the item-version rule (§4.6): explicit and logged.

Cadence target: one balance pass per monthly update; larger system changes only with seasons.

## 13. Lore continuity in live operations

- The **continuity ledger** (`NARRATIVE_CONTINUITY.md`) is updated in the same change as any content that states or implies a fact about the world.
- Each season plan includes a one-page **reveal budget**: which known facts it may reference, which hints it may plant, which topics are forbidden.
- Item descriptions, Ledger entries and event flavour text are canon and reviewed like quests.
- Limited-time story content is never the *only* place a canon fact appears: after the event, the fact remains discoverable (a journal entry, an inscription, a returning side quest), so late-arriving players are not locked out of the story.
- Community-facing writing (patch notes, diaries) is non-canon unless mirrored in the ledger.

## 14. Staffing and capacity assumptions

No team size is assumed beyond what the owner confirms. The plan scales by mode. **[A]** throughout.

| Mode | People | Realistically sustainable | Not sustainable — do not promise |
|---|---|---|---|
| **Solo** | 1 (with AI-assisted development) | Launch campaign maintenance; bug-fix and balance patches; a *lighter* monthly update (a few side quests/lore, one variant) most months; **two** modest seasons a year or longer 16-week seasons; support with multi-day response; self-review + delay instead of dual control | 12-week seasons with a new boss *and* dungeon each; annual expansions; 24/7 incident response; real-time moderation; active community management in several channels |
| **Small team** | 2–4 (e.g. engineer, designer/writer, artist, part-time support/community) | The cadence in §2 as a target; true dual control; a narrative expansion roughly every 12–18 months; support in ~2 business days | Guaranteed dates; multi-region live events; anything needing an on-call rota of more than best-effort |
| **Growing team** | 5–10 | Parallel season and expansion tracks; dedicated support/moderation; on-call rota; localisation | — |

Capacity rules:

- **Art is the bottleneck** for bosses, dungeons and cosmetics in pixel art. Season scope is set by what art is finished, not the other way round.
- Budget **at least a fifth of capacity** **[A]** for maintenance, tooling and tech debt after launch.
- **Operations load grows with players:** support tickets, moderation and incident handling scale with the audience and must be re-estimated at each growth step.
- **Automate before hiring:** validation, deployment, reconciliation, anomaly alerts, standard compensation grants.
- **On-call honesty:** with one person, outages outside waking hours wait. Say so on the status page rather than implying 24/7 cover; choose activation times accordingly (§2.2).
- **Holiday coverage:** freeze content activation when nobody can respond.

## 15. Live-ops readiness checklist (before public beta)

- [ ] Content manifests built, signed and activated by server; rollback rehearsed.
- [ ] `content-validation` CLI enforced in CI with the checks in §3.
- [ ] Feature-flag service with kill switches for store, events and each activity.
- [ ] Event scheduler driven by server time; staging dry run of a season rollover.
- [ ] Drop logging with table version and seed.
- [ ] Item and currency ledgers queryable for incident scoping.
- [ ] Admin portal with role enforcement, MFA, bounded actions, dual control (or documented solo-mode) and hash-chained audit log.
- [ ] Dashboards in §11 with initial alarm thresholds.
- [ ] Runbooks in §10 written out step by step and each exercised once on staging.
- [ ] Support form, known-issues page, status page, patch-notes template.
- [ ] Sanctions policy and appeal route published.
- [ ] Backup restore tested end to end.
- [ ] Continuity ledger current with all launch content.

## 16. Risks

| Risk | Mitigation |
|---|---|
| Cadence slips and erodes trust | Targets not promises; roadmap without far dates; lengthen seasons rather than ship thin. |
| Live content contradicts canon or leaks a reveal | Continuity stage in the pipeline; per-season reveal budget; ledger updated with content. |
| A content update corrupts or strands player state | Additive changes, migrations tested against stored states, dormant-item rule, named repair actions. |
| Admin tooling abused or compromised | Bounded actions, MFA, dual control, immutable audit, weekly review, no self-grants. |
| Economy damage from exploits or bad tables | Ledgers, guardrails in the validator, kill switches, scoped clean-up rather than rollbacks. |
| Limited-time content creates FOMO or locks out lore | Rewards return; canon facts persist after events; passes never expire. |
| Solo-operator single point of failure | Automation, documented runbooks, conservative activation times, break-glass access held securely by the owner. |
| Leaderboard cheating | Server-authoritative runs, anomaly review, delayed publication, cosmetic-only rewards to lower incentive. |
| Operations cost outpaces revenue | Track cost per MAU; scale infrastructure with demand; reduce cadence before breaking the monetization charter. |

## 17. Open decisions (owner)

1. Team size and therefore operating mode (§14).
2. Whether the Saltwrit Mere ships at launch or as the first post-launch region (affects Season 3).
3. Season length (12 vs 16 weeks) for the first year.
4. Leaderboard visibility default (friends-only vs public opt-in).
5. Whether supporters' test realm exists in year one.
6. Compensation policy defaults for outages and bad loot tables.
7. Support response targets to publish.
