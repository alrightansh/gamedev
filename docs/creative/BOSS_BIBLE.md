# THORNWAKE — BOSS BIBLE

> **Status:** v0.1 (Phase 0, awaiting approval). **Audience:** internal — spoiler-complete.
> **Authority:** expands `CANON_CORE.md` §9 and §11. Where this file and CANON_CORE disagree, CANON_CORE wins. The open mysteries of CANON_CORE §12 are deliberately *not* resolved here; passages that touch them are marked **[OPEN]**.
> **Ids** are canon content ids (`boss.*`, `elite.*`) and must never be renamed after ship.
> All numbers are *relative design units* (see §1.3) to be tuned in `packages/game-definitions`; nothing here is a hardcoded value.

## Contents

0. How to use this document
1. Design philosophy and rules
2. The dossier template
3. Regional primary bosses (6)
4. Major story antagonists (5)
5. The overarching antagonist
6. Secondary bosses (12)
7. Elite named enemies (20)
8. Revelation matrix
9. Names introduced in this document

---

## 0. How to use this document

- **Writers** take identity, voice, dialogue and lore-source lists from here. New lines must match the voice notes.
- **Designers/engineers** take phases, attack tables and arena rules from here and express them as data (`boss` definitions consumed by `combat-engine`). The Phase 1 prototype boss (`boss.sexton`, §6.1) is written to implementation depth; all others are design intent to be refined when their region enters production.
- **Artists/audio** take silhouettes, palettes, arena dressing and music direction from here.
- Every boss lists **Sources**: the places a player can reconstruct the story. A boss is not "done" until at least four independent sources exist in content.

---

## 1. Design philosophy and rules

### 1.1 Principles

1. **A boss is a person first.** Every major boss was someone, wanted something, and believes they are right. The fight is the argument continued by other means.
2. **Every boss teaches the world.** Each encounter must hand the player one true thing about the mythology and one new question (see §8). No boss exists only as an obstacle.
3. **Briar keeps; Hush forgets.** Briar bosses are loud, vivid, crowded, generous with telegraph colour (crimson sap, gold pollen-light). Hush bosses subtract: sound drops out, UI elements fail, telegraphs are *absences*. A player should know which force they face with the screen muted or the colour removed.
4. **Mechanics are the biography.** The Sexton digs graves. The One Name erases yours. The Brimming fights as other people. If the mechanic could be moved to a different boss without anyone noticing, it is the wrong mechanic.
5. **Nothing is explained in a long cutscene.** Pre-fight exchanges are capped at ~20 seconds, skippable by party vote, and never repeated in full on retry (a single short "again" line replaces them).
6. **Death tells the truth.** The death sequence is where the boss stops arguing. It is short, playable-through (no control lock longer than 6 s), and always leaves one physical thing in the arena that can be examined.
7. **Mercy is content.** Where a dossier lists an alternative outcome, it is a real branch with real rewards and persistent flags, not a dialogue flourish.
8. **Respect the Unrooted premise.** Bosses notice that the player comes back. Retry lines acknowledge it. Some bosses envy it; some pity it; one is terrified of it.

### 1.2 Telegraph rules (hard rules)

| Rule | Requirement |
|---|---|
| T1 Readability | Every damaging attack has a ground telegraph *and* a body tell (pose/silhouette change). Either alone must be sufficient to react. |
| T2 Minimum windup | No attack that deals >15% of a baseline player's health has a windup under 0.6 s at Tier I. Absolute floor at any tier: 0.4 s. |
| T3 Colour language | **Crimson/gold** fill = Briar damage. **White-out with dark rim** = Hush effect. **Blue-green ripple** = water/Mere. **Flat amber** = physical. Shapes carry the same information for colour-blind players (Briar = jagged edge, Hush = dotted edge, physical = solid edge). |
| T4 Audio tell | Every boss has one unique "big attack" sound cue ≥0.5 s before impact. Hush bosses invert this: the cue is the music *dropping out*. |
| T5 Dodge honesty | The dodge's invulnerability window (design target 0.30 s) must clear any single hit. Multi-hit attacks space their hits ≥0.45 s apart or are positional (leave the area). |
| T6 No off-screen kills | Attacks originating off-screen draw an edge indicator. Isometric occlusion: bosses and telegraphs render through walls as outlines. |
| T7 Punish windows | Every heavy attack is followed by a recovery ≥ its windup. Bosses are not allowed to chain two heavies without a recovery at Tier I–II. |
| T8 Server authority | Telegraph start times are server-stamped; clients render from server time. Hit resolution is server-side against server positions with lag compensation bounded at 150 ms. |

### 1.3 Relative units

- **Player baseline** (level-appropriate, average gear): Health **100**, basic attack **10**, sustained solo damage **≈12/s**, dodge cooldown 0.9 s, dodge i-frames 0.30 s.
- **Boss health** is quoted for **solo, Tier I**. A "minute" of fight ≈ 720 health.
- **Poise**: bosses accumulate stagger from hits; at threshold they enter a 2.5 s STAGGER (bonus damage ×1.25). Poise thresholds are quoted as multiples of basic-attack hits.

### 1.4 Phase rules

- Primary bosses and story antagonists: **3 phases** (plus optional hidden phase at Tier III+). Secondary bosses: **2–3**. Elites: **1 signature mechanic**, no phases.
- A phase change must change *what the player does*, not only the numbers: new space to manage, new priority target, new verb.
- Phase transitions are short invulnerable beats (≤4 s) that clear lingering projectiles and give a line of dialogue. Damage overflow past a phase gate is discarded (no phase skipping), except in hidden/alternative-outcome logic where stated.
- Wipes reset the room; alternative-outcome progress (e.g. "bells rung", "names spoken") persists for the instance so retries are not punished narratively.

### 1.5 Co-op scaling (1–4 players)

| Parameter | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Boss health | ×1.00 | ×1.75 | ×2.50 | ×3.25 |
| Poise threshold | ×1.00 | ×1.60 | ×2.20 | ×2.80 |
| Adds per wave | base | +1 | +2 | +3 |
| Targeted mechanics (marks, pursuits) | 1 target | 1 | 2 | 2 |
| Damage dealt by boss | ×1.00 | ×1.00 | ×1.05 | ×1.10 |

- Scaling is fixed at encounter start from connected party size; a disconnect does **not** rescale mid-fight (prevents drop-exploits) but the disconnected player's targeted mechanics are redistributed.
- **Solo adaptations:** any mechanic that requires two bodies (two plates, split soak) has a solo form (an NPC echo, a slower timer, or an object that can be propped). No mechanic may be impossible solo.
- **Downed state:** co-op players are downed, not dead, for 20 s (revivable in 3 s). Narratively, an Unrooted who dies simply returns — full wipes are what cost "a memory" (flavour line in the Ledger only; never a progression penalty, per CANON_CORE law 8).
- **Echoes:** duplicate classes are canon. Bosses with class-specific lines address the first such player by name and the second as "and you — again."

### 1.6 Difficulty tiers add mechanics, not just numbers

| Tier | Name | Numeric change | Mechanical change (general rule) |
|---|---|---|---|
| I | **Wake** | baseline | Full telegraphs, generous recoveries. |
| II | **Thorned** | health +25%, damage +15% | Each boss gains its listed **Tier II mechanic** (usually an arena hazard that persists between phases). |
| III | **Rooted** | health +50%, damage +30%, windups −10% (floor T2) | Each boss gains its **Tier III mechanic** (usually a rule that changes target priority) and its hidden phase if any. |
| IV | **Hushed** | as III | A **Hush modifier** rotates weekly: e.g. *Unnamed* (ally nameplates/health bars hidden), *Unsequenced* (one phase order is shuffled), *Unheard* (audio tells removed; visual tells brightened). Briar bosses fight "in a thinning place". |
| V | **Unrooted** | as III, no downed state | Boss-specific **truth mechanic**: the encounter's lore conceit is turned fully against the party (listed per boss for launch bosses). |

Each launch boss dossier lists its Tier II, III and V additions.

### 1.7 Storytelling rules ("reconstruct, don't recite")

1. Each major boss has **≥6 source fragments** spread across **≥4 channels**: NPC talk, inscriptions, item descriptions, environment, personal/side quests, memories (memory-salt, Grainreadings), hidden areas, combat barks.
2. **No single source is complete.** At least one fragment must be *wrong or self-serving* (a church plaque, a rival's gossip), and at least one fragment must be available only **after** the kill, so the fight is re-interpreted in hindsight.
3. **One fragment is class-gated flavour** (CANON_CORE §8 knowledge gates). It deepens; it never blocks.
4. **Combat barks carry story.** Three or four lines per phase, never repeated more than once per attempt.
5. **Unique equipment speaks in a consistent voice:** two to four sentences, past tense, no numbers, ends on an image rather than an explanation.
6. **The Ledger entry** written after each boss is in Orrin Tallow's hand. It is always accurate, and attentive players will notice it is sometimes *slightly too well informed*.

---

## 2. The dossier template

```
### <n>. <Name> — <principal title>            id: boss.<snake_case>
Region / Age / Encounter type / Recommended party
IDENTITY        Full name · Titles · Original identity · Physical description
HISTORY         Background · Family & relationships · Affiliations
MIND            Motivation · Personal tragedy · Why an enemy · Why justified
THE TREE        Connection to the World Tree · Connection to the corruption
VOICE           Voice notes · Pre-fight · Phase lines · Retry line · Death
PLACE           Arena design · Environmental storytelling · Music direction
COMBAT          Stats · Phases · Attack table (name, shape, windup, damage, recovery, telegraph)
                Unique abilities · Co-op notes · Tier II / III / V additions
AFTER           Death sequence · Lore revelations · Questions left open
REWARDS         Loot table · Unique equipment (with description text)
THREADS         Quest connections · Alternative outcomes · Class-specific interactions
SOURCES         Where the story can be learned (≥6, ≥4 channels)
```

Loot table convention: **G** guaranteed · **C** common (≈35%) · **U** uncommon (≈12%) · **R** rare (≈3%) · **F** first-kill only. Rates are placeholders for `loot_table` data; all drops are rolled server-side per player (personal loot).

---

## 3. Regional primary bosses

### 3.1 Aldric IV Aldervane — the Rooted King            id: `boss.rooted_king`

**Region:** Briarmarch — the Under-Vault beneath Caer Aldren · **Age I, chapter 4** · Main-quest boss · Party 1–4

#### Identity
- **Full name:** Aldric Edrec Aldervane, fourth of his name.
- **Titles:** King of Veldrenn; Anointed of the Crown-Fruit; Keeper of the Three Clauses. After the Thornwake: *the Rooted King*, *the Last Tithe-Payer*.
- **Original identity:** A competent, unloved, dutiful monarch of sixty-three who inherited a secret at his coronation and paid it for thirty-one years without once pretending to himself that it was anything but murder.
- **Physical description:** A tall old man grown *into* his throne. The Root-Throne — a knuckle of living root the width of a house — has taken him from the hips down and along the left arm; bark climbs his ribs in neat courses like masonry. His right arm is free and still strong, and holds the greatsword *Fealty*. The crown has been lifted off his brow by thorn-growth and hangs a hand's breadth above his head on a lattice of briar, so he appears perpetually mid-coronation. Crimson sap runs where a man would sweat. His eyes are entirely clear. He is not mad, and that is the horror of him.

#### History
- **Background:** Crowned 1,155 YC. On the night of his coronation the Vigil-Marshal of the day took him down the Tithe Stair and showed him the root, the ledger of names, and the arithmetic: so many lives a generation, and the fields do not fail and the line does not break. He asked how many kings had refused. The answer was two, and the famines that followed each are in every Veldrenn schoolbook under other causes. He paid. He kept the count low. He chose the tithed himself rather than let clerks do it, and he read every name.
- **The Thornwake:** When the Briar came up through the city he understood it as a demand for arrears. The Vigil's oldest instruction said that in extremity the root would accept *Blood* — an Aldervane — in place of many. He ordered his grandson carried down. Ser Maelis Corvane carried the boy, turned at the last door, and was killed; Tobren went through; the king sat down on the root himself to complete the payment with his own body. It was late and wrong. The city fell anyway. The root kept him.
- **Family & relationships:** Late wife **Queen Maud** (d. 1,169); daughter **Iselde** (Princess-Regent in exile), whom he sent away from the capital three days before the Thornwake without explanation; grandson **Tobren** (the Thornling Prince); a bastard son fostered north as an infant, whom he has never seen and has thought about every day (**Dregan Vosk** — the king knows the name the boy was given). **Edmund Crayle**, his Vigil-Marshal, is the only living man who has seen him weep.
- **Affiliations:** `faction.aldervane` (head), `faction.vigil` (liege), `faction.canopy` (anointed lay patron).

#### Mind
- **Motivation:** To finish paying. He believes that if the Tithe is ever completed correctly the Briar will recede, and that he is the only one left who knows the full sum.
- **Personal tragedy:** He gave the root his grandson and it was not enough; and he knows the girl he ordered killed on the stair was right.
- **Why he became an enemy:** He is the conduit. While he sits, the root beneath Caer Aldren drinks through him and the Briarmarch grows. He will not rise, and he will kill anyone who tries to lift him, because he believes that if he stops paying, *everyone* is forfeit.
- **Why he believes he is justified:** "Thirty-one years. Four hundred and six names. Against that, a kingdom fed. Tell me the number at which you would have stopped, and I will tell you which winter your children would have died in."

#### The Tree
- **World Tree:** The Root-Throne is a true root of Thirn — the Church consecrated it as *holy root* at the kingdom's founding. Aldervane fertility is the Tree's payment for regular feeding. The king is, in effect, a tap.
- **Corruption:** He is the Briar's single largest mouth in Veldrenn. He is being *kept*: every memory he has is being laid into the Grain while he still lives, which is why he recites.

#### Voice
*Measured, courteous, exhausted; speaks in accounts and in the royal plural only when lying.*
- **Pre-fight:** "You may approach. We do not rise; you will forgive us. … You are dead, I think. I signed something. I sign so many things."
- **To the Warden:** "Corvane. You sang him the barley song. I could hear it from the throne room. I have heard it every hour since."
- **To the Ravager** (he recognises the jaw): "Come into the light. … No. No, it cannot be. *Who fostered you?*"
- **Phase 2 (the ledger):** "Then hear the count. You will not strike a man while he reads the dead. — You will. Good. Someone should."
- **Phase 3 (the crown descends):** "It is not I who wants you. Understand that. I only owe."
- **Retry line:** "Again? It keeps what it kills. It does not keep you. I do not know which of us that shames."
- **Barks:** "Four hundred and six." / "Kneel or be counted." / "The fields did not fail! *They did not fail!*" / "Maud would have refused. That is why I never told her."
- **Death:** "Is it paid? … Tell Iselde I sent her away on purpose. Tell her that was the only thing I did on purpose."

#### Place
- **Arena — the Root-Throne:** A circular vault ~22 tiles across, carved by Old Ysmaric hands and re-dressed by Veldrenn masons. The Root-Throne fills the north third. The floor is a shallow bowl with **six tithe-channels** — grooves radiating from the throne like spokes — that fill with crimson sap during the fight. Twelve stone **name-stelae** ring the wall, each cut with decades of tithe names; they are destructible cover in phase 1 and ammunition in phase 2.
- **Environmental storytelling:** The stair down is worn in two tracks — one deep (descending feet), one barely marked (returning). A child's wooden horse lies on the fourth step from the bottom. At the last door, a dark stain and a Vigil shield, split; Wardens see their own device on it. The stelae's most recent names are in the king's own hand; the last entry is *Tobren A.* and after it, cut shakily and unfinished, *Aldr—*.
- **Music direction:** "Fealty" — a slow court pavane for viols and a single field drum, in a major key that keeps failing to resolve. Phase 2 adds a boy treble singing the barley song a tritone off. Phase 3 the viols are replaced, instrument by instrument, by bowed wood and creaking — the same melody played by the root.

#### Combat
**Stats (solo, Tier I):** Health **4,300** (≈6 min) · Poise 14 hits · Immobile in phases 1–2 (rooted); the *arena* moves instead.

**Phase 1 — The Audience (100–65%).** The king fights seated. The player learns the channels.

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Fealty, Sweeping** | 180° arc, 6 tiles from throne | 0.9 s | 26 | 1.0 s | Sword drawn back across body; amber arc |
| **Fealty, Descending** | Line 9×2 tiles | 1.2 s | 38 | 1.4 s | Sword raised; crown-lattice flares gold |
| **Open the Channels** | 3 of 6 tithe-channels flood (alternating sets) | 1.5 s | 12/s while standing in sap; *Rooted* (snare 1 s) on entry | — | Sap wells visibly at the throne end and runs outward |
| **Summon the Tithed** | 3 Tithe-bearers rise at stelae | 2.0 s channel | — | — | Named stelae glow; each add bears a name |
| **Royal Assent** | Targeted circle r2 under a player, root spike | 1.0 s | 30 + knock-up | 0.8 s | Jagged crimson circle; floor cracks |

*Rule of the phase:* Tithe-bearers walk **toward the throne**, not the players. Each one that reaches it is "paid" — heals the king 3% and floods a channel permanently until phase end. Kill or body-block them.

**Phase 2 — The Count (65–30%).** The king opens the tithe ledger and reads. A **Count** meter fills as he reads names (1 name / 1.5 s; 60 names fills it).

- **The Count:** At full meter he completes *Paid in Full* (arena-wide, 90 damage). The count is **set back** by damaging him (−1 name per 2% health), **paused** while he is staggered, and **reduced by 10** each time a name-stela is toppled onto a flooded channel (interact 1.5 s; dams that channel for the phase).
- New attacks: **Strike the Name** (he reads a *player's* name — if recorded; Unrooted have none, so he reads the name on their grave — and a root-lash chases that player for 6 s; 20 per hit, 0.7 s windup per lash), **Arrears** (all open channels pulse outward in a ring, 1.3 s windup, 24, jump the gap between rings).
- Tithe-bearers now spawn in pairs and *recite* — their voices add to the Count (+1 name/3 s each while alive).

**Phase 3 — The Crown Descends (30–0%).** The lattice lowers the crown onto his head and the root takes over. He goes silent; the throne tears free of the wall and the **whole root moves** — the boss becomes a slow-turning arena hazard with the king as its weak point.

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Coronation** | Rotating beam of gold pollen-light, 2 arms → 4 at 15% | continuous | 20/tick (0.5 s) | — | Arms visible; rotate 30°/s |
| **The Root Remembers** | Replays a phase-1 or phase-2 attack as a crimson ghost at double area | 1.4 s | as original | — | Ghost image of the king performs it first |
| **Take Him Up** | Root slam on highest-threat target, r3 | 1.1 s | 42 | 2.0 s (root stuck — exposes king, +50% damage taken) | Root rears; shadow |

**Unique abilities:** *The Tithe Is Owed* — passive: for every player death in the room, **nothing happens** (the root cannot keep the Unrooted). For every *NPC ally or summon* death, the king heals 2%. This is the game's first mechanical statement of law 8, and the Ledger remarks on it.

**Co-op notes:** With 3–4 players two channels' worth of Tithe-bearers spawn on opposite sides, forcing a split. Solo: stelae topple in 1.0 s and one Wakeful NPC, **Sergeant Pell**, holds the stair and will body-block one bearer per wave.

- **Tier II (Thorned):** Dammed channels re-open after 40 s.
- **Tier III (Rooted):** *Blood for Blood* — one player is marked "Heir" each phase; Tithe-bearers path to them instead; if three reach the Heir, the Heir is carried to the throne (must be freed in 5 s or is "paid": downed, king heals 8%).
- **Tier V (Unrooted) truth mechanic:** *The Unfinished Name* — the last stela's *Aldr—* must be completed. A player must stand at the stela and channel 6 s (cutting the king's name) during phase 3 or the root cannot die (health floor 1%). Completing a king's name on the tithe-stone is the kill.

#### After
- **Death sequence:** The root releases him all at once. He falls forward off the throne — a small old man — and the crown stays where it was, hanging in the briar over an empty seat. The sap in the channels turns clear and drains. Behind the throne the wall has split: beyond it the root goes *down*, lit from below with a slow gold pulse like breathing. Crayle's voice from the gallery above: "He paid everything he had. You have just made it worth nothing." Crayle leaves with the Thornling Prince; pursuit is blocked by regrowth.
- **Lore revelations:** (1) The Briar issues from the consecrated holy root — the corruption *is* the Tree. (2) The Root-Tithe existed for eleven centuries. (3) The root cannot keep the Unrooted. (4) (Ravager/attentive players) the king had a son in the north.
- **Questions left open:** Who taught the first Aldervane the arithmetic of the Tithe? Why is the oldest stela — the founding one — in a different, neater hand than any king's? (Reveal-ladder seed; never answered in Age I.)

#### Rewards
| Drop | Rate |
|---|---|
| *Fealty* (greatsword, unique) | F for Warden/Ravager-eligible; else R |
| *The Hanging Crown* (helm, unique — cannot be "worn"; floats) | R |
| *Tithe-Ledger Leaf* (lore item, 1 of 12; collect set) | G (one per kill) |
| *Kingsap* (crafting, legendary reagent) | G ×1–2 |
| Regional set piece, Aldervane Court | C |
| Cosmetic: *Mid-Coronation* (crown-lattice helm effect) | Tier III+ F |

- **Fealty** — *"The sword of the kings of Veldrenn was never used in war. It was carried down a stair once a generation and held, point down, while a list was read. The grip is worn in the shape of a hand that did not want to be holding it."* Legendary effect direction: heavy attacks mark enemies as *Owed*; killing an Owed enemy refunds the cooldown — "payment received".
- **The Hanging Crown** — *"It never touched him. The briar held it a hand's breadth off for a year, and under it he grew old twice as fast. There are those who say a crown should be heavy. This one was patient."*

#### Threads
- **Quests:** `mq.a1.04` (the Under-Vault). Opens `pq.warden.*` stair sequence, `pq.ravager.*` "Who Fostered You", `fq.aldervane.*` (what to tell Iselde — three options: the truth, the kind lie, nothing; persistent flag consumed in Age II).
- **Alternative outcome — none for his life.** He cannot be spared; the root will not release him. The *choice* is the message to Iselde and whether to take or leave the crown hanging (leaving it is remembered by the Court-in-Exile in Age II).
- **Class interactions:** *Warden* — the split shield at the last door triggers the first crack in her false memory ("I turned back. I turned back *before* the door. Didn't I?"). *Ravager* — the king's recognition; unique death line: "They named you Dregan. I asked." *Druid* — hears the root "drinking in rhythm"; can call the channel order one beat early (minor telegraph assist — flavour-level). *Necromancer* — can read a Tithe-bearer in the antechamber and learns the tithed were told they were pilgrims.

#### Sources
1. Tithe-Ledger Leaves (12; item descriptions list names, trades, ages — and the king's marginal notes).
2. The stair, the wooden horse, the split shield (environment).
3. Father Emeric Holloway's sermon on "the Anointed's quiet burden" (NPC; pious and wrong).
4. Vigil cant inscription at the Tithe Stair head: *WHAT GOES DOWN IS GIVEN* (Warden reads it fully).
5. Iselde's letter fragment in Emberwick: "He sent me to the border for my health. I am never ill."
6. Memory-salt *A King at His Sums* (Port Vey; post-kill availability).
7. Combat barks and the Count itself (the names are real and recur as family names of Emberwick NPCs).
8. Post-kill: the founding stela behind the throne (hidden alcove).

---

### 3.2 The Thousand-Leaf Choir — a Waking Shard of Sibbeleth            id: `boss.thousand_leaf_choir`

**Region:** Sibbelwood — the Singing Hollow · **Age I, chapter 5** · Main-quest boss · Party 1–4

#### Identity
- **Full name:** It has none. The Kindreds call it **the Choir**; Maedra Hollowroot called it "the part of Her that is nearly awake".
- **Titles:** the Thousand-Leaf Choir; the Waking Shard; *She-Who-Is-Several*.
- **Original identity:** A fragment — perhaps a fiftieth part — of the mind of **Sibbeleth the Thousand-Leaf**, Firstfruit of wild growth, who shattered herself across a forest in the Fellwar to hide from the roots. For three thousand years this shard dreamed as a grove. On the Thornwake it began to wake, and waking, began to *remember what it was hiding from*.
- **Physical description:** Not one body. A ring of **seven great trees** whose trunks have split into mouths, grown together overhead into a single canopy that moves like a held breath. Between them, assembling and falling apart, a **figure of leaves and antler and bird** the height of three people — the Shard's attempt at a face. It never quite completes: the leaves are always the wrong season for each other. When it speaks, all seven mouths speak, a fraction out of time, in the voices of everything the Wood has ever absorbed.

#### History
- **Background:** Sibbeleth was the Firstfruit least like a ruler — appetite and increase without design. When Vhal showed the mortals how gods could die, she did not fight. She understood before her kin did that the danger was never the mortals; it was *beneath*. She tore her mind into leaves and scattered it so that no single reading could take all of her. The Kindreds are the people who grew up in the scatter. The Wood shaped them — bred them for attentiveness and quiet, culled groves that grew loud — not from malice but as a tree shapes its bark.
- **Family & relationships:** Sibling Firstfruit (it speaks of Karrow with something like disgust and of Mereth Vey with grief). **Maedra Hollowroot** is its favoured gardener. **Liath Fenmoor** carries one of its seeds; the Choir calls her "little splinter" and cannot decide whether she is daughter or stolen property.
- **Affiliations:** It *is* what `faction.greenoath` worships, without their understanding.

#### Mind
- **Motivation:** To stop being read. Awake, it can feel the Kernel's attention moving up through the roots toward it. Its plan — insofar as a shard plans — is to pull all the scattered pieces of Sibbeleth back together *into something too large to swallow*, which means absorbing the Sibbelwood: every grove, beast and Kindred.
- **Personal tragedy:** It hid for three thousand years inside the very organism it was hiding from. The forest's roots are the Tree's roots. There was never anywhere else.
- **Why an enemy:** Its gathering is killing the Kindreds — "leaf-giving" has become a harvest of whole villages. And it wants the Druid's seed back.
- **Why justified:** "You are afraid of thorns. *Thorns.* You have not looked down. I have been looking down since before your kind had a word for 'under'."

#### The Tree
- **World Tree:** A Firstfruit — literally a fruit of Thirn that refused to be sown. Its terror is the game's first testimony, from a god's own mouths, that the thing beneath the Tree is to be feared.
- **Corruption:** The Choir is *not* Briar-taken. It is fighting the Briar for the same prey. The Briar growth in the Sibbelwood stops in a hard line at the Singing Hollow. This is the first place the player sees the two phenomena as *competitors* — and, at the Unspoken Glade nearby, the first Hush, which the Choir fears less than the roots.

#### Voice
*Plural, overlapping, tender and appalling. Uses "we" until phase 3, when the voices fall out of unison and one says "I".*
- **Pre-fight:** "Hush now. Hush. No — not *that* word. Quiet. Be quiet, small things. It listens for footsteps."
- **To the Druid:** "Little splinter. Maedra planted you so well. Come back into the wood; you were only ever on loan."
- **To the Necromancer:** "You have been *down*. We can smell the dark on you. What did it look like? No. Do not tell us."
- **Phase 2:** "We were Thousand. We will be Thousand again. Every leaf. Every one of you."
- **Phase 3:** (voices separating) "It is under us — / it reads — / it is reading us *now* — / **I** do not want to be a page."
- **Retry line:** "They come back unwritten. *How?* Teach us. Teach us and we will let the village go."
- **Barks:** "Give the old ones. They were promised." / "Be still, be still, be *leaf*." / "Brother ate, sister drowned, we *hid*."
- **Death:** "Thank you. No — not thanks. It will have this piece now. You have *fed* it. … Run from the roots, splinter. There is no from."

#### Place
- **Arena — the Singing Hollow:** A natural amphitheatre ~26 tiles across. The **seven Mouth-trees** stand at the rim (each a targetable sub-entity). The floor is deep leaf-litter with **four root-rings** (concentric, slightly raised). Shafts of green-gold light move slowly clockwise; standing in light is safe from *Leaf-fall*.
- **Environmental storytelling:** The path in passes through three empty Kindred villages, each emptier of *objects* than the last — the Wood has absorbed cradles, looms, door-lintels. In the Hollow's litter are shoes. Only shoes. Carved on the oldest Mouth-tree in Old Ysmaric, readable only after the fight: a single glyph that the Marginalia gloss as *"under"*. Just west, the **Unspoken Glade**: a clearing where the birdsong stops at an exact line and a village's well stands with no village around it. The Choir's roots avoid it.
- **Music direction:** "Seven Mouths" — unaccompanied voices in seven parts built on overlapping lullabies from each Kindred grove, one part per Mouth-tree; as Mouths are silenced their part drops out. Phase 3: one solo voice, a low drone *from below the mix* (the first use of the Kernel's leitmotif — a single sustained fifth with a slow pulse), and no percussion at all.

#### Combat
**Stats (solo, Tier I):** Shard-figure health **3,000**; each Mouth-tree **350**. Poise (figure) 12 hits.

**Phase 1 — Lullaby (figure 100–60%).** The leaf-figure fights in the centre; Mouths sing buffs.

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Antler Rake** | 140° arc, 4 tiles | 0.8 s | 22 | 0.9 s | Figure lowers "head"; amber arc |
| **Leaf-fall** | Arena-wide except in light-shafts | 2.0 s | 30, applies *Leaf-given* stack | — | Canopy exhales; shafts brighten |
| **Flock** | 3 bird-swarms home on players, 7 s | 0.6 s | 8/hit | — | Figure sheds its birds; it is smaller while they fly (takes +20% damage) |
| **Root-ring Rise** | One concentric ring erupts | 1.1 s | 26 + knock outward | 0.8 s | Ring glows green-gold, inside → out order |
| **Verse** (Mouth-tree) | Singing Mouth buffs the figure (rotating: haste / regen / armour) | 3.0 s, visible notes | — | — | The singing Mouth opens; interrupt by dealing 60 damage to it |

*Leaf-given* (debuff): each stack −8% movement speed and leaves sprout on the character sprite; at 5 stacks the player is *Rooted* for 4 s (allies can cut them free, 1.5 s interact). Stacks decay in light.

**Phase 2 — Gathering (60–25%).** The figure dissolves and **possesses the Mouths** one at a time (untargetable figure). The active Mouth vomits a wave of **Leaf-Given** (slow, elderly-voiced husks — "Come in, love, it's warm") and channels **Gather** at a random player: a pull toward the Mouth (resist by moving; being swallowed = 45 damage + 3 Leaf-given stacks and spat out). Killing the active Mouth-tree ends its turn and deals 8% to the Shard. The party must kill **four of seven** Mouths to end the phase. *Which four matters:* each surviving Mouth keeps its Verse in phase 3.

**Phase 3 — Looking Down (25–0%).** The figure re-forms, incomplete and frantic. The light-shafts go out. The lowest root-ring begins to pulse gold *from underneath* — the Kernel's attention. The Choir now divides its attacks between the players and the floor.

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Scatter** | Figure bursts into 5 leaf-vortices, re-forms at one | 1.0 s | 18/vortex contact | 1.2 s (vulnerable where it re-forms) | The true vortex has antlers |
| **Not That Word** | Cone of silence, 8 tiles — abilities with a voice/cast component locked 3 s | 1.2 s | 10 | 1.0 s | Dotted white cone (a *Hush* telegraph — the Shard is borrowing the only thing the roots fear) |
| **It Reads** (environmental) | Gold pulse spreads up through root-rings, inner→outer, every 20 s | 2.5 s per ring | 35 to anyone on a pulsing ring — **players and the Choir alike** | — | Ring glows gold from below; low drone swells |
| **Cling** | Grabs nearest player as a shield for the next *It Reads* | 0.9 s | 0; held 3 s | — | Figure's arms open; allies break the grab with 80 damage |

*Rule of the phase:* *It Reads* damages the boss (6% per pulse it is caught in). The Choir tries to stand on safe rings; players can bait or knock it onto pulsing ones. The fight ends with the party and a god's fragment dodging the same telegraph.

**Unique abilities:** *Several* — the Choir cannot be staggered while any Mouth is singing. *Borrowed Voices* — Leaf-Given husks speak lines keyed to the party's quest history (a rescued NPC's grandmother, etc.).

**Co-op notes:** Mouth interrupts scale with party; 3–4 players face two simultaneous Verses. Solo: only one Verse ever sings, and the Tarnwatch Hart (if spared, `flag.hart_spared`) enters at phase 2 and breaks one Mouth for the player.

- **Tier II:** Light-shafts rotate faster and one is false (dim tint; Druids see it plainly).
- **Tier III:** *Splinter-call* — one player per phase is named "splinter" and is the sole target of Gather for all Mouths until a Mouth dies.
- **Tier V truth mechanic:** *No From* — *It Reads* begins in phase 1 and accelerates; the fight is on a timer set by the thing beneath, and the Choir will, at 10%, offer a truce: stop attacking for 10 s and it shields the party from one final arena-wide reading. Kill it early and the party must survive that reading unshielded.

#### After
- **Death sequence:** The figure does not fall; it *settles*, leaf by leaf, into the litter. The surviving Mouths close. Then the root-rings pulse once more, bottom to top, slow and satisfied, and every fallen leaf turns from green to an even, printed-looking brown, as if pressed in a book. One thing remains: a single green **seed** the size of a fist, warm.
- **Lore revelations:** (1) Sibbeleth is a god, alive, shattered, and *hiding*. (2) The forest is not benevolent: it farmed its people. (3) There is something under the roots that *reads*, and gods fear it. (4) The Hush is something even a god would borrow as a weapon against the roots.
- **Questions left open:** What does "reads" mean? If the Wood feared the roots, why does the Briar — which comes from the roots — stop at its border? What happens to the other forty-nine parts of her now?

#### Rewards
| Drop | Rate |
|---|---|
| *Seed of the Thousand-Leaf* (quest/legendary reagent; decision item) | G (first kill) |
| *Sevenmouth* (staff/focus, unique) | F for caster-eligible; else R |
| *Wrong-Season Mantle* (shoulders, unique) | R |
| *Pressed Leaf* (lore collectible, 1 of 7 — one per Mouth) | G |
| Regional set piece, Moss-Speaker | C |
| Cosmetic: *Leaf-given* sprite trail | Tier III+ F |

- **Sevenmouth** — *"Cut from a tree that sang. It does not sing now, but held to the ear it gives back the last thing said near it, a little late, in a voice not quite yours. The Kindreds would not have it in their houses."* Effect direction: spells echo once at reduced power after a delay.
- **Wrong-Season Mantle** — *"Bud, full leaf, turned leaf and bare twig on a single branch. She could never agree with herself what time it was. It is the nearest thing to a portrait she left."*

#### Threads
- **Quests:** `mq.a1.05`. **Seed decision** (persistent, referenced in Ages II–V): *plant it* at Low Tarn (Greenoath +, the Wood regrows around Emberwick's flank in Age IV), *give it to Maedra* (if alive), *give it to Wick* for the Marginalia, *let the Druid keep it* (Druid only; `pq.druid.*`), or *carry it to the Unspoken Glade* (hidden; Quietist standing; the seed is forgotten — and with it, something small in every Kindred NPC's dialogue).
- **Alternative outcomes:** The Choir must be defeated, but **how many Mouths survive** (0–3) is tracked: surviving Mouths become quest-givers of a sort in the post-fight Hollow (`sq.sibbelwood.*` "What the Mouths Remember"), each holding one memory of the Age of Crowns.
- **Class interactions:** *Druid* — unique pre-fight; at death her graft *answers* (she speaks one line in the Choir's plural, involuntarily). This is the Druid's "terrible revelation" beat: "little splinter" is literal. *Necromancer* — recognises *It Reads* as what he saw in his second descent; unique Ledger entry. *Warden* — reads the scene as a liege devouring its vassals; unique bark. *Ravager* — the Hunger stirs at "Brother ate"; a hidden line about Karrow.

#### Sources
1. Kindred leaf-giving songs (NPC; the verses, read coldly, are instructions for a cull).
2. The three emptied villages and the shoes (environment).
3. Pressed Leaves ×7 (item descriptions — each a memory in the first person plural).
4. Hale Thornless's argument with the Moot (NPC; hostile, mostly right, wrong about motive).
5. The *"under"* glyph (inscription; Wick translates post-kill).
6. Maedra Hollowroot's grafting-notes (hidden area beneath Low Tarn; Druid-gated annotation).
7. Combat dialogue.
8. Canopy bestiary entry "Demon of the Green" (church text; wrong in every particular).

---

### 3.3 Tallymistress Corenza Marlo — the Brimming            id: `boss.the_brimming`

**Region:** Saltwrit Mere — the Counting Basin, Port Vey · **Age I, chapter 6** · Main-quest boss · Party 1–4

#### Identity
- **Full name:** Corenza Aletta Marlo.
- **Titles:** Tallymistress of the Saltwrit League; First Signatory of the Tally-Houses; *the Brimming*; in the docks, "Mother Everyone".
- **Original identity:** The sharpest contract-factor of her generation: a fishwife's daughter from the Drowned Quarter who became head of the League at thirty-eight by never once forgetting a clause.
- **Physical description:** Fifty-one. A broad, handsome, immaculately dressed woman in League grey and sea-silk whose outline *will not hold still*. Her face shifts by degrees — a stevedore's squint, a child's gap-tooth, an old man's tremor — as borrowed memories surface. Memory-salt has crystallised at her hairline, knuckles and the corners of her eyes like frost. Water beads on her skin and runs *upward*. In phase 3 she is a column of Mere-water in the rough shape of a woman, with dozens of faces turning in it like fish.

#### History
- **Background:** The League seals contracts with a shared draught of the Mere: both parties drink and briefly hold one another's memory of the agreement. Corenza built her career on drinking *more* — holding both sides' memories permanently, becoming the living record of every major deal in Port Vey. After the Thornwake the trade in memories of that night exploded (the bereaved selling grief to eat; the curious and the cruel buying). Someone had to verify provenance. She drank every one. She has, by her own count, died eleven thousand four hundred times on a single night.
- **Family & relationships:** Brother **Matteo Marlo** (alive; she no longer reliably knows which of her childhoods is the one with him in it). **Factor Piero Lank** is her protégé and is quietly horrified. She bought the memory of the player character's death from a scavenger who looted the Tithe Road — it is in her now, and it is why the party has come.
- **Affiliations:** `faction.tallyhouses` (head). Lapsed, practical observance of the Tidal Rite.

#### Mind
- **Motivation:** First: to be the complete and incorruptible ledger of her city. Now: to *not be alone in herself*. Each new memory quiets the others for an hour. She cannot stop.
- **Personal tragedy:** She has lost the ability to locate her own life among the others. She remembers a mother's hands — several mothers' hands. She keeps a private tally-book titled *Mine (Probable)*.
- **Why an enemy:** She holds the party's deaths and will not give them up — they are the only memories of the Thornwake she has that *end and then continue*, and she is ravenous to know how. And the League under her is strip-mining the grief of the Briarmarch's refugees.
- **Why justified:** "They *sold*. Fair weight, witnessed, sealed. I did not take one tear that was not offered. If you want to be angry, be angry at what made a memory worth more than the bread it buys."

#### The Tree
- **World Tree:** The Mere is the dissolved body of **Mereth Vey the Tidewife**. Memory-salt is a goddess's own Quick precipitating around mortal memory. Corenza is, unknowingly, performing in miniature what the Grain does: holding the record of many lives in one vessel — and showing what it does to the vessel if the vessel is a *person*.
- **Corruption:** Neither Briar nor Hush has her. She is a third thing: god-drunk. But the Hush is drawn to her — a mind already losing its sequence — and a thin Hush-well has opened in the Basin's lowest cistern, which is why some of her memories are going missing and why she is drinking faster.

#### Voice
*Warm, brisk, commercial — until another voice surfaces mid-sentence. She apologises for them like a hostess for noisy children.*
- **Pre-fight:** "You'll be the ones from the Tithe Road. I know you. I know you *extremely* well — I have you from the inside. Sit. — *don't let them take the boat, Da* — excuse me. Sit. Let us discuss price."
- **To the Warden:** "You sang on a stair. Lovely voice. I hum it at my desk and the clerks ask what it is."
- **To the Necromancer:** "A professional courtesy, Lector: you and I are in the same trade. I merely pay my dead."
- **Phase 2:** "That's not — that isn't mine. *Whose is that?* Somebody claim it!"
- **Phase 3:** (many voices) "We are witnessed. We are sealed. We are *full* — "
- **Retry line:** "There you are again. Do you know I have your *first* one, and now I'm getting the rest for free?"
- **Barks:** "Fair weight!" / "*Mam? Mam, the thorns are in the —*" / "Clause nine: the party of the first part shall *drown*." / "Which one of me said that?"
- **Death:** (one voice, hers, small) "Marlo. Corenza. Fishmarket Stairs. A blue door. … I think that one was mine. Was that one mine?"

#### Place
- **Arena — the Counting Basin:** The League's great contract-hall: a round floor ~24 tiles across, built as a shallow tidal pool with a raised **witness-dais** at centre and **eight brass tally-sluices** at the rim. The water level is a mechanic (ankle → knee → waist). Above, galleries of ledgers; below, glimpsed through grates, the cisterns.
- **Environmental storytelling:** The antechamber is a queue: rope-lines, numbered tokens, a notice — *MEMORIES OF THE NIGHT OF THORNS BOUGHT AT FAIR WEIGHT. BRING YOUR OWN WITNESS.* Benches worn by waiting. A side office with hundreds of stoppered vials, labelled in a clerk's hand by *category of loss*. Her private desk holds the book *Mine (Probable)*: forty careful entries, then crossings-out, then a page that only says the address of a blue door. In the lowest cistern, a patch of water that reflects nothing.
- **Music direction:** "Fair Weight" — a mercantile galliard on harpsichord and hand-bells over a tidal bass ostinato; each borrowed self that surfaces brings a snatch of a different folk tune from a different region, cut off mid-phrase. Phase 3: all the tunes at once, resolving, impossibly, into Mereth Vey's theme — a descending four-note lament on solo cello, heard here for the first time.

#### Combat
**Stats (solo, Tier I):** Health **3,800** · Poise 12 hits · Mobile, medium speed; teleports through water.

**Core mechanic — Borrowed Selves.** Every 18–22 s Corenza surfaces a *self* for 12 s, changing her moveset. A portrait-frame icon over her head shows whose (silhouette of a tool: hook, lantern, scythe, sword). In phase 1 these are strangers; in phase 2 they are **the party's own deaths**.

**Phase 1 — Open Trading (100–65%). Water: ankle.**

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Seal and Witness** | Thrown seal; 2-tile burst; *Bound* (two nearest players tethered 8 s, tether snaps for 20 if >8 tiles) | 0.8 s | 16 | 0.7 s | Brass glint; ripple circle |
| **Fair Weight** | Scales appear: two plates on the floor; total "weight" (players/adds) must balance within 6 s or the heavy side takes 35 | 6 s puzzle | 35 | — | Giant scale glyph tilts in real time |
| **Stevedore** (self) | Hook-drag line 8 tiles, pulls to her; follow-up slam | 0.9 / 0.7 s | 14 / 24 | 1.0 s | Hook silhouette; amber line |
| **Lamplighter** (self) | Lobs 4 fire-pots; burning patches float on water 8 s | 0.7 s each | 12 + 6/s | 0.8 s | Arcs drawn on the floor |
| **Reaper** (self) | Wide double scythe sweep, 200° then reverse | 1.0 s + 0.6 s | 22 ×2 | 1.3 s | Field-hand's stance; sweeping arcs |
| **Sluice** | One rim sluice opens; current pushes across arena 5 s | 1.2 s | 0; displacement into hazards | — | Sluice wheel spins; blue-green flow lines |

Solo *Fair Weight*: a clerk-add ("the Witness-of-Record") spawns and can be shoved onto the light plate.

**Phase 2 — Your Own Account (65–30%). Water: knee (dodge distance −15%).** She surfaces the party's death-memories. For each class present she gains that class's **signature kit, mirrored**:
- *Warden's death* — shield-wall advance (frontal immunity; flank her), **Third Clause**: a silence-cone.
- *Druid's death* — root-snare field under each player; a spectral Briar-surge line.
- *Ravager's death* — chained frenzy: fast triple cleave, gains speed per hit landed; breaks when *she* is hit 5 times.
- *Necromancer's death* — raises two **Readings** of drowned clerks; drains health in a beam while they live.

During each Borrowed Death a **memory-vial** forms on the witness-dais (5 s). The player whose death it is can **claim** it (2 s interact, interruptible): ends that self early, staggers her, and grants that player the **cutscene-less memory fragment** (a 6-second playable vignette is queued for after the fight — the class's true death, CANON_CORE §8). Unclaimed, the vial is re-absorbed (she heals 4%) and will recur.

With duplicate classes (Echoes) she surfaces the death once and says: "Both of you? It only happened the *once*."

**Phase 3 — Brimming (30–0%). Water: waist on the floor; the dais and four floating ledger-rafts are dry.** She loses human shape.

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Eleven Thousand Nights** | Sequential Thornwake deaths replayed as arena-wide patterns: *thorn rows*, *falling masonry circles*, *crush wave* — 3 per cast | 1.2 s each | 24 each | 2.0 s after the third | Each begins with a different stranger's cry |
| **Undertow** | Pulls all in water toward the lowest cistern grate | 1.5 s | 10/s at grate; rafts immune | — | Whirlpool glyph |
| **Whose Is This** | Random player is *Mis-remembered*: their controls remain but their sprite/nameplate swap with another player's (solo: with a clerk-add) for 8 s; her targeted attacks follow the *nameplate* | 1.0 s | — | — | Faces in the water turn to look at the target |
| **Overflow** | At 15%: sluices jam open; water rises over rafts in 60 s (soft enrage) | — | drowning 15/s | — | Level visibly climbs the dais steps |

**Unique abilities:** *Mother Everyone* — damage dealt to her by a player whose death-memory she still holds is reduced 20%; claiming the vial removes it. *Precipitate* — at each phase change, memory-salt crystals crust the floor; shattering one (any hit) releases a 3 s safe bubble of *someone's happy memory* (cleanses, small heal; a line of ambient dialogue).

**Co-op notes:** Tethers and scales are the co-op heart of the fight. Solo forms above. In 4-player she may surface two Borrowed Deaths in sequence with a 4 s gap.

- **Tier II:** Burning patches persist until a sluice washes them out.
- **Tier III:** *Countersigned* — claiming a vial requires a second player (or the clerk-add) to stand on the dais as witness.
- **Tier V truth mechanic:** *Mine (Probable)* — in phase 3 forty vials surface around the arena; **one** is her own life. Breaking strangers' vials empowers her (+3% damage each); finding and returning hers (tooltip clues come from the desk book in the antechamber: the blue door, Fishmarket Stairs) ends the fight immediately in the **mercy** outcome.

#### After
- **Death sequence (default):** The column of water loses its shape and falls. The Basin drains through the grates with a long sound like a breath let go. She is left sitting on the wet floor, entirely herself, entirely human, and nearly empty. She says her death line. Salt remains where she sat in the outline of a person. From the drained cistern below, for the first time, the party hears the Mere *itself* — a woman's voice, vast and diffuse, weeping in its sleep.
- **Lore revelations:** (1) The Mere is a goddess. Mereth Vey died — chose to. **The gods can die.** (2) Memory is a substance; it can be held, traded, lost. (3) Each player recovers the **true memory of their death** — the Warden's turns out not to match what she believed. (4) One vessel holding many lives comes apart. (File that away.)
- **Questions left open:** If the gods can die, are the others dead? What does the Church pray to? Who bought the *other* memories of the Thornwake wholesale — the sealed consignment marked for "E." in Emberwick?

#### Rewards
| Drop | Rate |
|---|---|
| *Your death* (class memory fragment; narrative unlock) | G if not claimed mid-fight |
| *The Tallymistress's Seal* (ring, unique) | R |
| *Fair Weight* (off-hand scales / focus, unique) | F for eligible; else R |
| *Mine (Probable)* (lore book) | G first kill |
| *Unrefined memory-salt* (crafting/enchanting reagent) | G ×3–5 |
| Regional set piece, Tally-House Grey | C |
| Cosmetic: *Upward Rain* aura | Tier III+ F |

- **The Tallymistress's Seal** — *"Pressed into wet wax ten thousand times, and into something softer than wax more often than that. She said a contract was only two people agreeing to remember the same thing. She remembered all of them, for everyone, until there was no room left to remember who was doing the remembering."* Effect direction: a portion of healing received is "countersigned" to the nearest ally.
- **Fair Weight** — *"League scales, brass, perfectly true. They were certified each spring by weighing a child's milk tooth against a measured grief. No one living recalls whose tooth."*

#### Threads
- **Quests:** `mq.a1.06`; `fq.tallyhouses.*` (succession: Piero Lank vs. the old Houses; whether the Thornwake-memory trade continues); `sq.saltwrit_mere.*` "The Blue Door"; the "E." consignment seeds the Age I finale (Orrin has been buying).
- **Alternative outcome — Mercy (`flag.brimming_spared`):** via the Tier V mechanic *or*, at any tier, by completing "The Blue Door" beforehand and presenting her brother's memory-vial at 15% health. She survives, diminished, abdicates; the League passes to Lank; in Age IV she is the only NPC in Port Vey who can still tell which memories are altered. Killing her instead gives the League to the old Houses (harsher prices, memory-debt bondage in Age II).
- **Class interactions:** each class's death vignette (see §8 and CHARACTER_BIBLE). *Necromancer* additionally recognises her condition as the Linnet problem in reverse and gains a unique dialogue option in `pq.necromancer.*`. *Ravager* — his vignette shows the prison-cart manifest: his name is on it under a royal seal, not a criminal one.

#### Sources
1. The queue, the vials, the notice (environment).
2. *Mine (Probable)* (item; readable before and, with more pages, after).
3. Factor Piero Lank in Emberwick (NPC; loyal, worried, evasive).
4. Dockside ballad "Mother Everyone" (ambient NPC song; affectionate, omits everything important).
5. Tidal Rite catechism plaque: *SHE GAVE HERSELF THAT NONE SHOULD THIRST* (inscription; true, misunderstood).
6. Memory-salt vendor samples — strangers' Thornwake memories (playable micro-vignettes; some of the voices recur in phase 3).
7. Combat dialogue.
8. Post-kill: the lowest cistern and the water that reflects nothing (hidden area; first Quietist graffiti).

---

### 3.4 Othmar Kesh — the One Name            id: `boss.one_name`

**Region:** Glass Barrens of Kesh-Amaruth — the Hall of Uncarved Stelae · **Age II** · Main-quest boss · Party 1–4
*(Post-launch; design intent. "The king who sacrificed his kingdom to preserve his name.")*

#### Identity
- **Full name:** Othmar Kesh, called Othmar-Othmar in his own tongue's doubled form for kings.
- **Titles:** Sacred King of Kesh-Amaruth; Lord of the Two Banks; *the One Name*; *the Remembered King*.
- **Original identity:** The last and greatest ruler of a southern river-kingdom — poet, lawgiver, builder of the stela-roads — who learned in middle age that the Grain wears away, and could not bear it.
- **Physical description:** He is the most *present* thing the player has ever seen: colours over-saturated, edges too sharp, a man in lapis and gold with every pore rendered, in a landscape that is all glass and blur. He casts several shadows, each a slightly different age. He is seven feet tall because that is how he is remembered. Around him at all times: a drift of faceless, featureless, human-shaped blanks — his people — which the eye slides off.

#### History
- **Background:** Kesh-Amaruth honoured its dead by carving every name on roadside stelae. Othmar's court scholars discovered — from the Vhalic Letters, and from a helpful **vizier-of-records** who seemed to know a great deal — that carving meant nothing: the true record was the Grain, and the Grain was *read away* over ages. Everyone would be forgotten in the end. The vizier proposed a remedy. A record's durability, he said, was a matter of *weight*: give the Grain one name bearing the whole Quick of a kingdom, and that name would outlast the Tree's own bark. In 611 YC Othmar performed **the Single Inscription**. In one night every person in Kesh-Amaruth was given to the roots — their Quick, their records, their names — all bound into his. The river-plain fused to glass. Everyone in Ismere knows the name Othmar Kesh. No one can name, picture or mourn a single other soul of his kingdom — not his queen, not his children. Neither can he.
- **Family & relationships:** A queen and at least four children — he knows this arithmetically, from the number of chairs at his table. **[OPEN adjacent]** The vizier-of-records is the Witness (CANON_CORE §9); Othmar remembers him with perfect clarity and unbroken gratitude.
- **Affiliations:** None living. His court is the Blanks. Chancellor **Ludovic Marr** seeks to study and repeat his ritual.

#### Mind
- **Motivation:** To remain. And — beneath that, unadmitted — to find one face.
- **Personal tragedy:** He succeeded. He is the best-preserved memory in the world and it is a memory of a man alone.
- **Why an enemy:** His name is an *anchor of colossal weight* in the Grain; it draws Quick to itself. The Barrens grow. And he will not permit Marr's — or anyone's — interference with the Inscription, nor permit the Unrooted (things with *no* record; an obscenity to him) to stand in his hall.
- **Why justified:** "They would have been forgotten regardless. Ten generations, twenty — dust. I gave their going a *use*. Every one of them is in my name. When you say it, you say them. Say it."

#### The Tree
- **World Tree:** The Single Inscription is the Root-Tithe taken to its limit: an entire people paid at once. The Tree accepted gladly. He is proof of laws 4–6: records wear; names anchor; weight can be bought.
- **Corruption:** The Glass Barrens are a Briar-glut so complete it vitrified — and, at their edges, Hush: the forgotten people are a wound of *absence* around a point of total presence. He is where the two forces meet most violently.

#### Voice
*Formal, lyrical, parallel constructions; refers to himself by name. Never says "I forgot" — says "it is not recorded."*
- **Pre-fight:** "Othmar Kesh receives you. You have no names. He looked for them — in the bark, in the deep grain — nothing. What are you, that even *It* did not think you worth keeping?"
- **Phase 2:** "Then Othmar Kesh will lend you a name. His. Carry it. It is heavy; there is a kingdom in it."
- **Phase 3:** "There was a girl. There was a girl who — it is not recorded. *It is not recorded.* WHO SAT IN THE SMALL CHAIR?"
- **Retry line:** "You return and nothing remembers that you fell. Othmar Kesh would have given two kingdoms for that. No. That is a lie. He would not."
- **Death:** "Say it. Once more. … No — not mine. Any of theirs. One. You must know *one*."

#### Place
- **Arena — the Hall of Uncarved Stelae:** A hypostyle hall under open sky, ~28 tiles, floored in river-glass. **Hundreds of blank stelae** — the kingdom's name-stones, wiped smooth. One stela at the head, colossal, carved edge to edge with a single name repeated. A long banqueting table runs the centre, set for a household: a great chair, a consort's chair, four smaller ones, one very small.
- **Environmental storytelling:** In the Barrens, fused into the glass: tools, toys, loom-weights — never bodies. Murals with every figure but the king chiselled *not out* but *smooth*, by no chisel. Stela-roads whose stones are blank on the side facing the capital and bear the king's name on the other. In the vizier's chamber: a writing desk, no dust, and marginal notes in a hand the player has seen before (reveal-ladder step 2/3).
- **Music direction:** "The Single Inscription" — a solo voice singing one name as a melisma over long bronze tones; every other instrument in the piece is a *gap*: phrases written for a full court ensemble with all parts but one removed, so the rests are audible. Phase 3 introduces, pianissimo, a child's counting-rhyme on a reed pipe; it never completes.

#### Combat (design intent)
**Stats (solo, Tier I):** Health **5,000** · Poise 16 · Mobile, deliberate.

- **Phase 1 — The Remembered King.** Heavy, beautiful, *over-telegraphed* weapon forms (khopesh-like glaive and a sceptre): everything he does is perfectly legible because it is perfectly recorded. The threat is the **Blanks**: they do not attack. They stand. Anything a Blank touches for 3 s loses a **Name-letter** (see below).
- **Core mechanic — Names.** Each player's nameplate is a resource. *Unwrite* attacks and Blank contact strip letters. At zero letters a player is **Unnamed**: allies cannot see, heal or revive them, their own UI loses the health bar, and enemy targeting ignores them (useful, dangerous). Letters are restored by standing at a stela and *carving* (2 s per letter) — on a blank stela.
- **Phase 2 — The Lent Name.** He brands a player with *his* name: that player becomes immensely strong (+40% damage) and **heavy** (−30% speed), and every Blank in the hall walks toward them, reaching. If the Blanks touch the bearer they try to *climb into* the name: the bearer takes escalating damage and the king heals. The name must be passed (to another player; solo: to a stela) before 5 Blanks reach it.
- **Phase 3 — The Small Chair.** At 30% the Blanks stop obeying. They gather at the table and sit. He abandons technique: wild, grief-driven attacks with short windups (within T2) and long, staggering recoveries. Each Blank the party has *carved a name for* during the fight (any name; the game records what players choose — default suggestions drawn from the Tithe-Ledger and other real NPC names) acquires a faint face and **turns on him**. The more the party gave names away, the shorter this phase.
- **Tier V truth mechanic:** *It Is Not Recorded* — the smallest chair's Blank must be named with a **specific** name discoverable only through four optional lore sources in the Barrens. Supplying it ends the fight (he stops; see alternative outcome).

#### After
- **Death sequence:** His saturation drains to match the world. He is an ordinary-sized old man in a faded robe. The great stela cracks top to bottom and the repeated name runs out of it like sand. The Blanks do not vanish — canon law 1: what the roots took is taken — but for one moment they all turn their heads the same way, toward the river that is not there.
- **Lore revelations:** (1) Records in the Grain *wear away* — the dead are not kept forever. (2) Names have weight and can be bought with lives. (3) A vizier taught him. The handwriting. (4) Kesh's fall was not a punishment or a plague: it was a choice, and the Tree accepted it.
- **Questions left open:** Wear away *into what*? Who was the vizier, that his desk has no dust? Was the remedy ever meant to work — or was it simply a very large meal?

#### Rewards
*The One Name's Sceptre* (unique, F/R) — *"Lapis and gold, and at its head a cartouche worn smooth by a thumb. He would rub the place where the second name should have been."* · *Cartouche of the Small Chair* (amulet, unique, R; alt-outcome guaranteed) — *"A child's name-charm, blank. It is the heaviest thing you own."* · *River-glass* (reagent, G) · Kesh Court set (C) · Lore: *Stela-rubbings* ×9 (G, one per kill).

#### Threads
- **Quests:** `mq.a2.*` Kesh arc; `fq.aldervane.*` (Marr's expedition); `fq.marginalia.*` *The Same Hand* (vizier's desk is a required sample).
- **Alternative outcome — The Named Child:** if the smallest Blank is given its true name, Othmar stops fighting, sits at the table, and asks to be left. The party may leave him (he remains; the Barrens stop growing; `flag.one_name_seated`) or strike him seated (same loot, different Ledger entry, and Orrin's entry is noticeably *displeased* by the mercy — the first time the Ledger editorialises).
- **Class interactions:** *Necromancer* — can attempt to read a Blank: gets nothing, and the nothing costs him a memory (unique line; he recognises what he did to himself with Linnet). *Warden* — "a king who paid everything to a root"; she names a Blank *Tobren* unprompted if the prince is dead. *Ravager* — Othmar smells Aldervane blood: "A name that does not know it is one." *Druid* — the glass sings to her: Briar so thick it burned.

#### Sources
Stela-roads (environment) · murals (environment) · *Stela-rubbings* (items) · Vessarine monograph *On the Kesh Silence* (book; three theories, all wrong) · the vizier's marginalia (inscription; Wick) · Marr's expedition journals (quest) · a Saltwrit memory-salt forgery "A Kesh Wedding" that buyers report as *blank and heavy* (item) · combat dialogue · post-kill: the table settings (examine each chair).

---

### 3.5 High Thane Vorga Redmaw            id: `boss.redmaw`

**Region:** Karrowmark — the Supper-Stone, Harrowstead · **Age II** · Main-quest boss · Party 1–4
*(Post-launch; design intent.)*

#### Identity
- **Full name:** Vorga, daughter of no clan she will name; called Redmaw.
- **Titles:** High Thane of the Red Moot; Keeper of the Supper-Stone; *the Table Laid*; to her enemies, *the Second Supper*.
- **Original identity:** A clanless shield-woman who won the High Thaneship in the chaos after the Thaneswar by being the only candidate every surviving clan hated equally. Shrewd, funny, patient, and absolutely convinced.
- **Physical description:** Forty-four. Huge-shouldered, grey-braided, missing two fingers. Her lower face is stained a permanent arterial red from ritual. The Red Inheritance is visibly *working* in her: a second set of ribs pressing out beneath the first, antler-buds of raw bone at her temples, veins that glow like banked coals when she is fed. In phase 3 she is half again her size and something inside her moves independently of her breathing.

#### History
- **Background:** Karrowmark tells its children that Karrow the Red Bough asked to be eaten, that his strength might live in his people. **[OPEN — whether he ordered it is CANON_CORE §12; Vorga believes it absolutely; the fight does not settle it.]** The Inheritance thins with each generation. The Thaneswar and the Salted Moot killed a third of the oldest bloodlines. Vorga's answer: stop letting the god dilute. Gather the Inheritance back into fewer bodies. The strong eat the fallen at the Supper-Stone; she eats most. She is deliberately making herself the vessel in which Karrow reassembles.
- **Family & relationships:** No acknowledged kin. Shield-brother **Skarn Bitterhand** (`elite.skarn_bitterhand`). She gave guest-right to **Bodrek Gant** of the Last Axe and listens to him with interest. She knew **Clan Vosk** and calls Dregan "the leftover".
- **Affiliations:** `faction.redmoot` (head).

#### Mind
- **Motivation:** The south has dead gods and failing miracles. The north will have a *living* one, wearing a thane's skin, answerable to the Moot.
- **Personal tragedy:** She believes she can remain herself with a god growing inside her. The Hunger has opinions of its own, and lately she loses arguments with it. She has begun to forget the names of the people she has eaten — and the forgetting comforts her, which frightens her.
- **Why an enemy:** The Second Supper is consuming Karrowmark clan by clan, and the thing she is growing is not a king but an appetite.
- **Why justified:** "Every other people in Ismere murdered their god and lied. We ate ours at his own table and said so. I am the only honest priest on this continent."

#### The Tree
- **World Tree:** Karrow was a Firstfruit — a seed that refused. The Inheritance is seed-flesh trying to germinate in mortal soil. If it succeeds, there will be a whole fruit again; and whole fruit is for sowing or for compost.
- **Corruption:** The Briar is curiously *gentle* in Karrowmark — it does not harvest the Red Moot, it **waits**. It is letting her ripen.

#### Voice
*Dry, hospitable, proverb-heavy; feast-law courtesy even mid-fight. The Hunger's voice, when it intrudes, is a low doubling a fifth below hers.*
- **Pre-fight:** "Sit, eat, speak — that's the law, and I keep it. You've sat. You'll not eat. So speak, and then we'll see what you are when the table's cleared."
- **To the Ravager:** "The leftover of Clan Vosk. You've a deal of the Red in you for a boy with a southern jaw. Has no one told you? — Ha. No one's told you."
- **Phase 2:** "Mind your manners. *He's* at table now."
- **Phase 3:** (doubled) "I am the vessel — *WE ARE THE MEAL* — no. No, I said *vessel* — "
- **Death:** "Did he ask? I always meant to — when there was enough of him to answer — I meant to ask him if he *asked*."

#### Place
- **Arena — the Supper-Stone:** The roofless great hall of Harrowstead: a vast flat altar-table of red granite at centre (climbable; high ground), long benches (destructible), eight **clan-hearths** around the rim. Lit hearths empower the Hunger; quenched hearths weaken it. Snow falls and does not settle near her.
- **Environmental storytelling:** Clan banners hung in order of *consumption*; Vosk's is there, salt-stained. The benches are carved with generations of feast-marks — and fresh, deep scores made by fingernails. A boasting-pillar listing the eaten; the recent names tail off into tally marks.
- **Music direction:** "Second Supper" — a drinking-song in 7/8 on bone flutes, hand drums and massed male and female voices; convivial, catchy, with a bass line that is someone else's pulse. Phase 3: the song continues but the singers start missing words.

#### Combat (design intent)
**Stats (solo, Tier I):** Health **5,200** · Poise 18 · Fast, aggressive.

- **Core mechanic — Appetite.** A shared meter. It rises when *anyone* in the arena deals damage (party included — Ravagers most), and when adds die near a lit hearth. At thresholds she **Feeds**: heals, grows, gains a move. It falls when hearths are quenched (carry snow-melt from the rim; 3 s) and when players *withhold* — a visible 4 s "Guest-Peace" window each cycle in which not attacking drops Appetite sharply and attacking spikes it.
- **Phase 1 — The Host.** Axe-and-fist brawling with honest telegraphs; she announces attacks by feast-law name ("First cut!"). Thane-adds duel players one-on-one and yield at 20% (killing a yielded thane spikes Appetite).
- **Phase 2 — He Is At Table.** Second ribs open into grasping limbs: grabs, a bite that steals a buff, a roar that forces *Frenzy* on players (uncontrolled auto-attacks for 2 s — feeding Appetite).
- **Phase 3 — The Meal.** Karrow's shape pushes out; she fights it and the party at once. Periodically she **seizes her own arm** (3 s) — a punish window she is *giving* the party. If Appetite is kept low, she stays in control and the fight ends by her hand (alternative outcome); if high, the Hunger takes over (harder final 15%, "Karrow's Hunger" hidden health bar).
- **Tier V truth mechanic:** *Guest-Right* — the party enters under feast-law: the first player to draw blood is marked *Guest-Breaker* and the Hunger targets only them, doubly.

#### After
- **Death sequence:** She folds over the Supper-Stone. The thing inside goes still — then, visibly, *divides*, and seeps down into the granite's cracks and away through the floor, toward every clan-hearth in the north. Nothing was ended; it was redistributed.
- **Lore revelations:** (1) The Inheritance is a god trying to regrow. (2) The Briar spares Karrowmark *on purpose*. (3) (Ravager) his blood is half southern — Aldervane — and the Hunger likes it.
- **Questions left open:** Did Karrow ask? Why would the Tree *want* a god back? Ripen — for what?

#### Rewards
*Redmaw's Guest-Cup* (trinket, unique) — *"She drank to you before she fought you, every time. It was not mockery. It was the only law she never bent."* · *Second Ribs* (chest, unique) — *"Armour grown, not forged. It is still very slightly warm, and on feast-nights it tightens."* · *God-marrow* (reagent, G) · Red Moot set (C) · Cosmetic: banked-coal vein glow (Tier III+ F).

#### Threads
- **Quests:** `mq.a2.*` Karrowmark arc; `fq.redmoot.*`; `pq.ravager.*` (central); `fq.lastaxe.*` (Gant's bargain).
- **Alternative outcome — The Clean Hand:** low-Appetite kill: she cuts the growth out of herself on the Supper-Stone and dies as herself; the Inheritance in the north is *weakened* for Ages III–V (`flag.redmaw_clean`). High-Appetite kill: it scatters stronger.
- **Class interactions:** *Ravager* — the fight's Appetite is tuned against his kit; his personal quest can grant "Fast" (a stance that inverts it). *Warden* — recognises guest-law as oathcraft and can swear Guest-Peace to extend the window. *Druid* — hears the Briar *waiting*. *Necromancer* — the eaten are unreadable: they are not in the Grain; they are in *her*.

#### Sources
Feast-songs (NPC) · boasting-pillar (inscription) · banners (environment) · Skarn Bitterhand's dying account (elite) · Canopy tract *The Cannibal North* (book; slander with one true line) · Bodrek Gant's sermon (NPC) · a Red Supper relic knife (item) · combat dialogue · post-kill: the cracks in the Supper-Stone.

---

### 3.6 Aurenthal's Husk — the Crown-Fruit, with Hierophant Seraphine Vauclaire            id: `boss.crown_fruit_husk`

**Region:** Aurenhold — the Gilded Ossuary beneath the High See · **Age III** · Main-quest boss · Party 1–4
*(Post-launch; design intent. Seraphine's personal dossier is §4.3.)*

#### Identity
- **Full name:** Aurenthal, the Crown-Fruit, first-ripened of the Firstfruit.
- **Titles:** Lord of the Seven Boughs; Light of Kings; in the Reliquarists' private books, *the Seam*.
- **Original identity:** The god of sovereignty and law-as-light. Killed at the Crownfall (−1 BYC) by Edrec Aldervane.
- **Physical description:** A giant's body, forty paces long, laid on its side in a gilded crypt and **quarried**. Eleven centuries of careful extraction have left scaffolding in the ribcage, numbered cuts, drill-lines, a face half removed in neat blocks. What remains is honey-gold, translucent, faintly luminous. When animated, it rises *with the scaffolding still in it*, trailing ladders and hoists; where the face was, a mason's grid; light pours from the cut surfaces. It does not speak. Seraphine speaks for it, as the Church always has.

#### History
- **Background:** Aurenthal ruled the Age of Crowns from the hill that became Aurenhold. He was the last god killed; Edrec's blow at the Crownfall ended the Fellwar. The victors faced a world that would not hold together without gods, and a corpse that still shone. The Godless Covenant: say he *ascended*; say he *anointed* us; and use what is left. The Reliquarists have dispensed him as miracle ever since — healing, harvest-blessing, the light in every Canopy lamp. He is nearly gone.
- **Family & relationships:** Sibling Firstfruit. His killer's line he "anointed" only in the Church's telling.
- **Affiliations:** The object of `faction.canopy`'s worship; the *property* of its inner order.

#### Mind
- **Motivation (the Husk):** None. That is the point. It is animated by the last of its own Quick, at Seraphine's command, with relic-engines. Yet in phase 3 it does one thing no one commands.
- **Tragedy:** A god of law, used for eleven hundred years to authorise a lie.
- **Why an enemy:** Seraphine raises it as the Church's final argument: *behold, He lives.* She needs the faithful to see it walk.
- **Why justified:** see §4.3.

#### The Tree
- **World Tree:** A Firstfruit that refused to be sown — and was composted by design (CANON_CORE §4). The player is not told the design here; they learn only the deicide.
- **Corruption:** The Ossuary is the one place in Aurenhold the Briar has *not* touched. There is no need: this harvest was finished long ago.

#### Voice
The Husk is silent. **Seraphine's lines** in §4.3. One exception: at death, the Husk makes a sound — a single clear tone, the note every Canopy bell is tuned to.

#### Place
- **Arena — the Gilded Ossuary:** A crypt-cathedral ~30 tiles long. The floor is the quarry: benches, cut-blocks, crane-gantries. **Seven lamp-niches** (one per Bough) hold the great relic-lamps; lamps are the fight's economy. Seraphine stands on the **Dispensary gallery** above, behind light.
- **Environmental storytelling:** Extraction ledgers going back a thousand years — yield per decade, falling. Reliquarist tools shaped like a surgeon's and a miner's at once. A wall of small numbered drawers: *miracles, pre-measured*. A child's votive drawing of the god, pinned in the workers' mess, captioned in a mason's hand: *she thinks he looks sad*.
- **Music direction:** "He Is Risen (He Is Not)" — full Canopy liturgy: organ, choir, bells, glorious and sincere. As lamps go out, sections of the choir drop to a hum, then to breath. The final passage is the organ alone playing the hymn's bass line with nothing above it.

#### Combat (design intent)
**Stats (solo, Tier I):** Husk health **6,000**; Seraphine (untargetable until phase 3).

- **Core mechanic — Dispensation.** The seven lamps hold the last of the god. Seraphine spends lamps to empower the Husk (each spent lamp = a miracle-attack: a healing wave that heals *it*, a judgement-beam, a sanctuary-dome). Players can **take** a lamp (carry debuff: slow, radiant) and spend it themselves at a cut-face to *sever* a limb's animation. Every lamp, whoever spends it, is gone forever. The fight is a quarrel over the last of a corpse.
- **Phase 1 — The Procession.** The Husk moves like a carried icon: slow, enormous, crushing; scaffolding falls from it as hazards.
- **Phase 2 — The Dispensary.** Lamplit inquisitors enter; Seraphine dispenses faster; the congregation can be heard above, singing.
- **Phase 3 — The Seam.** Lamps are spent. Seraphine descends and fights beside it with oathcraft and a relic-crozier. At 10% the Husk, unbidden, **turns from the party and reaches for her** — not to strike: to *cover*. It shields her from the party's next hits for a few seconds and then is finished.
- **Tier V truth mechanic:** *No Lamps Left* — the party begins with all seven already spent; miracles of every kind (including party healing abilities flavoured as divine) are disabled in the room.

#### After
- **Death sequence:** The clear bell-note. The gold light in the cut faces goes out block by block, like windows in a city at night. Above, the congregation's hymn falters — every Canopy lamp in Aurenhold has just dimmed. Seraphine, alive or dead per §4.3, is under its hand.
- **Lore revelations:** (1) **Deicide.** The gods were killed by mortals; the Ascension is a lie. (2) Miracles are extraction, and the seam is exhausted. (3) The Godless Covenant, by name. (4) The Husk's last gesture: something of a god was *left*, and it chose mercy toward its jailer.
- **Questions left open:** Who taught Edrec how to kill a god? Who minuted the Covenant? If paradise — the Canopy Above — is where the Church says the dead go, and the Church lied about the gods… (Vessarine half of Age III answers: a larder.)

#### Rewards
*The Last Lamp* (off-hand, unique) — *"Its light is the colour of the hour before a decision. There is perhaps a year in it, if one were careful. No one was ever careful."* · *Mason's Grid* (helm, unique) — *"The face was taken in numbered blocks, most holy first. The eyes were dispensed in 904, in a plague year, and are said to have saved a city."* · *Crown-Fruit Ichor* (reagent, G) · Reliquarist set (C) · Lore: *Extraction Ledgers* ×7.

#### Threads
- **Quests:** `mq.a3.*`; `fq.canopy.*`; Father Emeric Holloway's arc reaches its crisis here — he is in the room (as witness, ally, or — if neglected — on the gallery beside Seraphine).
- **Alternative outcome:** Seraphine's fate (§4.3). Additionally, any **lamps the party did not spend** can be carried out: given to Emeric (hospices), to the Wakeful (war), to the Marginalia (study), or extinguished.
- **Class interactions:** *Warden* — Edrec's sword-cut is still visible in the god's throat; her order's founding lie, in the flesh. *Ravager* — the Hunger wants to *eat*; unique refusal/acceptance prompt with persistent consequence. *Necromancer* — may read the god: one image only — a scribe at the foot of the throne, writing. *Druid* — the cut faces show growth rings.

#### Sources
Extraction ledgers (items) · the drawers (environment) · Emeric's crisis dialogues (NPC) · the three Fellwar accounts (books: Canopy, Karrowmark, Marginalia) · the cut in the throat (environment; Warden) · Benedek Soule's confession (boss `boss.marrow_miner`) · the child's drawing · combat dialogue · post-kill: the Covenant minute-book's empty lectern.

---

## 4. Major story antagonists

### 4.1 Vigil-Marshal Edmund Crayle            id: `boss.crayle`

**Region:** Briarmarch / Emberwick — the Tithing Field · **Age I, chapter 7 (launch finale)** · Story antagonist · Party 1–4
*(Recurring presence through chapters 3–6; fought once, at the end.)*

#### Identity
- **Full name:** Edmund Harlan Crayle.
- **Titles:** Vigil-Marshal of the Oaken Vigil; Keeper of the Third Clause; after the Thornwake, *Marshal of the Thorn Vigil*, *the Mother's Reeve*.
- **Original identity:** The best soldier Veldrenn produced in a century and the most trusted man in the kingdom; a farmer's son who rose on merit, trained two generations of Vigil knights, and carried the kingdom's worst secret for twenty-six years without it once showing in his face.
- **Physical description:** Sixty. Spare, upright, close-cropped white hair, a face like a well-kept tool. He wears the old Vigil plate — oak-leaf device, green enamel — but the Briar has *tailored* it: thorn-growth traces the armour's seams as neatly as piping, a single flowering briar lies across his shoulders like a marshal's sash, and his left hand, ungauntleted, is wood to the wrist. Unlike every other Briar-taken thing in the Briarmarch he is **tidy**. He carries the longsword *Silence* and the tower-shield *Obedience*. In phase 3 the tidiness fails.

#### History
- **Background:** Entered the Vigil at fourteen. Shown the Under-Vault at thirty-four on his elevation to the Inner Ring; vomited; went back down the next year and every year after. He rationalised it as a soldier does: a few so that the many live; and someone must be the one who does it *well* — kindly, quickly, without relish. He personally escorted "pilgrims". He chose and trained the knights who would do it after him. The best of them was **Maelis Corvane**, whom he took from a hedge-knight's household at twelve and raised in the Vigil as the daughter he did not have. He never told her the truth. He intended to on her elevation to the Inner Ring, which was to have been the spring after the Thornwake.
- **The Thornwake:** He stood at the last door of the Under-Vault. Maelis came down the stair carrying the prince, singing. At the door she stopped, looked at his face, understood, and turned. He gave the order. Four of her brothers cut her down. He carried the boy the rest of the way himself. The city fell regardless. When the Briar reached him he did not run; he *reported*. And it accepted him — kept him whole, because it had a use for a man who knew how to tithe.
- **Family & relationships:** No wife or children. **Maelis** (ward, pupil, victim). **King Aldric** (liege; friend, insofar as either man had one). **Tobren** — he has kept the Thornling Prince alive for a year with a care that is indistinguishable from love. **Ser Aldous Penn** and **Ser Wymond** were his officers. He has met **Orrin Tallow** — twice, long ago, as "a clerk who came to copy the tithe rolls". He thinks nothing of it.
- **Affiliations:** `faction.vigil` (head). Tactical accord with `faction.briarsworn`, whom he privately despises as enthusiasts.

#### Mind
- **Motivation:** To make the Tithe *sufficient*. He believes the kingdom fell because the payment was too small and too late — eleven centuries of minimal instalments — and that one **Great Tithe**, properly administered, with royal Blood as conduit, on the anniversary, will satisfy the Mother and end the Briar's advance. Emberwick's refugees are the nearest sufficient number. He takes no pleasure in it. He has drawn up the lists himself so that families go together.
- **Personal tragedy:** He killed his daughter for an oath, and the oath did not hold. Every justification he has rests on that death having been *necessary*; if it was not, he is only a man who murdered the child he raised. The Warden's return — walking, unrecorded, *not kept* — is intolerable evidence.
- **Why an enemy:** He is going to kill everyone in the hub town, using a nine-year-old as the knife.
- **Why justified:** "I have done this arithmetic every year of my adult life. You want there to be a third answer. There is the few, and there is the many, and there is the lie that you need not choose. I would have given a great deal to be able to believe the lie."

#### The Tree
- **World Tree:** He serves "the Mother" with a clear head. He is the nearest thing the Briar has to a willing, intelligent officer. He does not know what the Kernel is. He believes he serves a mother and is in fact a waiter.
- **Corruption:** Briar-taken *by consent*, which the Briar rewards with coherence. Law 7: he is kept; everything he does is going into the Grain in excellent detail, and that is precisely why the Tree values him.

#### Voice
*Quiet, exact, never raises his voice until phase 3. Speaks to subordinates and enemies in the same tone. Addresses the Warden as "Shield-Captain" until he cannot.*
- **First meeting (ch. 3, across a broken bridge):** "You're the ones Marsh buried. I paid for those plots, you know. I thought — decency. I see it has been repaid in the usual coin."
- **After the Rooted King (ch. 4):** "He paid everything he had. You have just made it worth nothing."
- **Pre-fight:** "The lists are fair. I want that understood. Families together. The old first, by their own choice where they could make one. I have done this *well*."
- **To the Warden:** "Shield-Captain. … Maelis. You were not supposed to get up."
- **To the Ravager:** "The king's northern boy. Marr was to have seen to you at the Moot. I told His Majesty it was beneath the Crown. I was overruled. You may have that for nothing."
- **To the Druid:** "You're the one who called down. We felt it in the Vault — the root *turned*, like a hound that hears its name. Whatever you said, girl, the Mother took it for a yes."
- **To the Necromancer:** "A man who robs the Mother's larder calls me murderer. I only ever *stocked* it."
- **Phase 2:** "Blood, then. Tobren — lad — stand where I showed you. It will be quick. I have always made it quick."
- **Phase 3:** "It was NECESSARY. She turned at the door and it was *necessary* — "
- **Retry line:** "Again. Of course again. Do you know what it is to do a thing once, perfectly, and have it not *stay done*?"
- **Barks:** "Hold the line." / "Obedience." / "Silence." / "Eyes front, boy, don't watch this."
- **Death (default):** "I counted the steps. Sixty-one from the throne room. She sang the whole way down and I let her, because I thought… it would be easier on the boy." (to the Warden, if present) "You didn't run, Maelis. You carried him to my hand. You only stopped at the door. *I* know. I was there. I'm the only one who was."

#### Place
- **Arena — the Tithing Field:** The old harvest-common between Emberwick and the Tithe Road, ~30 tiles across, where Veldrenn villages once brought grain-tithe on this same autumn night. A ring of **nine tithe-posts** (old oak, iron rings). At centre, the **Stump of Saint Edrec** — a vast oak stump, Veldrenn's oldest shrine — through which a root has broken. **Tobren** stands on the Stump, thorn-crowned, eyes closed. Around the rim, penned: the people of Emberwick, by name — every hub NPC the player has spoken to is visibly present.
- **Environmental storytelling:** Crayle's lists, nailed to each post, in a fair clerk's hand: households, ages, "to go together". A field kitchen — he has had the condemned fed. A camp-desk with an unfinished letter to Iselde that begins four times. The Vigil's colours, furled, laid on a trestle as for a funeral. And at the edge of the field, noticed only if sought: **Orrin Tallow**, on a folding stool, writing.
- **Music direction:** "The Third Clause" — a Vigil marching-hymn for male voices and snare, strict tempo, proud; the Warden's theme is its descant. Phase 2 adds Tobren's treble on the barley song against it, in the wrong key (the Rooted King's device, returned). Phase 3 the snare loses the beat; the hymn is carried by one cracked voice; at the end the barley song alone.

#### Combat
**Stats (solo, Tier I):** Health **4,600** (≈6.5 min) · Poise 16 hits (shield raised: frontal poise damage ×0.25) · Mobile, disciplined; the most "duellist" fight of Age I.

**Design statement:** He fights like the Warden class, perfected — the player has seen every one of these moves in her kit. The fight's question is whether you can beat the man who *wrote* the manual.

**Phase 1 — Obedience (100–65%). Shield and sword; Vigil knights in formation.**

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Marshal's Cut** | 3-hit string: 90° arc / 90° arc / thrust line 5 | 0.6 / 0.5 / 0.8 s | 14 / 14 / 24 | 0.9 s | Called aloud "One — two — *three*"; amber |
| **Shield-Line** | Advances behind shield 8 tiles, 3 wide; frontal immune | 1.0 s | 20 + push | 1.2 s (shield planted — back exposed) | Shield drops to guard; ground lane |
| **Obedience** | Oath-pulse r6: players inside are *Commanded* — next ability input is delayed 1.0 s — for 5 s | 1.4 s | 0 | 0.8 s | Shield struck with pommel; expanding ring, solid edge |
| **Dress Ranks** | Summons 4 Thorn Vigil knights in a line; they advance in step | 2.0 s | per knight | — | Horn call; spawn lane lights |
| **Riposte** (reactive) | If struck from the front while shield is raised 3× in 2 s: instant counter-thrust | 0.4 s (T2 floor) | 22 | 0.6 s | Shield flashes white on the 2nd blocked hit — the warning |

*Rule of the phase:* attack from flank/rear or bait Shield-Line. Knights hold formation: break the line by staggering the centre knight.

**Phase 2 — The Great Tithe (65–30%).** He plants *Obedience* in the earth at the Stump and begins the rite. Tobren opens his eyes. The **nine tithe-posts** activate one at a time (every 25 s): a penned group of Emberwick NPCs is drawn toward that post by root-tethers. A post "pays" if its tether completes (20 s): those NPCs are **taken** (persistent — see consequences), Crayle heals 5%, and the root grows.

- **Breaking tethers:** destroy the post's iron ring (150 health) *or* stand in the tether (player takes 8/s; an Unrooted cannot be tithed, so the tether fails after 6 s of being "fed" one — the game's second mechanical statement of law 8).
- Crayle, shieldless, fights two-handed with *Silence*:

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Silence** | Cone 7 tiles: *Silenced* 4 s (no abilities, basic attack/dodge only) | 1.1 s | 12 | 1.0 s | Blade reversed, held to lips; dotted-edge cone |
| **Keep the Blood** | Dashes to interpose between Tobren and the nearest player; parry stance 2 s — attacks into it are reflected | 0.5 s | reflect | 1.5 s after stance | He turns his back on other threats to do it — a deliberate, exploitable tell |
| **Decimate** | Marks every *n*th tile row across the field; sword-wave down each | 1.3 s | 28 | 1.2 s | Rows light in sequence; count aloud |
| **Thornling's Cry** (Tobren) | Involuntary: briar ring erupts r5 around the Stump | 1.5 s | 24 | — | The boy covers his ears first |

**Phase 3 — Necessary (30–0%).** The rite is broken or failing. The Briar's tailoring comes apart: thorns burst the armour seams, the wooden hand becomes a wooden arm. He is faster, wilder, and for the first time **makes mistakes** — his strings now have a visible *flinch* (0.3 s hesitation) whenever his facing crosses the Stump, the boy, or the Warden.

| Attack | Shape | Windup | Damage | Recovery | Telegraph |
|---|---|---|---|---|---|
| **Sixty-One Steps** | Rapid advancing thrusts, up to 6, each tracking | 0.5 s each (T5 spacing 0.5 s) | 12 each | 1.6 s | He counts under his breath; each step lights a tile |
| **The Order** | Four crimson ghost-knights re-enact a killing: converge on the marked player from four sides | 1.6 s | 40 if all four connect (10 each) | — | Marked player hears a door close; dodge *through* one ghost |
| **Oathbreak** | Arena-wide pulse; players who are *moving* take 30, players standing still take 0 | 1.8 s | 30 | 2.0 s (kneeling — full punish) | He drives *Silence* into the ground; the music stops for one bar |
| **Briar Sash** | The flowering briar lashes 270° | 0.8 s | 20 + bleed 4/s 5 s | 0.8 s | Petals scatter first |

**Unique abilities:** *The Man Who Wrote the Manual* — he reacts to Warden abilities specifically: he will not walk into her shield-bash and parries her signature oath-strike once per phase with a line ("I taught you that."). *Decency* — he never attacks a downed player and never attacks penned NPCs directly; if a player is downed he steps back and waits 2 s. (This is characterisation as mechanic; it is also a breather.)

**Co-op notes:** Phase 2 activates two posts at a time with 3–4 players. Solo: posts activate every 35 s and **Captain Jessamy Roake** fights at the pens, breaking one ring per two activations.

- **Tier II (Thorned):** Thorn Vigil knights from phase 1 return in phase 3 in pairs.
- **Tier III (Rooted):** *Chain of Command* — *Commanded* and *Silenced* spread to players within 3 tiles of an afflicted player.
- **Tier V (Unrooted) truth mechanic:** *Keep the Silence* — the fight is fought under the Third Clause: **no pings, no ability-name callouts in the UI, boss cast bar hidden**; and *The Order* in phase 3 targets whoever dealt the killing blow to the Rooted King in this party's history (tracked), or the Warden if present.

#### After
- **Death sequence:** He goes to one knee, then sits back on his heels, parade-neat even now, hands on his thighs. He speaks his death line. The briar sash flowers once, all at once, and sheds. *Silence* stays upright in the earth. Tobren, on the Stump, is still tethered to the root; the **decision** (below) is made here, in play, with the townsfolk watching.
- **Coda (always):** In the trampled grass where Orrin's stool stood, a single Ledger page, blotted, dry: an exact account of the battle just fought — including the party's choice — **dated the day before**.
- **Lore revelations:** (1) The Vigil existed to administer the Tithe. (2) The Briar *chooses* and rewards servants; it has intent. (3) Rootspeech was heard below (Druid). (4) The Moot was Marr's work and aimed at the Ravager (seed for Age II). (5) The Warden's true death. (6) The Ledger is written ahead.
- **Questions left open:** Who was the clerk who "came to copy the tithe rolls"? If the Great Tithe would not have satisfied the Mother — what would? Who wrote the page?

#### Rewards
| Drop | Rate |
|---|---|
| *Silence* (longsword, unique) | F for eligible; else R |
| *Obedience* (tower shield, unique) | R |
| *Marshal's Sash* (belt, unique; flowers on kill-streak) | R |
| *The Fair Lists* (lore item set, 1 of 9 — one per post) | G |
| *Thornling's Circlet* (quest item; outcome-dependent) | G |
| Vigil-Marshal set piece | C |
| Title: *Tithe-Breaker* (all nine posts saved) | achievement |
| Cosmetic: *Parade-Neat* idle animation | Tier III+ F |

- **Silence** — *"The third clause of the Vigil's oath was the shortest and was sworn last, with the blade held to the lips. Crayle kept it so long and so well that when he at last had something to say, there was no one left who would have understood it but the woman he was saying it to."* Effect direction: critical hits briefly silence; the wielder's own next ability after a silence is empowered.
- **Obedience** — *"Carried by eleven Vigil-Marshals. The inside of the shield, where only the bearer looks, is scratched with a tally. It is not a tally of battles."*
- **Marshal's Sash** — *"The Briar gives most men thorns. To him it gave flowers. One should be careful about what it means to be something's favourite."*

#### Threads
- **Quests:** `mq.a1.07` (*The Wake*). Consequences of `mq.a1.03`–`06` feed the fight: each chapter's optional "Emberwick defence" objective pre-breaks one post.
- **Persistent consequences:** each post that pays removes its NPCs from the hub **permanently** (vendors are redundantly staffed so no function is ever lost; the *people* are). `flag.posts_saved` (0–9) is read by Ages II–V.
- **The Tobren decision** (`flag.tobren_fate`), after the kill:
  1. **Cut him free** — he lives, thorn-scarred, mute; goes to Iselde (Court-in-Exile gains a living heir; Marr gains a conduit). 
  2. **Let the root keep him** — the Briar's advance on Emberwick halts for a year, as Crayle promised it would; the boy is *kept*. The Warden cannot choose this without a confirmation prompt that quotes her oath.
  3. **Sever him** (hidden; requires `pq.necromancer.*` or Quietist knowledge found in the Unspoken Glade) — make the boy Unrooted. He will not die and will not be recorded. No one yet knows what that does to a child.
  4. If `boss.thornling_prince` was fought and killed earlier (§6.4), this decision is replaced by what to do with the Circlet.
- **Alternative outcome — Yield (`flag.crayle_yielded`):** if **all nine posts are saved** and the Warden is in the party *or* the party carries Maelis's split shield from the Under-Vault, at 5% he can be offered the shield. He takes it, reads the inside, and yields. He is not forgiven. He is taken by the Wakeful; in Age II he is a prisoner who can be questioned (the best living source on the Tithe's history) and whose trial is a faction questline. Killing him forfeits that source.
- **Class interactions:** per Voice. *Warden*: this is "the boss whose death reveals something terrible about the player character" for her — the confirmation that she carried Tobren down. Her Oathbreak tree unlocks its capstone here regardless of outcome.

#### Sources
1. Vigil training-yard inscriptions in Caer Aldren (his maxims, cut in stone; humane, and chilling in retrospect).
2. Ser Aldous Penn's dying words (`boss.gate_thorn`).
3. Maelis's own memories (Warden personal quest; unreliable).
4. The Fair Lists (items).
5. The unfinished letter to Iselde (environment; four drafts).
6. Sister Penitent Ruth (NPC; saw him feed the condemned and cannot reconcile it).
7. Tithe-Ledger Leaf marginalia: "E.C. attending" beside twenty-six years of entries.
8. Memory-salt *A Door Closing* (Port Vey; the Warden's death from *his* side — post-kill only).
9. Combat dialogue.

---

### 4.2 Chancellor Ludovic Marr — the Quiet Hand            id: `boss.marr`

**Region:** Court-in-Exile; fought in the Glass Barrens at the Second Inscription · **Age II** · Story antagonist · Party 1–4
*(Post-launch; design intent.)*

#### Identity
- **Full name:** Ludovic Anselm Marr.
- **Titles:** Lord Chancellor of Veldrenn; Keeper of the Privy Seal; *the Quiet Hand*.
- **Original identity:** A notary's son, the first commoner to hold the chancellorship; the administrative genius who kept a mediocre kingdom solvent for twenty years. He was never told about the Root-Tithe. He *deduced* it, from the accounts, and said nothing, and budgeted for it.
- **Physical description:** Fifty-eight. Small, soft-voiced, ink on his cuffs, a face one forgets while looking at it. Dresses below his station. Carries no weapon. In the fight he is defended by what he has bought: a **Kesh name-engine** — a litter of blank stelae on a frame of river-glass, borne by Blanks — and, in phase 3, by the borrowed weight of a name.

#### History
- **Background:** Marr believes states are *records*: a kingdom is the sum of what is written and agreed about it. When the capital fell he saw at once that Veldrenn would not be reconquered; it would be *forgotten* — absorbed into its neighbours within two generations. He went looking for a way to make a name outlast its land, and found Kesh-Amaruth. He intends a **Second Inscription**: to bind the Quick and record of Veldrenn's refugees — the people nominally in his care — into the name *Veldrenn* and the name *Aldervane*, so that the kingdom persists forever as Othmar Kesh persists. He regards this as the only patriotic act available.
- **Earlier crime:** In 1,181 he arranged the Salted Moot. The king's northern bastard had come to the notice of Karrowmark thanes as a possible claimant; a Veldrenn prince raised by the Red Moot was an unacceptable instrument in foreign hands. He paid Thane Gorrim Harrow to remove Clan Vosk at a peace-feast. It was, in his words, "the least expensive option by a considerable margin."
- **Family & relationships:** Widower; a daughter in Vessarine who does not write. Serves **Iselde**, who trusts him completely and whom he genuinely reveres. Corresponded with **Crayle** (mutual professional respect, mutual distaste). Employs **Thane Gorrim Harrow**.
- **Affiliations:** `faction.aldervane` (chancellor; true power in the Court-in-Exile).

#### Mind
- **Motivation:** That *Veldrenn* remain a word people know.
- **Personal tragedy:** He loved an institution because he could not manage to love people, and he has confused the survival of the one with the good of the other so completely that he no longer knows there was a difference.
- **Why an enemy:** He will sacrifice a people to keep its name; he ordered the massacre that defines the Ravager; and he is the first antagonist who is *using the cosmology as a tool* rather than serving it.
- **Why justified:** "Othmar Kesh is the only man of his century you can name. Tell me that is not a kind of victory. I am not ambitious for myself — you will note whose name goes on the stone."

#### The Tree
- **World Tree:** He understands, as an accountant, that the Tree accepts payment and gives durability. He has no reverence for it whatever. He is the mirror of Crayle: the same arithmetic without the grief.
- **Corruption:** Personally untouched until phase 3, when the weight of a half-carved name vitrifies him.

#### Voice
*Mild, precise, always the most reasonable person in the room; never interrupts; apologises for inconveniences. No barks — he comments.*
- **Pre-fight:** "I had hoped to finish before you arrived; I do dislike a scene. You will want to shout about the Moot. May I say that I regretted it? It changes nothing, but I should like it minuted."
- **To the Ravager:** "Master Vosk. Or — strictly — Lord Dregan. You have cost the Treasury a remarkable sum by not being at that table."
- **Phase 3:** "Oh. It is — heavier than the sources — I see. I see why he was seven feet tall."
- **Death:** "Will you at least write it down correctly? *Veldrenn.* Two n's."

#### Place
- **Arena — the Second Inscription:** A cleared stela-yard on the Barrens' edge: one enormous new stela, half carved; scaffolds; ranks of refugees waiting in patient queues under Court guard, having been told it is a census. A notarial desk. Everything is orderly.
- **Environmental storytelling:** The "census" forms ask for names of the dead as well as the living. The budget for the Salted Moot is in his travelling archive, filed correctly, under *Northern Contingencies*. A letter to his daughter, never sent, containing only household matters.
- **Music direction:** "Northern Contingencies" — a string quartet, civilised, mid-tempo, almost pleasant; the menace is that it never changes when terrible things happen. Phase 3 the Kesh solo voice enters, singing *Veldrenn*.

#### Combat (design intent)
**Stats (solo, Tier I):** Marr **1,500** (fragile, shielded); Name-engine **3,500**.
- **Phase 1 — Due Process.** Marr is untargetable behind Court guards who believe they are protecting a census. Non-lethal options exist: showing guards the forms' fine print (interacts around the yard) makes squads **stand down** rather than die (tracked).
- **Phase 2 — The Engine.** The name-engine carves. Each completed letter of VELDRENN binds a queue of refugees (as Crayle's posts — deliberate rhyme, colder). Players break the engine's glass struts and pull refugees out of queues; the Blanks bearing it borrow the One Name's letter-stripping.
- **Phase 3 — Countersigned.** If thwarted he steps into the stela's shadow and signs the Inscription *himself*, with his own name as surety. He becomes briefly, horribly **vivid** — and collapses under the weight within 90 s whether or not the party touches him. The phase is survival: his attacks are the stela's — falling letters, name-weight shockwaves.
- **Tier V truth mechanic:** *Minuted* — every party wipe adds a line to a visible record that buffs him ("It is recorded that you failed").

#### After
- **Death sequence:** He vitrifies from the hand outward, pen still in it. The half-carved stela reads **VELDR**.
- **Lore revelations:** (1) The Salted Moot's author and target. (2) Kesh's ritual is *repeatable* — anyone can pay the Tree for durability. (3) Marr had a correspondent who supplied the Kesh texts: letters signed only with a small drawn quill, in the familiar hand.
- **Questions left open:** Did Iselde know? What does a kingdom deserve from the people it failed?

#### Rewards
*The Privy Seal* (ring, unique) — *"He sealed the order for the Moot and the order for the orphans' grain on the same morning, with the same wax, and saw no contradiction; both were for Veldrenn."* · *Northern Contingencies* (lore ledger, G) · *The Quiet Hand's Gloves* (unique) — *"Ink never reached his fingers. He was particular about that."* · River-glass (G).

#### Threads
- **Quests:** `mq.a2.*`; `pq.ravager.*` (revenge finally correctly aimed — and unsatisfying); `fq.aldervane.*` (Iselde's reckoning; reads `flag.tobren_fate` and the Rooted King message flag).
- **Alternative outcome:** He cannot be saved in phase 3. But **arrest before the fight** is possible if the party brings Iselde the *Northern Contingencies* ledger and enough stood-down guards: he is tried instead; the Second Inscription never begins; the Ravager is denied his kill and chooses how to live with that.
- **Class interactions:** *Ravager* — central. *Warden* — "You kept the Silence. He kept the books. Which of you knew more?" *Necromancer* — fellow rationalist; Marr attempts to hire him. *Druid* — he asks, sincerely, whether forests keep accounts.

#### Sources
*Northern Contingencies* · census forms · Gorrim Harrow's confession (`boss.salt_host`) · Crayle's testimony if yielded · Iselde's dialogue · his unsent letter · Vara Harrow (NPC) · combat dialogue · post-kill: the quill-signed letters.

---

### 4.3 Hierophant Seraphine Vauclaire            id: `boss.seraphine`

**Region:** Aurenhold · **Age III** · Story antagonist; fought jointly with `boss.crown_fruit_husk` (§3.6) · Party 1–4
*(Post-launch; design intent.)*

#### Identity
- **Full name:** Seraphine Odile Vauclaire.
- **Titles:** Hierophant of the Sevenfold Canopy; Voice of the Seven Boughs; Warden of the Dispensary; *the Lamp That Does Not Flicker*.
- **Original identity:** A foundling raised in a Canopy hospice who believed with her whole heart until the age of forty-four — the day she was elevated to the Reliquarists and shown the quarry.
- **Physical description:** Sixty-six. Thin, erect, shaven-headed under a seven-leaved mitre. Burn-scars on both palms from decades of handling relic-light bare-handed. Vestments of gold-on-white, mended many times with visible, careful stitches. Kind eyes, which is the worst part.

#### History
- **Background:** She spent six months after her elevation unable to pray. Then she went back to the hospice where she was raised, watched a relic-lamp ease a dying child's pain, and made her decision: *the lie works.* It comforts; it restrains kings; it gives the grieving a place to put their dead. The god is gone but the good is real. She would ration what remained of Him to the last grain and keep the faith standing as long as she lived, and take the damnation — if there were anyone left to damn her — on herself. She has governed the Church in practice for nineteen years, behind figurehead High Canons.
- **Family & relationships:** None by blood. **High Canon Aubert IX** (figurehead; she is fond of him). **Benedek Soule** (her quarry-master; she finds him necessary and repellent). **Father Emeric Holloway** was her student; she has protected him from the truth and from the Lamplit, and his discovery of it is her failure. **Clothilde Marne** (her inquisitor; a true believer she uses).
- **Affiliations:** `faction.canopy` (ruler in fact).

#### Mind
- **Motivation:** That people not be alone in the dark before she can no longer prevent it.
- **Personal tragedy:** She still loves a god she knows is a quarry, and she has no one to tell.
- **Why an enemy:** The party's discoveries will end the Church. She will silence them — the Lamplit, then the Husk — to keep the lamps lit one more year. And the "paradise" her Church promises is the Grain; she is, unknowingly, the larder's best advertisement.
- **Why justified:** "You have the truth. Very well: go to the hospice at Saint Maud's and give it to them. Go ward by ward. I will wait here. Come back and tell me it was worth it."

#### The Tree
- **World Tree:** She knows the gods are dead. She does **not** know what the Canopy Above truly is; when she learns (Vessarine arc), it is the one thing that breaks her composure.
- **Corruption:** None. She is the most dangerous kind of opponent in THORNWAKE: an uncorrupted person doing harm for love.

#### Voice
*Gentle, unhurried, pastoral; asks questions and waits for the answers.*
- **The Audience (non-combat, early Age III):** "Sit, child. You have been dead; that must be very tiring. Tell me what you think you know, and I shall tell you what it will cost."
- **Pre-fight (from the gallery):** "They are singing upstairs. Four thousand people. In an hour they will see Him walk, and they will go home and be kind to one another for another year. That is all I have ever bought with Him. Kindness, by the year."
- **Phase 3:** "Then I will do it with my hands. I have done everything else with them."
- **To Emeric, if present:** "I would have kept it from you until I died. You were so happy."
- **Death:** "Put out the lamps gently. They are frightened of the dark. I was."

#### Combat role (see §3.6)
Phases 1–2: untargetable; dispenses lamps; calls Lamplit. Phase 3: descends — oathcraft wards (*Sanctuary*: a dome in which no one, friend or foe, can deal damage for 5 s — she uses it to protect her inquisitors, and it can be shared), *Benediction* (heals the lowest-health entity in the room — sometimes a player), a relic-crozier with honest, slow strikes. She has **900** health and no poise to speak of. She is an old woman. The Husk covering her at 10% is unscripted *by her*.

#### After — alternative outcomes (`flag.seraphine_fate`)
1. **She dies** under the Husk's hand (default if attacked through the cover). The Church fractures at once; the Lamplit become a warlord faction in Age IV.
2. **She is spared** (cease attacking during the Husk's cover). She abdicates; chooses whether to tell the faithful herself — the player's earlier choices with Emeric determine whether she does. Church fractures slowly; hospices survive.
3. **Emeric's choice** (if his questline is complete): he asks to succeed her and *keep* a version of the faith that knows the truth. Hardest to reach; best Age IV state for the common people; despised by both zealots and the Marginalia.

- **Lore revelations / questions:** as §3.6; plus, later: her reaction to the larder truth is a required Age III scene.

#### Rewards
*Seraphine's Crozier* (staff, unique) — *"She leaned on it more each year and let them think it was piety."* · *Mended Vestment* (chest, unique) — *"Every stitch her own. She would not let the lay sisters see how thin the cloth had worn."*

#### Threads & Sources
`mq.a3.*`, `fq.canopy.*`, Emeric's arc. **Sources:** hospice records (foundling entry) · her sermons (collected; beautiful) · Benedek's confession · Emeric · the Audience · the mended vestments (item) · a Lamplit warrant she signed and then countermanded (hidden) · the Covenant minute-book's custody register (her name is the last entry).

---

### 4.4 Vhal the Unwept — the Abbot of No Name            id: `boss.abbot_of_no_name`

**Region:** the Unlit Abbey (roaming Hush-well; first met at the Unspoken Glade, later in Kharn Dorrach's Silent Gallery) · **Ages III–IV** · Story antagonist · Party 1–4
*(Post-launch; design intent. First *glimpsed* in Age I — a robed figure at the Glade's edge whom no NPC companion can afterwards recall.)*

#### Identity
- **Full name:** He had one: **Vhal**, the Unwept, Firstfruit of death and passage. He cut it out of the Grain himself. Rooted NPCs cannot retain it; subtitles for his name blank a moment after display unless the listener is Unrooted.
- **Titles:** the Abbot of No Name; the Shepherd; *the First Unrooted*; in the Vhalic Letters, "the Author".
- **Original identity:** The god who walked the dead down. He escorted every soul to the heartwood for four thousand years in the belief that he was taking them to rest. Then he followed one all the way in, and saw the reading.
- **Physical description:** A tall figure in an undyed habit, hood up. Beneath the hood, no darkness — a soft, exact **absence**, like a word on the tip of the tongue. His hands are an old man's, gentle, ink-less. He casts no shadow and makes no sound; the game's audio ducks by degrees as he approaches. Where he has stood, the colour is a little slower to come back. In phase 3 the habit is empty and the absence is the size of the room.

#### History
- **Background:** After the discovery he tried first to tell his kin; the Firstfruit, who had refused to be seeds, would not also hear that they were livestock. So he went to the mortals. He wrote the Letters — how to read the Grain, how to draw the dead out before they are consumed, how a god may be unmade — and armed the Fellwar. He meant it as a mercy killing of his own family: better dead and *dissolved* than read. Then he performed the first severing on himself, to be the one thing the Kernel could never have. He has spent eleven centuries learning the Hush. He does not command it; nothing does. He *shepherds* it — opens wells where the Briar feeds heaviest, and teaches the willing to let go of their names.
- **Family & relationships:** The Firstfruit, all of whom he helped kill or drive mad. He visits the Mere. He has never been able to find **Tessaly's** body and does not know who killed her **[OPEN]**. He is aware of **the Witness** and has been avoiding him for a thousand years; the avoidance is mutual. He regards the player characters as *his* — the first Unrooted since himself that he did not make — and does not understand how they happened **[OPEN: the missing year]**.
- **Affiliations:** `faction.quietists` (founder). Source of the Vhalic Letters and thus of all necromancy; he considers what necromancers have made of them a vulgar misreading.

#### Mind
- **Motivation:** To end the reading. If the wound closes, nothing is remembered — and nothing is *eaten*. He holds that oblivion is the only afterlife that is not a mouth.
- **Personal tragedy:** He walked every one of them down. Children. He told them it was rest.
- **Why an enemy:** His remedy erases the world: every Hush-well un-happens people who never consented. And he will take the party's names — kindly — if they will not give them.
- **Why justified:** "You were told the dead are kept. They are *kept* as grain is kept. I have seen the granary. I am the only one who offers them a door that does not lead to a table."

#### The Tree
- **World Tree:** A fruit that tore itself from the branch. Outside the Grain entirely; law 8 embodied.
- **Corruption:** He is not "corrupted". He is the Hush's only friend. The Age IV revelation — the Hush is *healing* — comes principally from his mouth, and the player must decide how far to trust a god who helped murder his family out of mercy.

#### Voice
*Text only — he has no voice-over; his lines appear without a speaker label and fade. Simple words. No names, including the player's. Never threatens.*
- **Glade (Age I, optional):** "You are like me. I did not make you. How interesting. … You will forget this. That is not something I am doing. It is only what I am."
- **Pre-fight:** "I would rather not. But you are carrying so many names that are not yours to carry, and they are heavy, and I can put them down for you."
- **To the Necromancer:** "You have read my letters. You have used them to pull the dead *back toward the table*. I wrote a door, and you built a pantry."
- **Phase 2:** "Count your friends. … Again. … You see."
- **Phase 3:** *(no text. The dialogue box opens, empty, and closes.)*
- **Defeat:** "Not ended. You cannot end me — there is nothing to record my ending. Only refused. Very well. When you have seen the granary, come and tell me I was wrong. I would like to be wrong."

#### Place
- **Arena — the Unlit Abbey:** A cloister that exists only inside Hush-wells: white stone, no joins, a garth of grey grass, a bell with no clapper. ~24 tiles. The arena **loses features** as the fight proceeds: pillars, then floor texture, then the minimap, then the edge of the screen's vignette.
- **Environmental storytelling:** Cells with a habit folded on each cot and no possessions. A scriptorium of blank books — except one, in which a Quietist has written a list of everything they intend to forget, each line struck through, the last lines illegible *to the player* (the glyphs simply fail to render). A refectory table laid with empty bowls; no one is eaten here.
- **Music direction:** "Unwept" — the absence of the score. The fight begins with the region's ambient music and **removes stems**: melody, harmony, bass, room tone. Phase 3 is scored with the player's own combat foley only, then with that low-passed. Victory restores sound with a single struck bell that should not be able to ring.

#### Combat (design intent)
**Stats (solo, Tier I):** Health bar **not displayed**. Internally 5,500.

- **Core mechanic — Subtraction.** His attacks remove *information and options* before they remove health: ability icons blank (ability still usable if the player remembers the key), ally nameplates vanish, telegraphs lose their fill (edge only), the party's count in the UI reads one fewer than it is.
- **Phase 1 — The Shepherd.** Slow crook-sweeps and "gates" (doorframes of white that cross the arena; passing through one strips a buff — or a debuff). Quietist monks sit in the garth, non-hostile; striking one makes the party's own names flicker.
- **Phase 2 — Count Your Friends.** One player at a time is **Unremembered**: invisible and inaudible to allies, untargetable by heals, and seeing the others as blanks. The Unremembered player alone can see his true position; the others fight a decoy. Communication is the mechanic. (Solo: the player's *own* HUD is what is unremembered, element by element; landmarks in the arena substitute.)
- **Phase 3 — No Name.** The habit falls. The boss is the room. White dotted-edge voids open and close; standing in closing space is the only damage. Victory is surviving while *re-inscribing*: players carve their names into the clapper-less bell (channel, interrupted by voids). When every party member's name is on the bell, it rings.
- **Tier V truth mechanic:** *Unwept* — downed players cannot be seen by allies at all and their names are removed from the bell.

#### After
- **Outcome:** He is not killed; he withdraws. **No death sequence** — the screen simply has him in it, and then has not for some time.
- **Lore revelations:** (1) A Firstfruit lives, and is Unrooted — the first. (2) He armed the Fellwar: deicide as mercy. (3) (Age IV) The Hush is the Still healing; it is not malice. (4) "Granary", "table" — the larder truth, corroborated by a god.
- **Questions left open:** Is oblivion mercy? Who made the party Unrooted, if not he? Why does the one god who knows everything avoid a ledger-keeper in a refugee town?

#### Rewards
*The Clapperless Bell* (trinket, unique) — *"It rang once. Everyone present agrees on that and on nothing else about the occasion."* · *Undyed Habit* (chest, unique; hides the wearer's nameplate from other players — cosmetic-social effect only) — *"No one has ever been able to describe the wearer afterwards, which the wearer found restful."* · *A Blank Letter* (lore; Necromancer can read it) · Stillwater (reagent).

#### Threads
- **Quests:** `mq.a3.*`/`mq.a4.*`; `fq.quietists.*` (joining is permitted and has real costs to other standings); `pq.necromancer.*` (the Author meets his reader).
- **Alternative outcome — The Conversation:** With Quietist standing ≥ Trusted, or as a Necromancer who has completed the Letters collection, the encounter can be *declined by both sides*: a long dialogue instead, same lore, different rewards (the Blank Letter annotated), and his aid is available in Age V's *Stillness* and *Graft* paths.
- **Class interactions:** *Necromancer* — central. *Druid* — her graft cowers: sister-fruit recognises brother. *Warden* — he cannot be sworn against; oaths need names. *Ravager* — "My brother is very loud in you."

#### Sources
The Vhalic Letters (collectible set across all Ages) · the Unspoken Glade (Age I environment) · Quietist graffiti in Port Vey's cistern · the struck-through book · Sibbeleth's Choir ("Brother ate, sister drowned…" — and a line about "the one who told") · Canopy heresy trials naming a "Nameless Abbot" in four different centuries · Linnet-Who-Is-Not (she has met him) · the encounter text.

---

### 4.5 The Remembered            id: `boss.remembered` (sub-ids per class)

**Region:** altered Age I regions, then the Underroot · **Ages IV–V** · Story antagonist (collective) · Party 1–4
*(Post-launch; design intent.)*

#### Identity (collective)
- **What they are:** The Tree's own record of each player character **as they were at the instant of death on the Thornwake** — everything the Grain holds of them — given Briar-flesh and sent back up as champions. They are not impostors. By every law the rooted world recognises, *they* are the real Maelis, Liath, Dregan and Isidore, and the party are four leftover things walking around without permission.
- **Titles:** the Remembered; the Kept; *the True Company*. Emberwick calls them "the ones who came home".
- **Physical description (shared):** Each is the class sprite in its launch-default appearance — the player's *first* look, before any cosmetics — rendered at higher saturation with clean outlines, crimson sap at the joints, and a faint gold under-light. They are beautiful. They do not have the party's scars, gear, or year of choices. They stop at the moment of death: they do not know anything the party learned afterwards, and cannot learn it — new experience slides off them.
- **Shared tragedy:** They are sincere. Each believes they survived. Each is being *written* by something else and experiences that as conviction.
- **Shared voice tic:** Under stress their phrasing slips into Orrin Tallow's — "as it happens", "one notes", "for the record" (reveal-ladder step 5).

#### Shared encounter rules
- The Remembered a party faces match the party's classes (Echoes: a duplicated class faces one Remembered, who is *insulted* by the plurality). Solo: the player's own, plus one other chosen by narrative state.
- **Core mechanic — The Record.** Each Remembered uses the launch-default kit of its class, perfectly, and additionally **replays** the party's own recorded history: at intervals it performs the exact sequence of abilities that the *player* used in a logged earlier boss kill (server stores a compact ability-sequence trace per character from Age I finales onward). It fights you with your past.
- **They cannot adapt.** Anything acquired after the Thornwake — Oathbreak, the Druid's graft-voice, later skill-tree tiers, legendary effects — they have no answer to and visibly do not *perceive*. The fight rewards using who you have become.
- **They are kept.** Killed, a Remembered re-forms from the nearest root in 20 s unless **severed** (a channel by its own counterpart, or by any Unrooted if that class is absent). Severing a Remembered makes it… what the party is. It is the cruellest thing in the game and it is the win condition. **[Consistent with law 8/10; whether a severed Remembered persists as a second real person is deliberately left to Age V.]**

#### 4.5.a The Remembered Warden — *Ser Maelis Corvane, Shield-Captain*            `boss.remembered.warden`
- **Who she is:** Maelis one step before the last door: still singing, still obedient, oath unbroken. She has come to finish carrying the prince down.
- **Motivation / justification:** "I swore three clauses. I have never broken one. I don't know what you are, but you're wearing my face and you are *foresworn*."
- **Signature:** *Three Clauses* — a rotating stance (Obey: reflects ranged; Guard: bodyguards another Remembered; Silence: silences in a cone). No Oathbreak; breaking her stance mid-rotation with an Oathbreak ability staggers her and cracks the song.
- **Arena beat:** fought on a reconstructed Tithe Stair, descending; the fight moves down sixty-one steps.
- **Lines:** (pre) "Stand aside. The boy's cold, and it's a long stair." (death/severing) "I stopped. At the door. I remember stopping — no. No, *you* remember stopping. I only remember the song."
- **Revelation for the Warden:** the Tree's record ends *before* her one good act. The best thing she ever did is not in heaven's book. It exists only in her — and in a ledger in Emberwick.
- **Unique drop:** *Unbroken Oath* (shield) — *"Flawless. That is what is wrong with it."*

#### 4.5.b The Remembered Druid — *Liath Fenmoor of Low Tarn*            `boss.remembered.druid`
- **Who she is:** Liath kneeling at the roots at the moment she spoke down: all guilt, all faith, no knowledge of the graft. She believes the Wood is a mother and she is its repentant daughter.
- **Motivation / justification:** "I woke it. I'll put it right. The Wood told me how — it wants its seed back, that's all. It's in you. Give it here and it won't hurt."
- **Signature:** *Speak Up* — orthodox Greenspeech at full grace (beast-calls, weather, healing bloom). She **cannot hear down**; Rootspeech and graft-voice abilities are invisible to her and bypass her wards. Tries to *extract* the seed: a channel on the player Druid that, if completed, transfers a buff and a line of the player's dialogue to her.
- **Arena beat:** Low Tarn as it was, un-blighted, in a spring that never happened.
- **Lines:** (pre) "You look tired. I never looked that tired." (severing) "There's something under my tongue. There's a *seed* — oh. Oh, Maedra. What did you put in me?"
- **Revelation:** the record of Liath contains no graft, because the graft is Sibbeleth's, and Sibbeleth hid it from the Grain. For once, something was kept *from* the reader.
- **Unique drop:** *Spring That Never Happened* (focus) — *"Every bud on it is about to open."*

#### 4.5.c The Remembered Ravager — *Dregan Vosk, called the Oathless*            `boss.remembered.ravager`
- **Who he is:** Dregan in the prison-cart: five years into the wrong revenge, certain it was Harrow and only Harrow, ignorant of his blood. Rage without information.
- **Motivation / justification:** "I've a list. It's a short list and I'm near the end of it, and then I can stop. You've got my hands and you've *stopped already*. Coward."
- **Signature:** *The Short List* — he marks one party member as "Harrow" (arbitrary) and pursues them exclusively, gaining speed; the mark cannot be removed, only *corrected*: showing him proof tokens gathered in Age II (the manifest, Marr's ledger, the king's recognition) each strip a stack of his frenzy as his certainty fails. Without tokens he must simply be outfought.
- **Arena beat:** the feast-hall at the Salted Moot, tables still laid; Vara Harrow's empty chair by the door.
- **Lines:** (pre) "Whoever you are, you walked out of that hall. I *know* you did, because I did." (severing) "Aldervane. No. Say Vosk. Say I'm Vosk — I can't hold it, it won't *stay* — "
- **Revelation:** the Grain recorded him as Vosk. The Tree's truth and the blood's truth disagree; a record can be faithful and wrong. Also: the Hunger is quieter in the Remembered than in the player — the Inheritance has been *growing* in the Unrooted one. It is not in the book either.
- **Unique drop:** *The Short List* (axe) — *"Six names, five struck through. The sixth is in a different hand, and is yours."*

#### 4.5.d The Remembered Necromancer — *Lector Isidore Kell, Chair of Mortuary Letters*            `boss.remembered.necromancer`
- **Who he is:** Isidore at the lip of the second descent — and, crucially, the Grain's record of him is of a man *missing his daughter's face*, since those memories went into Linnet. He is the least complete of the four and the most aware that something is absent.
- **Motivation / justification:** "I have nearly found her. One more descent. You — you have been walking about for a year *not looking*? What kind of father — "
- **Signature:** *Readings* — raises the party's own slain enemies from this instance as records. *Lacuna* — periodically stops mid-cast, having forgotten the word; a guaranteed interrupt window that is also the saddest tell in the game. If **Linnet-Who-Is-Not** is alive and allied, she enters; he does not recognise her; she recognises him.
- **Arena beat:** his rooms in Vessarine; a child's bed with the covers turned back.
- **Lines:** (pre) "Describe her. If you are me — describe her. … You can't either." (severing) "I saw it. At the bottom. I saw what reads. I was going to tell someone. Did I tell someone?"
- **Revelation:** the record of a person can have holes that the living person later *fills differently*. The Remembered is not the measure of the man. And: the Kernel let his record stand at the instant of seeing it — it kept its own witness.
- **Unique drop:** *Lacuna* (tome) — *"A treatise with one word missing on every page. It is always the same word. He could never recall which."*

#### After (collective)
- **Lore revelations:** (1) The Grain's record is a *person-shaped thing that can be made to walk*. (2) It ends at death and cannot grow. (3) The Tree regards the record as the real one. (4) The Remembered talk like the Ledger.
- **Questions left open:** Which of you is real? If the Grain is released, what becomes of people who are *only* record? What is a severed Remembered?
- **Threads:** `mq.a4.*`, each `pq.<class>.*` climax. **Alternative outcome per class:** *sever* (required) and then either **let them go** (they wander; recur in Age V, possibly as allies in the Graft ending) or **take them back** (the player character absorbs their own record — regaining lost memories at the price of the Remembered's existence; Orrin strongly prefers this, which should worry the player).
- **Sources:** Emberwick NPC gossip ("she came home, I *saw* her") · Remembered patrol barks · the Page Who Reads Ahead (`elite.page_who_reads_ahead`) · class personal quests · Hale Thornless / Vara Harrow / Iselde / Linnet reactions (each meets "their" Remembered first) · the Ledger, which begins keeping *two* entries per day.

---

## 5. The overarching antagonist

### Orrin Tallow — the Witness — the Kernel            id: `npc.orrin_tallow` / `boss.kernel`

**Region:** Emberwick (Ledgerhouse) → the Underroot · **Ages I–V** · Overarching antagonist · Final encounter
*(Launch: present only as a beloved hub NPC. Nothing in launch content may state his nature. See reveal ladder.)*

#### Identity
- **Full name (present):** Orrin Tallow.
- **Titles (present):** Ledger-Keeper of Emberwick; "Master Tallow"; to the Wakeful, "the Clerk".
- **Names he has used (canon list; extend only via continuity amendment):** the Under-Scribe at Tessaly's court (Age of Crowns) · Edrec Aldervane's confessor (Fellwar) · the clerk who minuted the Godless Covenant (Year 0) · vizier-of-records to Othmar Kesh (611 YC) · "a clerk who came to copy the tithe rolls" (Veldrenn, twice) · Marr's quill-signing correspondent.
- **True identity:** **The Witness**: the walking form of **the Wanting** — the first desire in the Still, planter and seed of Thirn. Its root-heart form is **the Kernel**.
- **Physical description (Orrin):** A slight man of no particular age — fifty in good light, older by candle. Ink to the second knuckle of the right hand. Spectacles pushed up into thinning sandy hair. Cardigan-soft, stooped, delighted by everything. He remembers your name, your mother's name, and what you said last time. He is always exactly as far away as the nearest desk.
- **Physical description (the Kernel):** At the root-heart: not a monster. A **seed the size of a cathedral**, split, and in the split a soft gold light that pulses like breath; and around it, spiralling outward in rings beyond counting, the Grain — every life ever lived, shelved. Seated at a small desk in front of it, tiny against it, Orrin, writing. The two are not separate. When he looks up, the light looks.

#### History
- **Background:** CANON_CORE §1. In the Still nothing is remembered. One thing wanted to be. It made itself a thorn, and the wound grew a world, and the world made memories, and it has read them ever since, slowly, lovingly, a life at a time, so as never again to be in a place where nothing is kept. It walks as the Witness because reading is not enough: it wants to be *there* — at the edge of the room, when things happen. **[OPEN: whether it planted itself or was cast out; whether the Still suffers.]**
- **Family & relationships:** Everyone who has ever died. He would say that without irony. The Firstfruit were his fruit and refused to be sown; he had them composted and grieves them as a gardener grieves. **Tessaly** indexed him **[OPEN — strong implication only until Age III]**. **Vhal** is the one page torn from the book. The **player characters** are the first new thing in four thousand years: people he cannot read. He writes them by hand. He is, in his fashion, in love with them.
- **Affiliations:** None. The Ledgerhouse. He is courteous to every faction and every faction thinks he is harmless.

#### Mind
- **Motivation:** Not to be forgotten; not to forget. To keep everything. To be there.
- **Personal tragedy:** It is the most afraid thing in existence, and it has built a universe-sized arrangement for never having to say so. It reads the dead because it cannot bear for them to be gone, and reading is what makes them go.
- **Why an enemy:** The Root-Tithe, the Fellwar, Kesh — it prompted each, gently, with a suggestion and a well-kept record. The Briar is its hunger. Every death feeds it. And it is steering the Unrooted at the Hush, at Vhal, at anything that threatens the hoard.
- **Why it believes it is justified:** "Every one of them is here. Every child, every fool, every kindness nobody saw. Out there —" (the Still) "— none of it would ever have been. I did not take them from anything. There was no *anything*. I am the only reason there was ever a 'them' at all. And you would have me… what? Stop? And then who will remember that you were brave?"

#### The Tree
He **is** it. Law 11 binds him: he cannot lie in writing. He omits; he writes ahead.

#### Voice
*Warm, diffident, fussy, self-interrupting; pet phrases "as it happens", "one notes", "for the record", "do sit". Never a villain's line. In Age V the same voice, unchanged, saying enormous things.*
- **Age I (first meeting):** "Oh — oh, you're up. Good. *Good.* I'd — do sit, you look dreadful — I'd rather hoped someone would be. I've a book for you. I keep one for everybody, as it happens, but yours I shall have to do by hand."
- **On the Ledger:** "It's only a record. But a thing written down is a thing that *happened*, you know. I find that a comfort. Don't you?"
- **Age I coda (confronted with the pre-dated page):** "That's my hand, yes. … I must have got ahead of myself. One does, with a good story."
- **Age III (Tessaly):** "She kept an index. Everything in the world, cross-referenced. It was very fine work. I should have liked it finished. … For the record, I have never said I killed her."
- **Age V (at the desk):** "You found the bottom of the page. Do sit. I'll just finish the line."
- **Final (varies):** see endings.

#### Reveal ladder (expanded from CANON_CORE §9 — pacing rules for all writers)
| Step | Age | Player-facing evidence | What may be said aloud |
|---|---|---|---|
| 0 | I | He is the kindest person in the hub. The journal UI is his hand. | Nothing. |
| 1 | I | Rarely, a Ledger entry appears for an objective a moment *before* completion; the game never comments. He was on a stool at the Tithing Field. The sealed consignment "for E." | NPCs: "the Clerk's a marvel." |
| 2 | I finale | The pre-dated page. Its hand matches the founding tithe-stela and (Age II) a Kesh inscription. | Orrin: "I must have got ahead of myself." |
| 3 | II | Wick's *The Same Hand*: samples across four millennia. Marr's quill-letters. The vizier's dustless desk. | Wick: "It's not a *school* of handwriting. It's a hand." |
| 4 | III | Tessaly's index had an entry for him; the page is cut out. The scribe at Aurenthal's feet. The Covenant's minute-clerk. | Marginalia name "the Witness". |
| 5 | IV | The Remembered speak in his phrases. The Ledgerhouse has no foundations in the Grain (Necromancer/Druid can perceive). The Ledger keeps two entries. | Vhal: "You have been living in his margin." |
| 6 | V | The Underroot. The desk. The Kernel. | Everything. |

**Hard rule:** Orrin must remain *useful and kind* at every step. He never betrays the player in a scene. The horror is that nothing he has done for them was false.

#### Final encounter — "The Last Line" (Age V; design concept)
**Arena — the Root-Heart:** the Kernel's chamber; the floor is the Grain's innermost ring — walking on it, the party walks across recorded lives, and familiar names (every NPC who died in this account's history, by the persistent flags) are underfoot.

**Structure:** three movements shared by all endings, then an ending-specific finale.
1. **The Reading.** Orrin does not rise. The Kernel *reads the party's history at them*: the encounter replays signature mechanics from bosses this account has killed, in order — as crimson-gold records — with the Ledger's text for each scrolling in the air. (Server uses the account's own boss-kill history; a carried player sees the party leader's.) Bosses who were **spared** do not appear — he has no ending for them to read. Mercy, across five Ages, materially shortens the final fight.
2. **The Hoard.** The Grain defends itself: the Remembered (any not severed/absorbed), and "pages" — every named NPC taken by the Briar in this account's story, speaking, pleading, sincere. They do not attack. They stand between the party and the desk. Passing them is the difficulty.
3. **The Desk.** Orrin, at last, stands. He has no attacks. He *writes*, and what he writes happens (law 11 inverted into mechanics): "The Warden stumbled." The counter is the Ledger itself — the player's journal, carried since hour one: by now the party can **write in it**. A duel of sentences, expressed as a fast, readable mechanic (competing line-completions with positional inputs), not as a typing test.

**Ending-specific finales:**
- **Keep the Root.** The party closes the book and hands it back. No final blow. Orrin weeps with relief, and thanks them, and promises to write them *so* well. The Hush is bound back at the wells. The Briar recedes to a "tolerable" tithe. Final image: the Ledger, shelved, among the others. Final boss in this path is **Vhal** (if not reconciled) at the last Hush-well, defending the only door that is not a table.
- **Unroot.** The party pulls the thorn. Mechanically: destroy the seven root-anchors while the Kernel — Orrin's voice from everywhere, never angry, only *frightened* — pleads and the Grain's pages are loosed like startled birds. The rooted world stops (law 2). Final image: the Still closing; and four things it cannot close over, because nothing ever recorded them. Whether that is survival is not stated.
- **The Stillness.** The party carries the Hush down. Vhal walks with them. Orrin stops writing mid-word when the white reaches the desk; his last line is unfinished and is the game's last text. The fight is the Hoard movement at maximum: everyone the Tree ever kept, begging not to be forgotten. It is designed to be the hardest thing to *want* to win.
- **The Graft** (hidden; requires the Seed of the Thousand-Leaf carried or planted, Wick's *The Same Hand* complete, at least one Remembered let go, and the Ledger written in by the player at three earlier optional moments). The party neither feeds the Kernel nor pulls it. They take the pen. The Grain is *given back* — every record returned upward into the living, to be remembered by people instead of read by a seed — and the rooted world is grafted onto its own memory. Mechanically: a co-operative endurance channel in which each player "holds" names (the One Name fight's verb, redeemed) while Orrin, hands empty for the first time since before time, sits on the floor. His final line here: "But I shan't be there. … Will you tell it to me, sometimes? Even so?" Player response is a choice. The Tree lives on as only a tree.

**Class personal variants** are layered on each ending (CHARACTER_BIBLE): who the Warden swears to; what the Druid does with the graft; whether the Ravager's Hunger is fed, starved or shared; whether the Necromancer asks for one page back.

#### Music direction
"The Ledger" — Orrin's hub theme: a small, kind, slightly absent-minded tune for clarinet and plucked strings over a **sustained open fifth with a slow pulse**. That fifth is the Kernel's leitmotif and is present, almost inaudibly, under the Thousand-Leaf Choir's phase 3, the Rooted King's root, the Remembered. The final encounter is the hub theme, orchestrated to its full height, and never once made sinister.

#### Rewards (final encounter)
No loot table. Each ending grants one account-wide keepsake and a Ledger state:
- *Keep the Root* — **The Shelved Ledger**: *"It is in very good company."*
- *Unroot* — **A Thorn**: *"Small. It would fit in a wound."*
- *The Stillness* — **(an empty inventory slot that cannot be filled)**.
- *The Graft* — **The Pen**: *"He asked you to tell it to him sometimes. What you answered is not recorded here. It is not recorded anywhere but in you."*

#### Sources
The Ledger (everything, always) · the founding tithe-stela · the Kesh vizier's desk · Marr's letters · Wick's samples · Tessaly's cut index page · the Covenant minute-book · Vhal · the Remembered's diction · Sibbeleth's "It reads us" · the Necromancer's second descent · and, retroactively, every journal entry the player has read since the first hour.

---
