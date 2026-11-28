# THORNWAKE — WORLD BIBLE

> **Status:** Canon v0.1 (Phase 0, awaiting approval). **Audience:** internal — contains spoilers.
> **Authority:** this document expands `CANON_CORE.md`. Where the two disagree, `CANON_CORE.md` wins until amended through `NARRATIVE_CONTINUITY.md`.
> All proper nouns are working names pending clearance and must reach the game through content data, never hardcoded strings.

## Contents

1. How to use this bible
2. Cosmology and history digest
3. Geography of Ismere and regional gazetteer
4. Civilizations
5. Peoples and daily life
6. Bestiary overview
7. Materials, relics and item-lore conventions
8. Tone and writing style guide
9. Glossary
10. Names introduced in this document

---

## 1. How to use this bible

### 1.1 What this document is for

The World Bible is the reference a writer, quest designer, artist or engineer opens to answer "what is true here, who believes otherwise, and what does it look like?" It is written to be extended. Every section leaves deliberate room: unnamed villages, undated reigns, half-described ruins. Fill them, but record what you fill (§1.4).

### 1.2 Sibling documents

| Question | Go to |
|---|---|
| The hidden truth, stated plainly | `CANON_CORE.md` |
| How existence works; the metaphysical laws in depth | `COSMOLOGY.md` |
| Dated events, age by age | `HISTORICAL_TIMELINE.md` |
| Factions, churches, cults, relationship matrix | `FACTIONS_AND_RELIGIONS.md` |
| The four playable characters | `CHARACTER_BIBLE.md` |
| Bosses, elites, antagonists | `BOSS_BIBLE.md` |
| Quest structure, campaign spine, narrative state | `QUEST_ARCHITECTURE.md` |
| Ledger of what has been established, and how to amend canon | `NARRATIVE_CONTINUITY.md` |

This bible owns **geography, civilizations, daily life, bestiary families, item-lore conventions, voice and glossary**. It summarises the rest.

### 1.3 Canon tiers

Every statement in THORNWAKE content sits in one of five tiers. Writers must know which tier a line belongs to before they write it, and content data should tag lore entries with it (`canon_tier`).

| Tier | Name | Definition | Who can say it in-world | Example |
|---|---|---|---|---|
| **T0** | **Hidden truth** | What is actually so. Lives in `CANON_CORE.md`. | Nobody, plainly, before its scheduled reveal. | The Briar is the Tree's own hunger. |
| **T1** | **Established fact** | Verifiable by a person standing in the world. | Narration, reliable witnesses, the environment. | Caer Aldren fell on the night of the autumn tithe-feast, 1,186 YC. |
| **T2** | **Attributed belief** | What a culture, church or person holds true. May be false. Always has an owner. | The owner, in their voice. | "Aurenthal ascended and anointed Edrec." (Canopy doctrine) |
| **T3** | **Rumour and apocrypha** | Tavern talk, marginal notes, children's rhymes. Often wrong, sometimes more right than doctrine. | Anyone, hedged. | "The Ledger-Keeper doesn't cast a shadow at noon." (false, and useful that it is) |
| **TX** | **Open mystery** | Deliberately unresolved (`CANON_CORE.md` §12). | May be asked. May be argued. May not be answered. | Who killed Tessaly? |

Rules of thumb:

- **Never promote T2 to T1 by accident.** "The gods watch" is always a belief. Narration and item text must not assert it.
- **T0 leaks only through T1 evidence**, never through a character who simply knows. A wall that bleeds sap is evidence. A hermit who explains the cosmology is a failure.
- **Three sources or it didn't happen.** Any T0 fact the player is meant to reconstruct should be reachable through at least three independent T1/T2 sources of different kinds (inscription, item, NPC, environment, memory).
- **Contradiction is a feature when owned.** Two T2 accounts may conflict. Two T1 statements may not.

### 1.4 Extending the world

1. Check the glossary (§9) and the name list (§10) before coining a name. Follow the culture's naming palette (§4).
2. Do not re-date or rename anything in `CANON_CORE.md`.
3. Place new settlements into the gazetteer structure (§3). Give them a reason to exist and one thing wrong with them.
4. Log every new proper noun and every newly established fact in the continuity ledger.
5. When in doubt about a metaphysical consequence, re-read the twelve laws (`CANON_CORE.md` §3). If a story needs to break a law, the story is wrong.

---

## 2. Cosmology and history digest

*Short by design. Authoritative treatment: `COSMOLOGY.md`, `HISTORICAL_TIMELINE.md`.*

### 2.1 What is true (T0)

Before the world was **the Still**: whole, sequence-less, memory-less. Something within it **wanted**, made itself a thorn, and drove itself in. The thorn grew into the World Tree, **Thirn**. The Tree's growth is time. Its sap, **the Quick**, is life and magic. Its heartwood, **the Grain**, records every dead thing — and at the root-heart, **the Kernel** slowly reads that record away. The world is a device for making memories for one being that is terrified of being forgotten.

Two forces press on the present and are universally mistaken for one "corruption":

- **The Briar** — the Tree reaching up to harvest the living. Vivid, wet, loud with insects. What it takes is *kept*.
- **The Hush** — the Still closing its wound. Pale, soundless. What it takes is *forgotten*.

The seven "gods", **the Firstfruit**, were meant to be seeds for new thorns. They refused, stayed, ruled, and were killed by mortals quietly taught how. Five are dead or dissolved, one is a forest that has broken its own mind, one walks nameless.

### 2.2 What people believe (T2)

Most of Ismere holds some form of the Canopy teaching: the **Mother-Bough** bore seven divine children who shaped the world, then **ascended** into the canopy at the end of a war against demons, leaving anointed stewards. The dead rise as sap to the **Canopy Above** and rest in light. The Briar is a demonic blight or a punishment. The Hush is the same blight in another coat. The Unrooted are damned, or blessed, or contagious, depending on the parish.

Karrowmark, the Kindreds, the Saltwrit League and Kharn Dorrach each hold older and stranger versions (§4), all partly right in different places.

### 2.3 The five historical ages at a glance

| Age | Span | In one line |
|---|---|---|
| The Seedtime | myth – c. 4,200 BYC | The thorn, the Tree, the Firstfruit, the Refusal. |
| The Age of Crowns | c. 4,200 – 310 BYC | Gods rule in person; Old Ysmar serves them; the peoples take shape. |
| The Fellwar | 310 – 0 BYC | The gods are killed. The Crownfall (−1). The Godless Covenant (0). |
| The Long Canopy | 0 – 742 YC | Thrones and Church rule in dead gods' names. Kesh-Amaruth ends (611). |
| The Thinning | 742 – 1,186 YC | Miracles run dry. The Salted Moot (1,181). The Thornwake (1,186). |

The present is **the Wake, 1,187 YC**. The game opens on or about the first anniversary of the Thornwake.

---

## 3. Geography of Ismere

### 3.1 The shape of the land

**Ismere** is the known continent of **the Underbough**: a broad, tilted landmass roughly 1,300 miles east to west and 1,600 north to south, high and cold in the north, dropping through temperate heartland to a burnt southern basin. Nobody in Ismere has walked to the Tree's trunk. Roots surface in many places — as stone-hard ridges, as "holy roots" in crypts and cellars — and the Church teaches that the sky itself is the canopy. (What the sky is: `COSMOLOGY.md`.)

A textual map, with Caer Aldren at the centre:

```
                         N
        .  .  the Antlerfells  .  .        /\  Dorrach Range /\
     KARROWMARK  (Harrowstead)            /  KHARN DORRACH  \
        Red Barrows      R. Harrow  ----------\   (Nine Anvils)
   ~~~~~~~~~~~ the Sheepgate hills ~~~~~~~~~~~~\
  S                                              \   north shore
  I    the Eaves |   VELDRENN / THE BRIARMARCH    \________________
  B   ---------- |   Caer Aldren  o               |               |
  B    Low Tarn  |      R. Alder ====>  Emberwick o===> Port Vey  |  THE MERE
  E    the Thrum |   Harrowfield     Hallowmere Kp|   (Saltwrit   |
  L   ---------- |                                |    League)    |
  W    Leeward   |      the Gilt Road             |_______________|
  O    Shore     |          |                           |  "the Outflow"            
  O              |      AURENHOLD (the Auric Plateau)   o VESSARINE
  D              |          |
                 |      the Cinder Steps
                 |   THE GLASS BARRENS (Kesh-Amaruth)   dry R. Amar
                         S
            (THE UNDERROOT lies beneath all of it.)
```

### 3.2 Compass relations and travel

Distances assume a laden traveller on a maintained road in fair season (about 20 miles a day). Since the Thornwake, double everything that crosses the Briarmarch.

| From → To | Direction | Distance | Normal travel | Notes |
|---|---|---|---|---|
| Emberwick → Saint Edrec's Chapel | NW | 2 miles | under an hour | The Tithe Road Catacombs lie beneath the chapel. |
| Emberwick → Caer Aldren | NW | 65 miles | 3–4 days | Along the Tithe Road. Now Briar-choked past Reeve's Cross. |
| Emberwick → Hallowmere Keep | S | 30 miles | 1½ days | Seat of the Court-in-Exile. |
| Emberwick → Port Vey | E | 110 miles | 5–6 days, or 3 by Alder barge | The Mere Road; the safest road left in Veldrenn. |
| Caer Aldren → the Eaves (Sibbelwood edge) | W | 90 miles | 5 days | The old Hedge Road. |
| The Eaves → Low Tarn | W | 40 miles | 3 days (forest pace) | No roads. Paths move. |
| Caer Aldren → Harrowstead | N | 310 miles | 16–18 days | Over the Sheepgate hills. Closed in the Baring. |
| Caer Aldren → Aurenhold | S | 240 miles | 12 days | The Gilt Road, the best-paved road in Ismere. |
| Aurenhold → Amaruth-the-Named | S | 380 miles | 25+ days | The Cinder Steps, then open glass. Caravans only. |
| Port Vey → Vessarine | SE | 170 miles by water | 4–5 days sail | Across the Mere's southern reach. |
| Port Vey → the Nine Anvils | NNE | 260 miles | 6 days sail + 5 days climb | The north-shore ore road. |
| Harrowstead → the Nine Anvils | E | 280 miles | 15 days | The Iron Trod; Karrowmark's only steady trade. |

### 3.3 Climate

- **North (Karrowmark, Dorrach Range):** long Baring, short violent Fruiting. Wind is a character. Snow lies on the Antlerfells from the first moon of Baring to the last of Budding.
- **Heartland (Veldrenn):** mild, wet, generous. Hedgerow country. Before the Thornwake the Crownlands gave two harvests a year — a fertility now understood, by those who know of the Root-Tithe, as *purchased*.
- **West (Sibbelwood):** temperate rainforest. Mist most mornings. The interior makes its own weather and does not always match the season outside.
- **East (the Mere):** maritime, warm for its latitude, foggy. The water never freezes and is never quite cold.
- **South (Auric Plateau):** dry, bright, high. Clear light that painters travel for.
- **Far south (Glass Barrens):** rainless. Day heat, night frost. Fused sand and standing glass.

### 3.4 Regional gazetteer

Each entry uses the same headings so that content can be authored against it. *Campaign placement* refers to the content Ages in `CANON_CORE.md` §10.

---

#### 3.4.0 Emberwick — the hub

**Id:** `region.emberwick` · **Campaign:** all Ages (changes state per Age) · **Scale:** one town and its fields.

**What it is.** A waystation at the crossing of the Tithe Road and the Mere Road that was, a year ago, an inn, a chapel-of-ease, a smithy and a toll-post. It is now the largest free settlement on the Briarmarch border: perhaps four thousand refugees behind a palisade made of cart-beds and church doors. It is named for the old custom of banking the inn's fire so that any traveller at any hour could take an ember for the road.

**Sub-zones.**
- **The Crossing** — market square on the old crossroads; the toll-post now carries the names of the missing, nailed up in their hundreds. Notices are replaced as paper rots. (Motif: *writing things down so they stay.*)
- **The Banked Fire** — the inn. Common room, rumour board, party-gathering space.
- **The Ledgerhouse** — Orrin Tallow's narrow, book-crammed house beside the inn. Player journal, lore archive, codex UI are diegetically here. It is always a little warmer than it should be. *(T0, late reveal: it has no presence in the Grain. Druid and Necromancer players get early, unexplained unease here.)*
- **Roake's Palisade** — the Wakeful's wall-walk, muster yard, and job board.
- **The Chapel-of-Ease** — Father Emeric Holloway's small Canopy chapel. Seven lamps; since the Thornwake he can only keep five lit.
- **Colt's Forge** — Brenna Colt's smithy; crafting and enchanting.
- **The Counting-Tent** — Factor Piero Lank's Tally-House concession; trade, memory-salt exchange.
- **Graveless Row** — a lane of lean-tos where the Unrooted are permitted to live. Townsfolk leave food at the end of it and do not walk down it.
- **The Tithing Field** — fallow common land north of the wall, where the old kingdom gathered its "pilgrims". Site of the Age I finale.

**Dungeons / instanced spaces.** *The Tithe Road Catacombs* (2 miles NW; tutorial dungeon; see Briarmarch). *The Ledgerhouse Cellar* (locked; Age IV).

**Environmental storytelling.** Doors without houses. Children's chalk drawings of thorn-crowned figures. A well-rope with knots tied by people counting their dead. The inn's ember-box, never allowed to go out.

**Palette and mood.** Warm ochre, hearth-orange, wet timber brown, against a northern horizon that glows a faint unhealthy rose at night. Mood: *exhausted decency.*

**Secrets.** A page in the Ledgerhouse describes the player's arrival, dated the day before. The palisade's north gate is the lych-gate from Saint Edrec's. One name on the toll-post is the player character's own, nailed up by someone who misses them and can no longer say why.

---

#### 3.4.1 The Briarmarch (fallen Crownlands of Veldrenn)

**Id:** `region.briarmarch` · **Campaign:** Age I, chapters 1, 3, 4 · **Level band:** launch 1–20.

**What it is.** The richest farmland in Ismere, eaten in a night. From the walls of Caer Aldren outward for forty miles the land has been taken by the Briar: hedgerows grown into cathedral walls of thornwood, barns split open by trunks, cattle standing rooted and flowering in the fields. It is *beautiful*, which is the first thing that is wrong with it.

**Sub-zones.**
- **The Tithe Road** — the old pilgrim-and-prison road from the eastern marches to the capital. Milestones carved with open hands. Abandoned tithe-carts, some still chained shut from outside.
- **Saint Edrec's Chapel and the Tithe Road Catacombs** — a roadside chapel over a much older ossuary. Where the player characters were buried and wake.
- **Harrowfield** — a wheat village where the harvest was in the field when the Briar came. The villagers are still reaping. They do not stop.
- **Reeve's Cross** — a market town held by the Thornwake Communion; Mother Agnes Tarrow's first congregation. People here chose.
- **Goldmire** — pollen fens along the Alder: knee-deep yellow haze, sweet-smelling, hallucinatory.
- **Maudlin Hedge** — the great defensive hedge planted by Queen Maud; now a living wall four storeys high with a Vigil garrison grown into it.
- **Caer Aldren, Outer Wards** — the capital's suburbs and curtain wall; the Gate of Oaths, where Ser Aldous Penn stands fused.
- **Caer Aldren, the High Ward** — royal precinct, the Vigil's chapter-house, the Hall of Clauses.
- **The Under-Vault** — beneath the keep: the Under-Shrine, the Stair of Names, the Last Door, and the root.

**Settlements still living.** Alderford (Wakeful outpost at the river crossing), Thistledown (hamlet whose reeve, Old Tam, kept order too well), scattered steadings.

**Dungeons and their narrative purpose.**
| Dungeon | Purpose |
|---|---|
| *Tithe Road Catacombs* | Tutorial. Teaches: you were buried; someone cared enough to do it properly. Ends at your own grave. |
| *The Reaping at Harrowfield* (open dungeon) | First sight of the Briar *keeping* people. Establishes that the taken are not gone. |
| *Maudlin Hedge* | The Vigil serves the Briar by choice. Vigil cant inscriptions (Warden-readable). |
| *Gate of Oaths* | Boss: the Gate-Thorn. An oath that outlived the man. |
| *Hall of Clauses* | Lore chamber dungeon. The three clauses of the Vigil oath, and the fourth, chiselled out. |
| *The Under-Vault* | Regional climax. The Root-Tithe. The Rooted King. The Briar grows from the *holy* root. |

**Environmental storytelling motifs.** Open hands (the Vigil's and the tithe's symbol) everywhere, first as blessing, later recognisably as *offering*. Tables laid for the tithe-feast, food grown through with white roots. Thornwood that has grown *around* things it could have crushed: a cradle, a shrine, a dog. Sap that runs red and smells of apples.

**Enemy families.** Briar-dead (all types), Thorn Vigil, Thornwake Communion zealots.

**Palette and mood.** Saturated: arterial crimson sap, gold pollen-light, wet emerald, against ash-grey ruined stone. Constant insect hum, birdsong that is slightly too regular. Mood: *a harvest festival that will not end.*

**Secrets.** The Stair of Names is cut with every tithe-victim's name since c. 30 YC — tens of thousands — in the same patient hand for the first several centuries. A sealed nursery in the High Ward where a nine-year-old's wooden shield still hangs. A prison-cart on the Tithe Road with one set of manacles torn from the floor (Ravager-specific).

---

#### 3.4.2 The Sibbelwood

**Id:** `region.sibbelwood` · **Campaign:** Age I, chapter 5; altered in Age IV · **Level band:** launch 18–32.

**What it is.** A temperate rainforest the size of a kingdom, covering the whole west of Ismere from the Sheepgate hills to the Leeward Shore. It is also a goddess who took her own mind apart and hid the pieces in leaves. The Kindreds call it simply **the Wood** and speak of it the way sailors speak of the sea: with love, and without illusions.

**Sub-zones.**
- **The Eaves** — the forest's outer fifty miles: coppice, charcoal-burners' clearings, Veldrenn boundary stones swallowed by moss. Still nearly an ordinary wood.
- **The Leaf-Road** — the processional way along which the Kindreds' old walk to be given to the Wood. Lined with trees that have faces only if you grew up knowing them.
- **Low Tarn** — a grove-village on a black mountain lake; Liath Fenmoor's home. Blighted since the Thornwake. Watched over by the Tarnwatch Hart.
- **The Antler Stair** — terraced root-ridges climbing to the Moot of Hollows.
- **The Moot of Hollows** — the Kindreds' only fixed gathering-place: a ring of nine trees so old they are hollow enough to hold a council each.
- **Cinderhollow** — a grove the Kindreds burned themselves three generations ago and will not discuss.
- **The Thrum** — the deep Wood, where Sibbeleth's fragments are densest. A low sound underfoot, felt in the teeth. Paths rearrange. Beasts speak single words.
- **The Unspoken Glade** — a perfect circle of colourless grass where a grove-village used to be. No sound carries. Nobody remembers its name, including the people who were born there. The first Hush the player sees.

**Settlements.** Low Tarn; Mosswake (large, Greenoath-loyal); Fen Hollow (leaning toward leaving); perhaps sixty smaller groves.

**Dungeons and their narrative purpose.**
| Dungeon | Purpose |
|---|---|
| *The Leaf-Road* | The cost of living with the Wood. Boss: the Leaf-Given Host, speaking in grandparents' voices. |
| *Low Tarn Deeps* (lakebed roots) | Why the Hart guards the village. Optional boss, spare-able. |
| *Cinderhollow* | Secret dungeon. The Kindreds once tried to cut a piece of the goddess out. |
| *The Nursery Grove* | Faction secret: the Wood *breeds* its people. Maedra's grafts. Druid personal revelation. |
| *The Thrum* | Regional climax. Boss: the Thousand-Leaf Choir. "It is under us. It reads us." |
| *The Unspoken Glade* | Not a combat dungeon at first. A lore space where the UI itself goes quiet. |

**Environmental storytelling motifs.** Cradle-boards hung in trees. Seed-pods shaped like sleeping infants. Carved warnings in Kindred knot-script that say *speak up, never down*. Animals moving in synchrony. In the Thrum, the same deer seen in three places.

**Enemy families.** Sibbel-kin; Briar-dead at the eastern edge where the two growths are fighting each other; the first Hushed around the Glade.

**Palette and mood.** Deep moss green, fox-rust, lake-black, shafts of blue-white mist-light; bioluminescent fungi in violet and pale jade. In the Glade: everything desaturates to bone-grey over about six seconds. Mood: *being looked at by something that has forgotten why.*

**Secrets.** At the forest's eastern edge the Briar and the Wood are visibly at war — thornwood strangling oaks, oaks splitting thornwood — the first hint that the Briar is not "nature". A tree on the Leaf-Road bears the face of Liath's grandmother and, briefly, will answer one question. Beneath the Moot of Hollows the roots of the nine trees do not go down. They stop, as if they dare not.

---

#### 3.4.3 The Saltwrit Mere

**Id:** `region.saltwrit_mere` · **Campaign:** Age I, chapter 6 · **Level band:** launch 30–42.

**What it is.** An inland sea 300 miles long, warm, tideless-yet-tidal (it rises and falls on no moon's schedule; the League says it *breathes*), ringed by the trading cities of the Saltwrit League. It is the dissolved body of the goddess Mereth Vey. The League drinks from it ceremonially, salts its fish with it, and sells what crystallises on its shores: **memory-salt**.

**Sub-zones.**
- **Port Vey, the Tallyhalls** — the banking and guild quarter. Marble counting-floors, brass scales, contracts displayed like art.
- **Port Vey, Lanternquay** — docks, fish-markets, memory-dens where sailors rent an hour of someone else's wedding.
- **The Drowned Quarter** — a third of the old city, sunk in the Mere's slow rise since the Thornwake. Rooftop walkways, flooded chapels, the Brine-drunk.
- **Brackwater Pans** — the salt-works: mile on mile of evaporation beds, each bed's salt carrying a different faint flavour of feeling.
- **The Weeping Stairs** — a flight of pre-Covenant steps descending into the water from a headland, worn by four thousand years of pilgrims and, on some mornings, wet from the wrong direction.
- **The Wife's Deep** — the Mere's central trench. No line has found bottom. Divers come up knowing things.
- **The Tally-Vault** — Corenza Marlo's private treasury beneath the Tallyhalls, flooded on purpose.

**Settlements.** Port Vey (capital, ~90,000 before the refugees); Brackwater; Scour's Landing (north-shore ore port); seven lesser charter-towns.

**Dungeons and their narrative purpose.**
| Dungeon | Purpose |
|---|---|
| *Lanternquay Memory-Dens* | Introduces memory as commodity. The player may buy back the memory of their own death (class-specific sequence). |
| *The Drowned Quarter* | The Mere is rising because the goddess is being *stirred*. Boss: Captain Tamsin Brine, the Undrowned. |
| *The Audit* (Tallyhalls) | A debt-collection engine holding a thousand sold lives. Boss: the Auditor of Tides. |
| *The Weeping Stairs* | Lore dungeon. Mereth Vey's last hours, played back in water. |
| *The Tally-Vault* | Regional climax. Boss: the Brimming. The gods can die, and one of them is in your cup. |

**Environmental storytelling motifs.** Scales. Ledgers. Cups. Two people on a quay speaking in unison, having shared a draught. Portraits with the faces scraped off and a price ticket in the frame — sold. Barnacles growing in the pattern of handwriting.

**Enemy families.** Brine-drunk; Tally-House enforcers and constructs; Thorn Vigil agents following Crayle's money.

**Palette and mood.** Verdigris, pearl, wet slate, lamp-gold on black water; memory-salt glows a soft rose-white. Mood: *a party at which nobody is sure whose evening they are having.*

**Secrets.** The Tally-Houses have been buying every memory of the Thornwake night they can find, on commission from a client who signs only with an open hand. The salt from one particular bed at Brackwater tastes of a goddess's grief and is not for sale. On the lowest Weeping Stair, legible only at the Mere's ebb: *THIRN*.

---

#### 3.4.4 The Glass Barrens of Kesh-Amaruth

**Id:** `region.glass_barrens` · **Campaign:** Age II · **Status:** Expansion 1.

**What it is.** A southern basin of fused sand and wind-carved glass where a river-kingdom of perhaps two million people ended in a single night in 611 YC. Every caravaneer in Ismere can tell you the name of its last king. Nobody alive can tell you the name of one other person who lived there. Their statues stand; the faces are intact; you cannot hold the faces in your mind once you look away.

**Sub-zones.**
- **The Cinder Steps** — the descent from the Auric Plateau: black terraces, abandoned Canopy waystations.
- **The Dry Amar** — the dead riverbed, a road of white salt between banks of green glass.
- **The Field of Blank Stelae** — ten thousand memorial stones, perfectly preserved, perfectly smooth.
- **Amaruth-the-Named** — the capital. Every surface carved, over and over, with one name.
- **The Vizier's Archive** — the royal record-house. The shelves are full. The scrolls are blank, except one hand's marginalia.
- **The Throne of One** — the palace heart, where Othmar Kesh is still, in a sense, reigning.

**Dungeons and their narrative purpose.** *The Cinder Steps* (the Canopy tried to bury this; why?); *The Field of Blank Stelae* (what total erasure-into-one-record feels like — and that it is neither Briar nor Hush but something made from both); *The Vizier's Archive* (the Witness was here; Reveal ladder step 3 support); *The Throne of One* (boss: the One Name; Chancellor Marr's plan to repeat the ritual with Veldrenn's refugees).

**Environmental storytelling motifs.** One name, everywhere. Family shrines with every nameplate reading *Othmar*. Glass that holds shadows of people in mid-gesture. A child's toy the player's journal refuses to describe.

**Enemy families.** The Nameless Court (a Kesh-specific family: remembered-but-unnamed, to be defined at Expansion 1 pre-production), Reliquary constructs from Canopy expeditions, Court-in-Exile agents.

**Palette and mood.** Bottle-green, bone-white, hard cobalt sky, sodium-yellow noon. Mood: *a monument with no visitors' book.*

**Secrets.** The ritual did not fail. It did exactly what the king asked. Whether he understood what he was asking is the region's central question (`BOSS_BIBLE.md`).

---

#### 3.4.5 Karrowmark

**Id:** `region.karrowmark` · **Campaign:** Age II (Ravager-heavy) · **Status:** Expansion 1.

**What it is.** The northern uplands: heather, peat, basalt, long valleys with a hall at the head of each. Home of the war-clans who, at the Red Supper, ate their god.

**Sub-zones.**
- **The Sheepgate Hills** — border country; cattle-raids, Veldrenn watchtowers now empty.
- **Harrowstead and the Red Moot** — the moot-ground: a natural amphitheatre around the Supper-Stone, a basalt table forty feet long, stained.
- **The Red Barrows** — burial mounds of the First Mouths. The dead inside are not entirely still; the Inheritance moves in them.
- **Saltgarth** — Thane Gorrim Harrow's hall, where the Salted Moot was held. The floor was sown with salt afterward, by the hosts, in shame or in spite.
- **Vosk's Fall** — the emptied valley of Clan Vosk. Cairns built by a stranger.
- **The Antlerfells** — the high north. Snow, standing stones, and something large that walks between the peaks when the Hunger is strong.

**Dungeons and their narrative purpose.** *Saltgarth* (boss: the Salt-Host; who paid for the massacre — the trail leads south to Marr); *The Red Barrows* (the Inheritance is a god reassembling himself through bloodlines); *The Supper-Stone* (boss: Vorga Redmaw; did Karrow order the Supper? — TX, argued, not answered).

**Environmental storytelling motifs.** Feast-tables. Empty places kept at them. Debt-knots hanging from rafters, one cord per unpaid death. Antlers nailed above doors, split for feud.

**Enemy families.** Red Moot; barrow-dead; Last Axe zealots (ambiguous — sometimes allies).

**Palette and mood.** Peat-black, heather-purple, rust, iron-grey sky, firelight. Mood: *a family argument four thousand years old.*

**Secrets.** Vara Harrow is alive. The cairns at Vosk's Fall were built by her.

---

#### 3.4.6 Aurenhold and the Auric Plateau

**Id:** `region.aurenhold` · **Campaign:** Age III · **Status:** Expansion 2.

**What it is.** The holy city of the Sevenfold Canopy, built on the high plateau where Aurenthal died. Seven great naves radiate from a central dome like boughs from a trunk. Under the dome is the god.

**Sub-zones.**
- **The Gilt Road and Pilgrim Terraces** — approach; hostels, relic-sellers, flagellants.
- **The Seven Naves** — one per Bough. The Nave of Vhal is kept dark and has the shortest queue.
- **The Lamp Courts** — the Lamplit's tribunals and prisons.
- **The Canonry** — the High Canon's palace; the Hierophant's austere rooms above it.
- **The Gilded Ossuary** — the reliquary-city under the dome: officially the tombs of saints.
- **The Marrow Stair** — the Reliquarists' working descent into Aurenthal's corpse.

**Dungeons and their narrative purpose.** *The Lamp Courts* (what the Church does to people who notice); *The Gilded Ossuary* (boss: the Marrow-Miner; miracles are mining); *The Marrow Stair / the Crown-Fruit's Husk* (regional climax; Father Emeric's discovery; Seraphine's argument that the lie is a kindness).

**Environmental storytelling motifs.** Gold leaf over cracks. Lamps: lit, guttering, dark. Reliquaries whose contents have been quietly replaced with painted wood. Scaffolding that has become permanent.

**Enemy families.** Reliquary constructs; the Lamplit; Canopy militant orders.

**Palette and mood.** Gold, ivory, candle-amber, incense-blue shadow; beneath, the dull honey-glow of a god's drying marrow. Mood: *a magnificent house whose owners know the roof is going.*

**Secrets.** The Covenant's original minutes are kept here. They are in a familiar hand.

---

#### 3.4.7 Vessarine, the City of Indices

**Id:** `region.vessarine` · **Campaign:** Age III (Necromancer-heavy) · **Status:** Expansion 2.

**What it is.** A scholar city-state at the Mere's southern outflow, built on and into a necropolis older than the Covenant. Its citizens are buried under the lecture halls where they taught, shelved by discipline.

**Sub-zones.** **Chair-row** (the colleges; a street of forty faculties); **the Stacks** (the great library, seven storeys up and nine down); **the Under-Index** (the catalogued necropolis); **the sealed Mortuary Faculty** (Isidore Kell's former chair; bricked up after his expulsion); **the Margins** (the canal slums where copyists and the Marginalia live); **the Grey Fever Pits** (mass graves of 1,172–73).

**Dungeons and their narrative purpose.** *The Under-Index* (the dead as a filing system — and files with pages *worn*); *The Mortuary Faculty* (Isidore's personal dungeon; what he raised and from what); *The Rubric* (the Marginalia's hidden scriptorium; *The Same Hand* culminates); *The Grey Fever Pits* (why Linnet's record was already thin: TX-adjacent, see `CHARACTER_BIBLE.md`).

**Motifs.** Footnotes carved on tombs. Catalogue numbers on everything, including people's doors. Chained books. Erasures.

**Enemy families.** Read-dead (student experiments), Lectorate proctors, Lamplit infiltrators, the Hushed (late).

**Palette and mood.** Parchment, ink-blue, canal-green, brass. Mood: *an argument conducted in whispers.*

**Secrets.** One shelf-mark in the Stacks has been reassigned every century. Whatever was on it, the catalogue has forgotten on purpose.

---

#### 3.4.8 Kharn Dorrach

**Id:** `region.kharn_dorrach` · **Campaign:** Age IV · **Status:** Expansion 3.

**What it is.** A mountain that is the body of a god. The delvers live in him: halls in the ribs, forges at the heart, mines following the long bones down.

**Sub-zones.** **The Gate of Hands** (entrance; every delver's handprint pressed in the stone on coming of age); **the Ribs** (habitation halls); **the Nine Anvils** (guild-forges around the Heartforge); **the Long Bone Roads** (mines); **the Sealworks** (the engineered bulkheads below); **the Silent Gallery** (the Hush-well found in 985 YC); **the Promise Door** (a door in Dorrach's skull that no delver will open and no delver can say why).

**Dungeons and their narrative purpose.** *The Sealworks* (the seals are failing; the Anvils have known for a generation); *The Silent Gallery* (the Hush from inside: the game's mechanical expression of erasure — vanishing UI, enemies without names); *The Promise Door* (TX: what Dorrach asked. Do not open without a continuity amendment).

**Motifs.** Handprints. Hammers hung up and never taken down. Lists of names with gaps where the Hush has taken someone, and the neighbours' names carved wider to hide the gap.

**Enemy families.** The Hushed and Hollows; unsealed mine-things; Last Axe hardliners.

**Palette and mood.** Forge-orange, slate, verdigris bronze; in the Gallery, a flat pale nothing. Mood: *a watch kept so long that nobody remembers what for.*

**Secrets.** The Wrought — the stone-touched — are less erasable than other people. The Anvils have been quietly posting them on the seals for two hundred years.

---

#### 3.4.9 The Underroot

**Id:** `region.underroot` · **Campaign:** Age V · **Status:** Expansion 4. **Direction only.**

Below every region: the Rootways, where roots are roads; the Heartwood Shore, where the Grain can be *seen*, as light in wood, each mote a life; and the Kernel. Do not author detail here until Age IV is in production. Constraints for anything that foreshadows it: it is warm; it is quiet in a way that is the opposite of the Hush (full, not empty); and it is very, very glad to see you.

---

## 4. Civilizations

Each entry follows the same fourteen headings. Relations use a five-step scale: *hostile, cold, wary, cordial, allied*.

### 4.1 The Kingdom of Veldrenn

1. **Geography.** The temperate heartland: the Alder valley, the Crownlands (now the Briarmarch), and four surviving marches — Eastmarch (Emberwick, Hallowmere), Southmarch (the Gilt Road), Westmarch (the Hedge), Northmarch (the Sheepgate).
2. **Founding history.** Founded in Year 0 by Edrec Aldervane. *Public account (T2):* the last and most faithful captain of Aurenthal, anointed by the god as he ascended. *Truth (T0):* Edrec killed Aurenthal at the Crownfall and received his kingdom under the Godless Covenant. The dynasty's extraordinary fertility dates from c. 30 YC, when the Root-Tithe began.
3. **Political system.** Hereditary monarchy under House Aldervane. Four marcher lords hold their lands by sworn clause. A Chancellor runs the writ-office. The Oaken Vigil answers to the Crown alone.
4. **Religion.** Orthodox Sevenfold Canopy, with a pronounced cult of Aurenthal as Crown-Fruit and of **Saint Edrec**. Kings are crowned with a living oak circlet.
5. **Cultural traditions.** *Oath-taking* governs everything: marriages, apprenticeships and land grants are sworn in three clauses before a witness. *Hedge-laying* is a civic art and an annual competition. The **Tithe-Feast** at autumn's end gives a tenth of the harvest to Crown and Church — and, unknown to nearly all, coincided with the other tithe.
6. **Language characteristics.** *Veld*, the common tongue of central Ismere and the game's default voice. Plain, concrete, fond of paired words ("hearth and hedge", "word and ward"). Naming: Anglo-Brythonic given names (Maelis, Aldric, Iselde, Tobren, Edmund, Wymond); surnames from place or trade (Corvane, Crayle, Penn, Marsh). Knights take *Ser* regardless of sex. Sample idiom: *"By clause and by blood"* (I swear); *"He's laid his hedge crooked"* (he has broken faith); *"Open-handed"* (generous — and, in Vigil cant, *marked for the tithe*).
7. **Military structure.** Marcher levies raised by clause; a small royal host; and the Oaken Vigil — some six hundred sworn knights in Rings of twelve under a Vigil-Marshal, with an Inner Ring who alone knew the order's true charge.
8. **Economy.** Grain, wool, orchard fruit, timber. Before the Thornwake, Veldrenn fed half of Ismere. That is now everyone's problem.
9. **Social hierarchy.** Crown → marcher lords → the sworn (knights, reeves, clerks) → freeholders → bound tenants. Oath-breakers ("the unclaused") are legally nobody.
10. **Important historical figures.** Edrec Aldervane, the Anointed (r. 0–41). **Ser Osmund Hale**, first Vigil-Marshal, who drafted the three clauses. **Queen Maud the Hedge-Layer** (r. 204–251), who built the march system and Maudlin Hedge. **Aldric II the Fruitful** (r. 512–560), under whom the Tithe doubled. Aldric IV, the Rooted King (r. 1,159–1,186).
11. **Internal conflicts.** Marcher lords versus the writ-office. The Vigil's Inner Ring versus its ignorant, honourable majority. Since the fall: legitimists around Iselde versus pragmatists around Chancellor Marr versus marcher lords who see no reason to kneel to a court with no capital.
12. **Current political situation.** The capital and Crownlands are lost. Princess-Regent Iselde Aldervane holds court at Hallowmere Keep, believing her son dead. The Vigil has gone over to the Briar under Edmund Crayle. Refugees crowd the Eastmarch.
13. **Relations.** Canopic See: *allied* in form, *wary* in fact (the See wants the Under-Vault's secret kept and is not sure Iselde knows it). Karrowmark: *hostile* since the Thaneswar. Kindreds: *cold* (old boundary quarrels). Saltwrit League: *cordial* and deeply in debt. Vessarine: *cordial*. Kharn Dorrach: *cordial*, distant.
14. **Design note.** Veldrenn is the player's first frame for "normal". Everything it considered ordinary — oaths, feasts, open hands — should curdle in retrospect.

### 4.2 The Canopic See

1. **Geography.** The Auric Plateau and the city of Aurenhold; scattered church lands ("glebe") across every Covenant realm.
2. **Founding history.** Raised from Year 0 over the place of the Crownfall. *Public:* the site of Aurenthal's Ascension. *Truth:* his grave, and his quarry.
3. **Political system.** Theocracy. A High Canon elected for life by the seven Bough-Primates. In the present reign of the aged Aubert IX, the Hierophant — keeper of doctrine — governs.
4. **Religion.** It *is* the religion. Seven Boughs, one per Firstfruit, each an order with its own work: Crown (governance), Tide (almoners, hospitals), Stone (builders), Leaf (rural parishes), Red (militant), Loom (scribes, archives), and the Last Bough of Vhal (the dead, burial). See `FACTIONS_AND_RELIGIONS.md`.
5. **Cultural traditions.** The **Seven Lamps**: every chapel keeps one lit per god. The lamps are fuelled with a consecrated oil whose brightness has declined for four centuries (it is cut with Aurenthal's rendered marrow; the cut is running out). Pilgrimage up the Gilt Road. Relic-kissing. Public confession by ledger.
6. **Language characteristics.** *High Canopic* for liturgy — sonorous, Gallo-Latin in sound, heavy with vegetal metaphor — and Veld for everything else. Naming: baptismal names in the ecclesiastical palette (Seraphine, Emeric, Benedek, Clothilde, Aubert); regnal numbers for High Canons. Sample liturgy: *"Sub ramo, in lumine"* ("Beneath the bough, in the light" — the standard blessing, clipped by laity to *"Bough and light"*). *"Rise as sap"* (said of the dying).
7. **Military structure.** The Red Bough's militant orders (perhaps three thousand); the Lamplit (inquisitors, a few hundred, feared far beyond their number); hired Saltwrit companies.
8. **Economy.** Tithes, pilgrim trade, relic licensing, and the monopoly on miracle — healing, blessing of fields — which is a mined, finite, dwindling resource.
9. **Social hierarchy.** High Canon → Hierophant and Primates → canons and prelates → parish clergy → lay brothers. Outside the count: the Reliquarists, who appear in no public roll.
10. **Important historical figures.** **Aubert I the Lampbearer**, first High Canon. **Odile Marchand, the Lamp-Breaker**, who in 702 preached that the lamps were dimming because the gods were gone, and began the Schism of Lamps; burned 711; her followers suppressed by 742. Hierophant Seraphine Vauclaire.
11. **Internal conflicts.** Reliquarists who know versus clergy who believe. The Lamplit's growing autonomy. A quiet Marchandist remnant among rural priests.
12. **Current political situation.** Publicly: the Thornwake is a test of faith. Privately: yields from the Marrow Stair are a tenth of what they were a century ago, and the Hierophant is deciding what a church does when its god runs out.
13. **Relations.** Veldrenn: *allied/wary*. Karrowmark: *cold* (heterodox god-eaters, tolerated). Kindreds: *cold*. Saltwrit: *wary* (the Tidal Rite is a heresy with a navy). Vessarine: *wary*. Kharn Dorrach: *cordial*. Thornwake Communion, Quietists, Last Axe: *hostile*.
14. **Design note.** Do not write the Church as stupid or uniformly corrupt. Its hospitals are real. Its comfort is real. Its central fact is false. Father Emeric is its best face.

### 4.3 The Thanedoms of Karrowmark

1. **Geography.** The northern uplands from the Sheepgate to the Antlerfells; one valley, one clan, one hall.
2. **Founding history.** The war-clans were Karrow's own people. In −212 BYC, at the Supper-Stone, they killed and ate him. *Their account (T2):* he commanded it, so that he would never be taken by southerners and so that his strength would stay in his people. Whether he did is TX.
3. **Political system.** Each clan under a thane; thanes meet at the Red Moot and raise a High Thane by acclamation, who lasts as long as they can hold the moot. **Feast-law** is the constitution: who has eaten under your roof cannot be harmed under it. The Salted Moot broke the one law everyone kept.
4. **Religion.** No priests. Karrow is not worshipped; he is *inherited*. The Red Supper is re-enacted yearly with a bull. Elders called **Carvers** keep the lineages and judge who carries how much of the god.
5. **Cultural traditions.** Blood-debt, tallied in **debt-knots** (a cord per death, hung in the hall until paid). Fostering children between clans as living treaties. Boasting contests with strict rules of evidence. A horror of waste: of food, of words, of the dead.
6. **Language characteristics.** *Karrish*: short words, hard stops, few adjectives. Speech is blunt and understatement is the high style. Naming: one- or two-syllable given names (Dregan, Vorga, Gorrim, Vara, Skarn); clan-name after; earned by-names (Redmaw, Bitterhand, *the Oathless*). Sample words: *kell* (hall, hearth-right), *vosk* (winter-wolf), *harrow* (to break ground; also the river). Sample phrases: *"I have eaten here"* (I invoke guest-right); *"Knot it"* (I will remember this against you); *"He feasts alone"* (he is without honour).
7. **Military structure.** Every adult fights. Hearth-bands of twenty to sixty sworn to a thane; **Reds** — those in whom the Inheritance runs strong — as shock fighters, feared by their own side.
8. **Economy.** Cattle, wool, iron-trade along the Iron Trod, raiding. Poor in coin, rich in obligation.
9. **Social hierarchy.** Thane → hearth-band → free kin → fosterlings and hostages → the knotted (debtors). Carvers stand outside it. Status follows the strength of the Inheritance more than birth, which makes bastardy matter less than in the south and makes Dregan's unknown blood invisible.
10. **Important historical figures.** **Ketta First-Mouth**, who took the first bite and founded the Moot. **Thane Brak Two-Halls**, who first raided over the Sheepgate (c. 90 YC). Gorrim Harrow, the Salt-Host. Vorga Redmaw.
11. **Internal conflicts.** The Thaneswar's unpaid knots. Clans appalled by the Salted Moot versus clans who profited. Vorga's project — deliberately concentrating the Inheritance — versus Carvers who fear what assembles.
12. **Current political situation.** Vorga Redmaw holds the Moot by fear and by results. The Last Axe recruits among the grieving. The Hunger is stronger every season, and the cattle have begun to refuse the high pastures.
13. **Relations.** Veldrenn: *hostile*. Canopic See: *cold*. Kindreds: *wary* (old respect between two peoples who know what gods are like). Saltwrit: *cordial* (mercenary contracts). Vessarine: *cold*. Kharn Dorrach: *cordial* (iron).
14. **Design note.** Not barbarians. Karrowmark has the most rigorous law in Ismere; it is simply written in obligations and not on paper.

### 4.4 The Free Lectorate of Vessarine

1. **Geography.** One city and a narrow hinterland at the Mere's southern outflow.
2. **Founding history.** Founded 118 YC by **Ottoline Verge, the First Indexer**, and forty scholars expelled from Aurenhold for cataloguing discrepancies between relic inventories. They settled in a pre-Covenant necropolis because nobody else wanted it and because the tombs were dry.
3. **Political system.** A republic of faculties. Each college elects a **Chair**; the Chairs sit in council under an elected **Provost**. Citizenship is by matriculation, not birth.
4. **Religion.** Officially none; privately everything. The city licenses all faiths as "schools of opinion" and taxes them equally. Its real creed is the **Index**: that what is catalogued is safe. (An unconscious echo of Tessaly — and, worse, of the Kernel.)
5. **Cultural traditions.** Burial by discipline beneath one's own faculty. Disputation as public sport. **The Footnote**: a citizen may legally append a dissent to any public record, and it must be preserved. Expulsion — erasure from the rolls — is the gravest penalty, and the city does not appreciate how apt that is.
6. **Language characteristics.** *Lectoral Veld*: the common tongue with learned borrowings and compulsive qualification. Naming: Latinate given name plus clipped surname (Isidore Kell, Perpetua Sorn, Hesper Lune, Linnet Kell); titles before names (Lector, Chair, Provost). Sample phrases: *"Cite it"* (prove it); *"Marginal"* (suspect; also, quietly, *one of us*); *"He has been shelved"* (he is dead); *"So noted"* (I disagree and will remember).
7. **Military structure.** Almost none: a proctors' watch, a canal militia, and long contracts with Saltwrit companies. Its defence is being useful to everyone.
8. **Economy.** Fees, copying, law, medicine, cartography, arbitration between powers.
9. **Social hierarchy.** Provost → Chairs → Lectors → matriculated citizens → copyists and servants of the Margins, who do the work and cannot vote.
10. **Important historical figures.** Ottoline Verge. **Lector Cassian Morrow**, author (c. 840) of *On the Wear of Records*, the first work to observe that the long-dead are harder to read than the recently dead; censured. Isidore Kell.
11. **Internal conflicts.** Faculties against each other. The Margins against the Chairs. The Lectorate's public denial of the Marginalia, half of whose members hold Chairs.
12. **Current political situation.** Declared neutrality. Refugee scholars from Veldrenn. The Mortuary Faculty remains bricked up, and something inside has been heard turning pages.
13. **Relations.** Veldrenn: *cordial*. Canopic See: *wary*. Karrowmark: *cold*. Kindreds: *cordial* (botanists). Saltwrit: *allied* (commerce, defence). Kharn Dorrach: *cordial*.
14. **Design note.** Vessarine is where the player goes to have things explained, and should learn that explanation is also a way of not looking.

### 4.5 The Kindreds of the Sibbelwood

1. **Geography.** The whole Sibbelwood; no borders, only depth.
2. **Founding history.** *Their account (T2):* they were the first people, woken by the Thousand-Leaf, and when she grew tired she lay down and became the Wood, and they stayed to keep her company. *Truth (T0):* Sibbeleth shattered herself to hide from the roots, and the Kindreds are the people she kept close — and tends, grafts and culls — in her confusion.
3. **Political system.** Each grove under a **Grove-Mother** (the office, not the sex, though most are women), chosen by the grove's oldest tree by a rite outsiders are not shown. Grove-Mothers meet at the Moot of Hollows. Decisions bind only those who were present.
4. **Religion.** Not worship; cohabitation. The Wood is addressed as a difficult, beloved elder. **Moss-Speakers** practise Greenspeech — *upward only*. **Leaf-giving**: at the end of life one walks the Leaf-Road and is taken in. The dead are in the trees, and the trees are consulted.
5. **Cultural traditions.** Nothing is owned that cannot be carried. Children are named twice: a milk-name at birth, a true name when a tree "answers" them. Songs have no fixed words. The gravest taboo is Rootspeech; the second is fire in the deep Wood.
6. **Language characteristics.** *Kindred-speech*: liquid, vowel-rich, with a formal register that has no word for "I" (one says "this leaf"). Naming: soft given names (Liath, Maedra, Hale, Senna) plus a grove-surname compounded from the land (Fenmoor, Hollowroot, Mosswake, Thornless). Sample phrases: *"Speak up"* (go well; literally *speak toward the leaves*); *"The Wood has you"* (condolence, and threat); *"Lightly"* (thank you — a gift should sit lightly); *"She is turning over"* (the weather, or the goddess, is changing).
7. **Military structure.** None formal. **Greenoath** rangers; the forest itself. Invading armies have historically failed to arrive.
8. **Economy.** Sufficiency. Trade in herbs, dyes, fungus-silk, honey, bows. No coin within the Wood.
9. **Social hierarchy.** Flat within a grove; age commands respect; Moss-Speakers are heeded and a little avoided.
10. **Important historical figures.** **Aune First-Answered**, legendary first Moss-Speaker. **Grove-Mother Isolt Ashdown** of Cinderhollow, who three generations ago did the thing nobody discusses. Maedra Hollowroot. Hale Thornless.
11. **Internal conflicts.** The Greenoath (preserve the Wood at any price to its people) versus the Leavers around Hale Thornless (the Wood is sick; we are its livestock; go). The quiet horror, among a few Grove-Mothers, of knowing how many children are grafts.
12. **Current political situation.** Groves are falling silent — some to Briar at the eastern edge, some to Hush, some because the Wood has closed over them. The Moot cannot agree whether the Wood is under attack or having a nightmare.
13. **Relations.** Veldrenn: *cold*. Canopic See: *cold*. Karrowmark: *wary*. Saltwrit: *cordial*. Vessarine: *cordial*. Kharn Dorrach: *wary* (axes, furnaces).
14. **Design note.** No noble savages, no wise elves. The Kindreds are pragmatic people in an abusive relationship with a landscape.

### 4.6 The Saltwrit League

1. **Geography.** The shores and islands of the Mere; nine charter-cities, chief of them Port Vey.
2. **Founding history.** Fishing towns that had always drunk "the Wife's water" confederated in 260 YC under **Bettina Scour**, who wrote the first Charter — and sealed it by having every signatory drink from one cup and so share, for a night, each other's intentions. Nobody cheated. The method caught on.
3. **Political system.** Merchant republic. Power sits with the **Tally-Houses** (chartered banking-guilds). They elect a Tallymaster or Tallymistress for seven years. Citizens vote by weight of stake.
4. **Religion.** **The Tidal Rite.** Mereth Vey did not ascend; she *stayed*, as water, out of mercy. To drink is communion. The Canopy calls this heresy and buys League ships anyway. *Truth:* almost exactly right, minus the mercy — she dissolved to avoid being butchered and mined.
5. **Cultural traditions.** **Writ-drinking**: contracts sealed with a shared draught, each party briefly holding the other's memory of agreeing. **Memory-salt** as gift, dowry, inheritance and vice. Funerals by water. A social dread of being *brimmed* — holding so many others' memories that one's own are crowded out.
6. **Language characteristics.** *Saltwrit cant*: Veld with a rolling coastal accent, commercial precision and maritime slang. Naming: Italo-Cornish palette (Corenza Marlo, Tamsin Brine, Piero Lank, Bettina Scour); titles of office (Factor, Bosun, Notary). Sample phrases: *"On the water"* (I swear — the binding oath); *"Dry"* (untrustworthy; one who will not drink on a deal); *"What's it weigh?"* (what does it cost); *"She's brimming"* (she is not herself).
7. **Military structure.** A professional navy of war-galleys; chartered mercenary companies for hire across Ismere; Tally-House enforcers for debts.
8. **Economy.** Banking, shipping, salt, fish, mercenaries and memory. The richest state in Ismere, and since the Thornwake the creditor of nearly everyone.
9. **Social hierarchy.** By stake. House principals → factors → chartered masters and captains → free hands → the indentured, who may have sold years of their own memory as collateral.
10. **Important historical figures.** Bettina Scour. **Tallymaster Jago Penrose**, who in 890 first licensed the sale of memory between strangers. Corenza Marlo.
11. **Internal conflicts.** Old Houses versus new money. Devout Tidal Rite families who think selling memory is selling the goddess. Abolitionists against memory-indenture.
12. **Current political situation.** Record profits. The Mere is rising. The Tallymistress has drunk so many lives that her signature changes hand mid-word, and the Houses are pretending not to notice.
13. **Relations.** Veldrenn: *cordial* (creditor). Canopic See: *wary*. Karrowmark: *cordial*. Kindreds: *cordial*. Vessarine: *allied*. Kharn Dorrach: *cordial* (ore).
14. **Design note.** The League is not villainous for being commercial. It is the one culture that treats memory as *belonging to people*, which makes it, accidentally, the Kernel's first real competitor.

### 4.7 The Deepholds of Kharn Dorrach

1. **Geography.** The Dorrach Range in the north-east; one great hold and its mines.
2. **Founding history.** In −140 BYC the god Dorrach let his own delvers kill him, in exchange for a promise. They kept the body, moved in, and — over a thousand years — forgot the promise. (TX.)
3. **Political system.** Guild meritocracy. Nine **Anvils** (Ore, Stone, Iron, Bronze, Seal, Lamp, Bread, Record, and the Ninth, which is *Watch*). Each elects a Master by masterwork; the Masters choose a **Forge-Regent**. Regent, not ruler: the seat is held "until he wakes", a formula nobody examines.
4. **Religion.** They do not worship Dorrach; they *maintain* him. Their rites are inspections. The dead are walled into worked-out galleries with their tools. An old strand of feeling — never doctrine — holds that the mountain is patient and is owed.
5. **Cultural traditions.** The **handprint** at the Gate on coming of age. Masterwork as the only route to standing. Silence at the forge. **The Count**: every shift is counted in and out by name, a habit older than its reason; since 985 the reason is known to the Ninth Anvil.
6. **Language characteristics.** *Dorrish*: low, even, exact; verbs of making for everything ("I'll forge that thought"). Naming: plain craft-names (Ulla, Hod, Orm, Sela) plus family name plus guild ("Ulla Brannoch of the Third Anvil"). Sample phrases: *"Sound"* (good, true — as struck metal); *"Count me"* (I am present; trust me); *"It rings wrong"* (something is hidden); *"Until he wakes"* (formal farewell).
7. **Military structure.** Guild shield-companies; siege-engineers without equal; the **Seal-Watch** of the Ninth Anvil, disproportionately Wrought.
8. **Economy.** Metal, arms, engineering, masonry. Sells to everyone, including both sides.
9. **Social hierarchy.** Masters → journeymen → apprentices → the uncounted (outsiders). The **Wrought** — stone-touched by generations inside the god: grey-veined skin, slow pulse, heavy bones — are honoured in principle, used in practice.
10. **Important historical figures.** **Orm Halloran of the First Anvil**, who struck the Bargain and the killing blow. **Sela Karst of the Fifth Anvil**, who found and sealed the Silent Gallery in 985 and would never afterward say her children's names aloud. Ulla Brannoch. Bodrek Gant, who left.
11. **Internal conflicts.** Keep the seals and the secret (the Regent) versus tell the surface (younger Masters) versus cut the root of the problem (the Last Axe). The Wrought's slow realisation of why they are always posted below.
12. **Current political situation.** The seals are failing. The Count has gaps. The hold has closed its lower gates and its mouth.
13. **Relations.** Veldrenn: *cordial*. Canopic See: *cordial*. Karrowmark: *cordial*. Kindreds: *wary*. Saltwrit: *cordial*. Vessarine: *cordial*. The delvers' diplomacy is to be owed money by everyone and explanations by no one.
14. **Design note.** Age IV content. Until then Kharn Dorrach should appear only as traded goods, tight-lipped envoys, and one Last Axe recruiter.

### 4.8 Lost: Old Ysmar

1. **Geography.** All of Ismere at its height; most scholars place its capital, **the Throne-Garden**, on the Auric Plateau where Aurenhold now stands.
2. **Founding.** Rose early in the Age of Crowns as the mortal administration of the gods' rule.
3. **Political system.** **Stewards** — mortal governors appointed by, and answerable in person to, a Firstfruit.
4. **Religion.** None was needed. The gods were down the road.
5. **Cultural traditions.** Record-keeping as devotion (Tessaly's Great Index). Monumental building. Gardens as architecture.
6. **Language.** *Old Ysmaric*: a glyphic script in which each sign is a stylised leaf, bud or thorn. Read bottom to top, "as sap rises". Surviving on ruins everywhere; Vessarine can read perhaps two-thirds. Sample glyph-words (transliterated): *thirn* (thorn; the Tree), *ael* (to rise; to live), *vesh* (to be written; to be real). Content rule: Ysmaric inscriptions are always short and concrete.
7. **Military.** The gods' hosts; mortals were auxiliaries until the Fellwar taught them otherwise.
8. **Economy.** Tribute in kind, redistributed by Index.
9. **Hierarchy.** Firstfruit → stewards → scribes → everyone.
10. **Figures.** **Ioveth, the Last Steward**, who opened the Throne-Garden's gates to Edrec — hero or traitor depending on the account.
11. **Internal conflicts.** Between stewardships as their gods quarrelled; between those who could read and those who were merely recorded.
12. **Present.** Ruins, roads, the glyphs, and the administrative habits every successor state inherited.
13. **Relations.** Every living civilization claims descent from it and blames it.
14. **Design note.** Ysmaric ruins are the game's "ancient layer" in every region. They predate the lie and so are the most honest surfaces in the world.

### 4.9 Lost: Kesh-Amaruth, the Kingdom of One Name

1. **Geography.** The southern basin along the river Amar — once green, now the Glass Barrens.
2. **Founding.** Older than the Covenant by its own (lost) reckoning; never party to it.
3. **Political system.** Sacred monarchy. The king was *the Named*: he alone held a public name, and his subjects' names were legally his to keep.
4. **Religion.** A cult of the name. To be spoken of after death was the only afterlife worth having — a doctrine closer to T0 than anything the Canopy teaches.
5. **Cultural traditions.** Stelae for every citizen. Professional rememberers. Doubled names (a spoken and a kept name).
6. **Language.** *Keshite*: sibilant, with doubling for emphasis and honour. Surviving text is almost entirely one name. Sample: *Othmar Kesh* (the king); *amar* (river; continuance); *kesh-kesh* (truly named; noble).
7. **Military.** Chariot nobility, river fleets. All unremembered.
8. **Economy.** River agriculture, glass, dyes. Its glassware still turns up; makers' marks are illegible to the mind.
9. **Hierarchy.** The Named → the kept-named (nobles) → the spoken → the unspoken.
10. **Figures.** Othmar Kesh. **Sesheth Amar**, a queen some generations earlier, known only because Othmar's own inscriptions name her as ancestor. The Vizier of Records — an office, a robe, and a hand.
11. **Internal conflicts.** Unknown. That is the point.
12. **Present.** Ended in one night, 611 YC. Two million people, one remembered.
13. **Relations.** The Canopy forbade travel there for three centuries. Chancellor Marr has not been deterred.
14. **Design note.** Kesh is the proof-of-concept for the story's central horror: preservation and erasure can be the same act.

---

## 5. Peoples and daily life

### 5.1 Who lives in Ismere

Everyone in Ismere is human. Difference comes from what people live *on*: the **Wrought** of Kharn Dorrach are grey-veined and slow-pulsed from generations inside a god; **Reds** of Karrowmark run hot, heal fast and are always hungry; old Saltwrit families have a pearly cast to the eye and dream in other people's voices; some Kindred children are born with green at the nail-beds. None of this is a "race" in rules terms. All of it is a clue.

### 5.2 Food

- **Veldrenn:** bread, hard cheese, orchard cider, pottage, hedge-fruit preserves. Since the Thornwake nobody trusts apples.
- **Canopic:** lenten fare in public; honey-cakes shaped like leaves on feast days.
- **Karrowmark:** beef, blood-pudding, barley beer, smoked everything. Meals are legal events.
- **Vessarine:** canal eel, pickles, strong tea drunk standing up while arguing.
- **Kindreds:** mushrooms, nut-flour flatbread, venison (with apology), fermented sap.
- **Saltwrit:** fish every way, citrus, sweet wine; a pinch of memory-salt at weddings.
- **Kharn Dorrach:** dense dark bread from the Seventh Anvil, root-cellar vegetables, goat, mineral beer.

### 5.3 Death rites

Death is the centre of this world; how each people handles it should always be shown.

| People | Rite | What they believe happens | What a Necromancer notices |
|---|---|---|---|
| Veldrenn / Canopy | Burial in earth, an acorn in the hand; "Rise as sap." | The soul rises to the Canopy Above. | The record descends, intact. For now. |
| Karrowmark | Feast of the dead; a portion set aside; barrow burial for thanes. | Strength returns to the clan. | The Red dead are hard to read. Something else has a prior claim. |
| Vessarine | Shelved under one's faculty with a catalogue number. | Officially nothing; unofficially, "the Index remembers". | Old shelves read thin. |
| Kindreds | Leaf-giving on the Leaf-Road. | One joins the Wood. | They do not reach the Grain at all. The Wood keeps them. |
| Saltwrit | Given to the Mere. | The Wife takes them into her mercy. | They are *in solution*. Readable by anyone with a cup. |
| Kharn Dorrach | Walled into worked galleries with their tools. | They are added to the mountain. | Near the seals, there is nobody to read. |

The Unrooted have no rite. That absence should ache: they attend other people's funerals with something like envy.

### 5.4 Calendar and festivals

A year is a **Ring** of 364 days plus **Ring-Night**, the uncounted night when the old ring closes. Four seasons of 91 days: **Budding** (spring), **Leafing** (summer), **Fruiting** (autumn), **Baring** (winter). Each season has three moons (First, Mid, Last — "Mid Leafing"). Weeks have seven days, one per Bough: **Crownday, Tideday, Stoneday, Leafday, Redday, Loomday, Lastday**.

| Festival | When | Who | What |
|---|---|---|---|
| Ring-Night | between Baring and Budding | All | No fires lit, no names spoken aloud until dawn. Older than every religion. |
| First Leaf | 1st of Budding | Canopy lands | Blessing of seed; lamps relit. |
| The Count | Mid Budding | Kharn Dorrach | Every delver's name read aloud at the Gate. |
| Tide-Vigil | Mid Leafing | Saltwrit | A night afloat; lanterns set on the water for the dead. |
| The Disputation | Last Leafing | Vessarine | Public argument, prizes, riots. |
| The Red Supper | Mid Fruiting | Karrowmark | The bull, the stone, the Moot. |
| **The Tithe-Feast** | last night of Fruiting | Veldrenn, Canopy | A tenth of the harvest given. **The Thornwake fell on this night in 1,186.** Survivors now call the date **Wake-Night** and do not feast. |
| Leaf-Fall | early Baring | Kindreds | Remembrance walk on the Leaf-Road. |

### 5.5 Currency

Covenant coinage, struck in Veldrenn and Aurenhold and accepted everywhere: the copper **leaf**, the silver **bough** (12 leaves), the gold **crown** (20 boughs). The League issues paper **tallies** redeemable at any Tally-House, and trades **memory-salt** by the grain-weight as a high-value store of worth. Karrowmark reckons in cattle and knots; the Kindreds do not use money among themselves; Kharn Dorrach stamps trade-bars. *(Game currencies map onto these; final naming is a systems decision recorded in `MASTER_DESIGN_DOCUMENT.md`. Item and vendor text should speak of leaves, boughs and crowns.)*

### 5.6 Law

- **Veldrenn:** clause-law. Wrongs are breaches of sworn terms; the penalty for the worst is being declared *unclaused*.
- **Canopic:** canon courts; the Lamplit try heresy in closed session.
- **Karrowmark:** feast-law and blood-debt, judged at moot by Carvers.
- **Vessarine:** written, adversarial, appealable forever.
- **Kindreds:** shunning; in the last resort, being walked to the Eaves and told the Wood does not know you.
- **Saltwrit:** contract. The court drinks the disputed memory.
- **Kharn Dorrach:** guild tribunal; penalties in labour; exile is *uncounting*.

Note the pattern: every culture's ultimate sanction is a form of **being un-remembered**. This is not coincidence and nobody in-world has remarked on it.

### 5.7 How ordinary people talk

Writers: use these registers for ambient dialogue ("barks"), rumours and vendor chatter.

**About the Tree.** Mostly not at all, as one does not discuss the sky. Oaths: *"Root and bough!"* (mild), *"Mother's sap!"* (stronger). Comfort: *"She holds what she's grown."* Since the Thornwake a new, lowered-voice usage: *"...if She's still Herself."*

**About the Briar.** Veldrenn refugees: *"the Thorn"*, *"the Taking"*, *"it came up through the floor."* They say people were *taken*, never *killed*, because they have seen them still standing. Canopy clergy: *"the Blight"*, *"the Trial."* The Communion: *"the Gathering-In"*, *"the Mother's hands."* Kindreds: *"the Red Growth"* — and, tellingly, *"not ours."* Typical lines: *"My brother's in the east field. I can see him from the wall. He waves."* / *"Don't eat anything that's fruiting out of season."*

**About the Hush.** Few have a word. Those who do say *"the pale"*, *"the quiet places"*, *"where it's gone thin."* People mostly speak around it: *"There was a village up that road. I think. Was there?"* The characteristic Hush utterance is a sentence that loses its subject. Delvers of the Ninth Anvil say *"the Uncount."*

**About the Unrooted.** *"Graveless"*, *"come-backs"*, *"the unkept"*; cruelly, *"leftovers."* The Wakeful say *"our Unrooted"* with gruff pride. Priests say *"the Unreceived."* Children dare each other to touch one. Typical lines: *"No offence, but would you stand downwind of the baby?"* / *"You look like someone I used to — no. Sorry. Gone."* / *"They say you lot can't die. Must be nice." "It isn't."*

---

## 6. Bestiary overview

Detail, stat intent and named individuals: `BOSS_BIBLE.md`. Each family below has an **origin** (which force made it), a **tell** (how the player reads it at a glance), a **behavioural signature** (what fighting it should feel like) and a **pity** (the human fact that should surface in item text or death animations).

### 6.1 Briar-dead — *origin: the Briar*

People and animals taken by thornwood and *kept*. Tell: vivid colour, flowering wounds, red sap, a faint hum. Signature: persistent, rooted, territorial — they hold ground and punish standing still.
- **Pricklings** — the recently taken; fast, fragile, still wearing their feast-day clothes. Swarm.
- **Thornhusks** — fully overgrown; slow, armoured in bark, burst into briar patches on death.
- **Briar-hounds** — dogs, wolves, once a pet. Pack flankers. They still come to a whistle.
- **Tithe-bearers** — huge, bent, carrying baskets or cart-beds of the gathered; they collect fallen allies and carry them back to the root. Kill the bearer or the dead return.
- *Pity:* they are recorded. A Necromancer can read them. They are, by the world's own theology, saved.

### 6.2 The Thorn Vigil — *origin: human choice, Briar-blessed*

Knights of the Oaken Vigil who kept their oaths past the point of sense. Tell: oak-and-open-hand heraldry, thorn growing *through* plate in orderly, almost heraldic patterns. Signature: disciplined formations, shield-walls, telegraphed but punishing oath-techniques that mirror the Warden's own kit. *Pity:* most of them never knew what the order was for and are still trying to do their duty.

### 6.3 Thornwake Communion — *origin: human choice*

Ordinary people who walked into the thorns singing. Tell: white penitent shifts, self-inflicted thorn-pricks in patterns, open hands. Signature: weak individually, buff and heal the Briar-dead, offer themselves to Tithe-bearers mid-fight. *Pity:* they are not wrong.

### 6.4 Sibbel-kin — *origin: Sibbeleth*

Beasts and half-beasts carrying fragments of a goddess's mind. Tell: moss, antler, too many eyes arranged like leaf-veins, moving in unison. Signature: ambush, synchrony (kill one and the others *flinch*), terrain control; some speak single words. Includes the **Leaf-given** — the absorbed dead walking in bark. *Pity:* each is a thought the goddess could not bear to finish.

### 6.5 Brine-drunk — *origin: Mereth Vey, by overdose*

Those who drank too deep or too many. Tell: pearl eyes, brine weeping from the mouth, mismatched gestures as different memories take turns. Signature: unpredictable move-set swaps mid-fight (a dockhand who suddenly fences like a duellist). *Pity:* somewhere in there the original person is being very quiet.

### 6.6 The Hushed and Hollows — *origin: the Hush; the Unrooted's own end*

**The Hushed** are those part-erased: pale, soundless, outlines soft. **Hollows** are Unrooted who have died too many times and have nothing left. Tell: desaturation, *silence* (their attacks make no sound; audio cues are removed and the player must read animation), nameplates blank or missing. Signature: they erase rather than damage — strip buffs, silence abilities, briefly blank parts of the HUD. *Pity:* a Hollow is what the player character becomes. They sometimes pause, as if about to remember.

### 6.7 Reliquary constructs — *origin: the Canopy; god-marrow*

Saint-shaped engines of gilt and bone powered by rendered Aurenthal. Tell: gold leaf, censers, a honey-coloured glow at the joints that flickers when low. Signature: radiant area denial, phases as fuel runs out, self-repair that visibly dims nearby lamps. *Pity:* each one is burning a little of a dead god to stay upright, and so is every blessing ever given.

### 6.8 The Red Moot — *origin: the Red Inheritance*

Karrowmark fighters in whom the Hunger is rising. Tell: steam off the skin, red at the eyes and gums, wounds that close. Signature: escalating — the longer the fight, the stronger and less human; kill fast or disengage. *Pity:* they can feel themselves being crowded out by something older.

### 6.9 The Remembered — *origin: the Grain*

The Tree's record of a dead person, sent back wearing their face. Above all: the player characters as they were at the moment of death. Tell: perfect, bright, slightly too composed; amber grain-lines under the skin. Signature: they use the player's own abilities, and speak with fond certainty. *Pity:* by every measure the world has, **they** are the real one.

### 6.10 Families reserved for later definition

The Nameless Court (Kesh), Read-dead (Vessarine), barrow-dead (Karrowmark), unsealed mine-things (Kharn Dorrach). Define at each expansion's pre-production; log in the continuity ledger.

---

## 7. Materials, relics and item-lore conventions

### 7.1 Canonical materials

| Material | What it is (T1) | What it really is (T0) | Typical use |
|---|---|---|---|
| **Thornwood** | Briar timber: dense, red-hearted, slow to burn. | Living Tree-growth; still faintly connected. | Briar-tier weapons, hafts; whispers to Druids. |
| **Heartsap / red sap** | Briar sap; clots like blood, smells of apples. | Concentrated Quick drawn from the harvested. | Potions, enchanting catalyst. Morally uncomfortable, and should be. |
| **Gold pollen** | Briar pollen; intoxicating. | A lure. | Consumables; hallucinatory lore visions. |
| **Stillwood** | Pale, weightless, soundless wood found at Hush-edges. | Tree-matter with its record erased. | Late-game silent weapons; cannot be named by its bearer. |
| **Memory-salt** | Rose-white crystal from the Mere. | Precipitated memory of a dissolved goddess, or of whoever was dissolved in her. | Currency, consumable, quest key. |
| **God-marrow / chrism** | The Church's holy oil. | Rendered Aurenthal. | Holy-tier enchanting. Supply visibly finite. |
| **Dorrach-iron** | The delvers' best metal. | Smelted from a god's bones. | High-tier arms; holds an edge "like a promise". |
| **Sibbel-amber** | Golden resin with shapes inside. | A fossilised thought of Sibbeleth. | Druid foci; socketables. |
| **Red bone** | Bones of the Karrowmark Reds. | God-flesh inheritance, concentrated. | Ravager relics; they are warm. |
| **Oath-iron** | Vigil steel quenched during a sworn clause. | Quick bound by a named intention. | Warden gear; reacts to kept and broken oaths. |
| **Vhalic ink** | Black, slow to dry, cold. | Ink that reads as it writes. | Necromancer foci, scrolls. |
| **Kesh glass** | Green fused glass with shadows inside. | By-product of a kingdom becoming one name. | Expansion 1 tier. |

### 7.2 Relic classes

- **Firstfruit relics** — pieces or products of a god. Powerful, finite, and each use spends something (Law 3).
- **Oath-relics** — objects bound to a specific sworn sentence; they carry the sentence.
- **Kept things** — objects preserved by the Briar around a strong memory.
- **Unkept things** — Hush-touched items; their descriptions have holes.
- **Ledger-items** — anything Orrin Tallow has handled. Their descriptions are a little too well-informed.

### 7.3 How to write an item description

An item description is the smallest unit of story the game has. A curious player reads hundreds of them. Rules:

1. **Three beats, sixty words, hard cap ninety.** (a) What it plainly is. (b) One specific human fact. (c) A turn — a line that opens a question or re-weights the first two.
2. **Concrete nouns, past tense, no lore lectures.** Name a person, a place, a day. Never explain cosmology.
3. **Never state T0.** Imply it through T1 detail.
4. **Attribute beliefs.** "The Vigil held that…", not "It is…".
5. **No stats in prose, no second person, no jokes at the world's expense.**
6. **Each description should connect to at least one other piece of content** (NPC, place, boss, another item). Record the link in the item's data (`lore_links`).
7. **Unkept items break the form** — a missing word, a sentence that loses its subject. Use rarely.
8. **Ledger-items are written in Orrin's voice**: warm, exact, fractionally too intimate.

### 7.4 Ten sample item descriptions

**1. Sexton's Spade** — *common two-handed weapon; Tithe Road Catacombs*
> A gravedigger's spade, its blade worn bright and thin. Brother Hollin Marsh dug four hundred graves with it in the first month, and cut a name on every marker though no one had asked him to. The last four he dug deepest. He could not have said why he thought they would need the room.

**2. Open-Hand Clasp** — *uncommon cloak pin; Thorn Vigil*
> Silver cloak-clasp of the Oaken Vigil: an open right hand. Novices were told it stood for the oath freely given. In the Inner Ring's private cant, a household "shown the open hand" was one whose turn had come.

**3. Tobren's Wooden Shield** — *quest item / Warden off-hand skin; High Ward nursery*
> A child's practice shield, limewood, painted with an oak in a careful unsteady hand. The grip has been wound and rewound with leather to fit a growing fist. On the inside, in an adult's writing: *Hold the line until I come.* Someone always came.

**4. Harrowfield Sickle** — *uncommon one-handed weapon; Briar-dead drop*
> A reaping-hook with a thornwood handle that was ash when the season began. In Harrowfield the wheat was half in on the night of the feast. It has all been cut since. It has grown back since. They are very nearly done.

**5. Cup of the Second Signatory** — *rare trinket; Tallyhalls*
> A plain horn cup, rim silvered by nine centuries of mouths. One of the vessels from which the League's first charter was drunk. Bettina Scour's own cup is displayed in Port Vey. This one belonged to the man who meant to cheat her, and found, on swallowing, that he no longer wished to.

**6. Grandmother Rushlight's Lantern** — *rare off-hand; Sibbelwood elite*
> A horn lantern burning with a small green flame that gives no heat. She carried it up and down the Leaf-Road for sixty years to light the old ones on their way. When her own turn came the Wood would not take her. She is still walking. The Kindreds have stopped asking the trees why.

**7. Chrism of the Fifth Lamp** — *enchanting material; Canopy*
> A sealed phial of lamp-oil, thick and gold. The Church's records show the consecrated measure for a village chapel was a full flask in the fourth century and a thimble in the eleventh. The oil is no less holy, the canons explain. There is only a greater need for care.

**8. Debt-Knot of Clan Vosk** — *Ravager relic; Vosk's Fall*
> A cord of red wool with sixty-one knots, one for each of the kin killed at Saltgarth between the meat and the mead. By feast-law it should hang in the hall until every knot is paid. There is no hall. There is one knot more than there were dead, tied tighter than the rest, and by a different hand.

**9. A Girl's Copybook** — *Necromancer quest item; Vessarine*
> A child's exercise book, the alphabet practised down each page in a hand that improves and then stops. The Lector who kept it could recite its contents from memory: every blot, every corrected letter. He was unable, when asked, to describe the child.

**10. Stillwood Splinter** — *legendary material; Unspoken Glade (unkept item — form deliberately broken)*
> A sliver of pale wood that weighs nothing and makes no sound when dropped. It was found in the middle of the glade, where the     used to stand. The people of     kept one in every house, for luck, or for
>
> It is a sliver of pale wood.

*(Bonus, Ledger-item voice, for calibration — not counted:)* **A Borrowed Pen** — *"I thought you might want this. You held it so well the last time. — O.T."*

---

## 8. Tone and writing style guide

### 8.1 The voice in one sentence

**Plain words about terrible things, said by people who have work to do.**

### 8.2 Pillars

1. **The world is old and nobody has the whole story.** Every speaker is partial. Write from inside a point of view.
2. **Tenderness is the horror.** The Briar keeps what it takes. The Kernel loves what it eats. Menace in THORNWAKE is warm, attentive and patient far more often than it is snarling.
3. **Memory is the stake, not survival.** The player cannot die for good. What can be lost is who anyone was.
4. **People are funny when frightened.** Dry, small, human humour is welcome. Irony at the fiction's expense is not.
5. **Restraint.** One strong image per passage. Trust the reader.

### 8.3 Do / don't

| Do | Don't |
|---|---|
| "My brother's in the east field. He waves." | "The foul corruption has transformed the innocent villagers into mindless thralls!" |
| Name the specific: *sixty-one knots, a limewood shield, the last night of Fruiting.* | Gesture at the generic: *ancient evil, dark power, a terrible war long ago.* |
| Let a believer state doctrine in their own voice: "Father Emeric says they rise as sap." | Have narration assert doctrine: "The souls of the faithful rise to the Canopy." |
| Give antagonists an argument a decent person could almost accept. | Give antagonists a laugh. |
| End a revelation on a question. | End a revelation on an explanation. |
| Use the culture's own idiom (§4, §5.7). | Use modern slang, real-world religious terms (*hell, angel, amen*), or real place-names. |
| Let silence, omission and a blank nameplate do the Hush's work. | Describe the Hush as "darkness" or "shadow". It is *pale*. It is *quiet*. |
| Describe the Briar as lush, bright, fragrant. | Describe the Briar as rot, slime, decay. It is *growth*. |
| Write the Unrooted as tired, practical, darkly amused. | Write them as chosen ones. Nobody chose them. |
| Keep Orrin Tallow kind. Always. | Wink. |

### 8.4 Forbidden and restricted words

- **Forbidden outright:** *chosen one, prophecy* (there are none), *soul* in narration (use it only as a T2 belief in a believer's mouth), *undead* (say what it is: Briar-dead, a reading, a Hollow), *mana* (it is the Quick), *evil* in narration.
- **Restricted until its reveal:** *Thirn* (appears in inscriptions from Age I; spoken aloud by no one before Age III), *the Kernel*, *the Wanting*, *the Witness* (Marginalia cant only, from Age II), *Firstfruit* as seeds.
- **Never conflate** Briar and Hush in T1 text. In-world speakers may; narration and item text may not.

### 8.5 Dialogue mechanics

- Lines under 25 words where possible; the game is played at speed.
- Each NPC has a verbal tic drawn from their culture's palette, used sparingly.
- Class-specific alternates should change *what the character notices*, not just add flavour: the Warden reads heraldry, the Druid hears growth, the Ravager smells the feast-hall, the Necromancer reads the dead.
- Combat barks from human enemies should be ordinary sentences in terrible contexts ("Mind the wheat!").
- Boss dialogue never monologues. Three lines per phase is plenty.

### 8.6 Calibration passage

> *Rumour, Emberwick, Age I:* "Roake had us burn the orchard on the north side. Good trees. My father's father's. They'd started fruiting, see — in the Baring, in the snow — and little Aldith picked one up, and she said it was warm."

That is the register: a fact, a loss, a wrongness, and no adjective doing the work.

---

## 9. Glossary

Terms defined in `CANON_CORE.md` §2 are repeated in brief; additions are marked ◆.

| Term | Meaning |
|---|---|
| **Anvils, the Nine** | The guilds, and the forges, of Kharn Dorrach. |
| **Baring** ◆ | Winter; fourth season of the Ring. |
| **Bough** | (1) An order of the Canopy Church. (2) A silver coin ◆. |
| **Briar, the** | The Tree's harvesting growth. Vivid. *Keeps.* |
| **Brimmed / brimming** ◆ | Holding so many others' memories that one's own are displaced. |
| **Budding** ◆ | Spring. |
| **Canopy Above, the** | The Church's paradise. (T2.) |
| **Carver** ◆ | Karrowmark lineage-keeper and judge. |
| **Clause** ◆ | A sworn term; the unit of Veldrenn law and of Oathcraft. |
| **Count, the** ◆ | Kharn Dorrach's naming of all present; also its festival. |
| **Covenant, the (Godless)** | The post-Fellwar pact to rule in dead gods' names. |
| **Crown** ◆ | Gold coin; also the monarchy of Veldrenn. |
| **Crownfall, the** | Edrec's killing of Aurenthal, −1 BYC. Church: "the Ascension". |
| **Debt-knot** ◆ | Karrowmark record of an unpaid death. |
| **Echo** | One of several of the same person, in Hush-thinned places. |
| **Feast-law** ◆ | Karrowmark guest-right; the law the Salted Moot broke. |
| **Fellwar, the** | The war in which the Firstfruit were killed. |
| **Firstfruit, the** | The seven "gods". |
| **Footnote, the** ◆ | Vessarine's legal right of preserved dissent. |
| **Fruiting** ◆ | Autumn. |
| **Grain, the** | The Tree's heartwood; record of the dead. |
| **Graveless** ◆ | Common word for the Unrooted. |
| **Greenspeech** | Druidic magic; speaking with living Quick. |
| **Grainreading** | Necromancy; the Vhalic art. |
| **Grove-Mother** | Head of a Kindred grove. |
| **Hollow** | An Unrooted with no memory left. |
| **Hush, the** | The Still's return. Pale, silent. *Forgets.* |
| **Inheritance, the Red** | God-flesh in Karrowmark blood; the Hunger. |
| **Ismere** | The known continent. |
| **Kernel, the** | The Wanting at the Tree's root-heart. (Restricted term.) |
| **Lamps, the Seven** ◆ | Chapel lamps, one per god; dimming for centuries. |
| **Leaf** ◆ | Copper coin. |
| **Leaf-giving** ◆ | Kindred death rite. |
| **Leafing** ◆ | Summer. |
| **Ledger, the** | The player's journal; Orrin Tallow's handwriting. |
| **Marginalia, the** | Secret scholars of the erased. |
| **Memory-salt** | Crystallised memory from the Mere. |
| **Moss-Speaker** | Kindred practitioner of Greenspeech. |
| **Oathcraft / Oathbreak** | Warden magic; and what a broken oath becomes. |
| **Quick, the** | Sap of the Tree; life and magic. |
| **Reds** ◆ | Karrowmark folk strong in the Inheritance. |
| **Ring** | A year. |
| **Ring-Night** ◆ | The uncounted night between years. |
| **Root-Tithe, the** | Veldrenn's secret payment of people to the root. |
| **Rootspeech** | Forbidden downward Greenspeech. |
| **Still, the** | What was before. |
| **Stillwood** ◆ | Hush-erased Tree-matter. |
| **Tally** ◆ | League paper money. |
| **Thirn** | The Tree's true name. (Restricted term.) |
| **Thornwake, the** | The night of the awakening, 1,186 YC; also the present era, "the Wake". |
| **Tidal Rite** ◆ | The League's communion with the Mere. |
| **Tithe-Feast / Wake-Night** ◆ | Last night of Fruiting. |
| **Unclaused** ◆ | A Veldrenn oath-breaker; a legal non-person. |
| **Underbough, the** | The world. |
| **Unrooted, the** | The severed and deathless; the player characters. |
| **Veld** ◆ | The common tongue. |
| **Vhalic Letters** | Forbidden writings on reading the Grain. |
| **Witness, the** | The Wanting's walking form. (Restricted term.) |
| **Writ-drinking** ◆ | Sealing a contract by shared memory. |
| **Wrought, the** | Stone-touched delvers of Kharn Dorrach. |
| **YC / BYC** | Year of the Covenant / before it. Present: 1,187 YC. |

---

## 10. Names introduced in this document

Everything below is **new** in this document (not present in `CANON_CORE.md`) and should be entered in the continuity ledger. All are minor and may be adjusted before approval; none alters core canon.

**Geography — general:** the Auric Plateau · the Gilt Road · the Cinder Steps · the Sheepgate Hills · the Dorrach Range · the Antlerfells · the Leeward Shore · the Iron Trod · the Hedge Road · the Mere Road · the Outflow · rivers Alder, Harrow, Amar (dry).

**Emberwick:** the Crossing · the Banked Fire (inn) · the Chapel-of-Ease · Colt's Forge · the Counting-Tent · Graveless Row · Roake's Palisade · the Ledgerhouse Cellar.

**Briarmarch:** Reeve's Cross · Goldmire · Maudlin Hedge · Alderford · Thistledown · the Gate of Oaths · the High Ward · the Hall of Clauses · the Under-Shrine · the Stair of Names · the Last Door · Hallowmere Keep (seat of the Court-in-Exile) · the four marches (Eastmarch, Southmarch, Westmarch, Northmarch).

**Sibbelwood:** the Eaves · the Leaf-Road · the Antler Stair · Cinderhollow · the Thrum · Mosswake (grove) · Fen Hollow · the Nursery Grove · Low Tarn Deeps.

**Saltwrit Mere:** the Tallyhalls · Lanternquay · Brackwater Pans / Brackwater · the Weeping Stairs · the Wife's Deep · the Tally-Vault · Scour's Landing.

**Glass Barrens:** the Dry Amar · the Field of Blank Stelae · Amaruth-the-Named · the Vizier's Archive · the Throne of One · the Nameless Court (enemy family, reserved).

**Karrowmark:** the Supper-Stone · Saltgarth · Vosk's Fall.

**Aurenhold:** the Pilgrim Terraces · the Seven Naves · the Lamp Courts · the Canonry · the Marrow Stair.

**Vessarine:** Chair-row · the Stacks · the Under-Index · the Margins · the Grey Fever Pits · the Rubric.

**Kharn Dorrach:** the Gate of Hands · the Ribs · the Heartforge · the Long Bone Roads · the Sealworks · the Promise Door · the Seal-Watch.

**Underroot:** the Rootways · the Heartwood Shore.

**Old Ysmar:** the Throne-Garden · Old Ysmaric glyph-words *ael*, *vesh*.

**Historical figures:** Ser Osmund Hale (first Vigil-Marshal) · Queen Maud the Hedge-Layer · Aldric II the Fruitful · Aubert I the Lampbearer · Odile Marchand, the Lamp-Breaker · Ketta First-Mouth · Thane Brak Two-Halls · Ottoline Verge, the First Indexer · Lector Cassian Morrow · Aune First-Answered · Grove-Mother Isolt Ashdown · Bettina Scour · Tallymaster Jago Penrose · Orm Halloran of the First Anvil · Sela Karst of the Fifth Anvil · Ioveth, the Last Steward · Sesheth Amar · "little Aldith" (rumour-line child).

**Cultural terms and institutions:** Veld, High Canopic, Karrish, Lectoral Veld, Kindred-speech, Saltwrit cant, Dorrish, Old Ysmaric, Keshite (languages) · the seven Boughs' working names (Crown, Tide, Stone, Leaf, Red, Loom, Last) · the Seven Lamps · Marchandists · Carvers · Reds · debt-knots · feast-law · the Footnote · the Index · Leaf-giving · writ-drinking · brimmed · the Count · the nine Anvil names (Ore, Stone, Iron, Bronze, Seal, Lamp, Bread, Record, Watch) · the Leavers · the unclaused.

**Calendar and coin:** Budding, Leafing, Fruiting, Baring · Ring-Night · Crownday, Tideday, Stoneday, Leafday, Redday, Loomday, Lastday · First Leaf, Tide-Vigil, the Disputation, Leaf-Fall, Wake-Night · leaf, bough, crown, tally.

**Materials:** heartsap · gold pollen · stillwood · god-marrow / chrism · Dorrach-iron · Sibbel-amber · red bone · oath-iron · Vhalic ink · Kesh glass.

**Items (samples):** Sexton's Spade · Open-Hand Clasp · Tobren's Wooden Shield · Harrowfield Sickle · Cup of the Second Signatory · Grandmother Rushlight's Lantern · Chrism of the Fifth Lamp · Debt-Knot of Clan Vosk · A Girl's Copybook · Stillwood Splinter · A Borrowed Pen.

**Cross-document cautions for the continuity pass:** (a) regnal dates given here for Edrec (0–41), Maud (204–251), Aldric II (512–560) and Aldric IV (1,159–1,186) should be reconciled with `HISTORICAL_TIMELINE.md`; (b) the placement of Old Ysmar's capital beneath Aurenhold is stated as scholarly consensus (T2), not T1; (c) the Church's seven Bough names and the status of a "Last Bough of Vhal" should defer to `FACTIONS_AND_RELIGIONS.md` if it differs; (d) "Ser Osmund Hale" shares a name-element with Hale Thornless (given name) — acceptable, but flag if confusing.
