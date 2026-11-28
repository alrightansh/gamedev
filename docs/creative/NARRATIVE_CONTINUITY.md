# THORNWAKE — NARRATIVE CONTINUITY

> **Status:** Canon v0.1 (Phase 0, awaiting approval). **Spoilers:** complete. Internal only.
> **Purpose:** the lore continuity ledger and the process that protects it. Anyone adding story content — quest, item text, bark, event, cosmetic description, marketing copy — checks it against this file first and updates this file in the same change.
> **Authority order:** `CANON_CORE.md` → this ledger → the other creative documents → shipped content. If shipped content contradicts canon, that is a bug in the content unless an amendment says otherwise.

## Contents

1. Canon tiers
2. Spoiler (reveal) tiers
3. Amendment process
4. Reveal schedule
5. Continuity ledger of established facts
6. Open-mysteries register
7. Deliberate contradictions (do not "fix")
8. Registry of proper nouns and ids
9. Validation rules for the content-validation tool
10. Writer's checklist
11. Changelog
12. Names introduced in this document

---

## 1. Canon tiers

How *binding* a statement is.

| Tier | Name | Definition | Changing it requires |
|---|---|---|---|
| **C0** | **Core** | Stated in `CANON_CORE.md`. The laws (§3), the truth of the Tree, the gods' fates, the characters' deaths, Orrin's identity, the dates. | A numbered amendment approved by the project owner and the Narrative Director; canon version bump (minor at least). |
| **C1** | **Established** | Stated in an approved creative document or in shipped content, consistent with C0. | Amendment approved by the Narrative Director; changelog entry. Shipped facts may be *recontextualised*, never silently reversed. |
| **C2** | **Provisional** | Drafted in a creative document not yet approved, or planned for unreleased content. | Normal review. May change freely until it ships or is promoted. |
| **C3** | **In-world claim** | Something a character, text or institution *asserts*. It is canon that the claim exists and who makes it; it is not canon that the claim is true. | Nothing, to add new claims. Each must name its claimant. |
| **CX** | **Non-canon** | Marketing shorthand, jokes, seasonal novelty cosmetics flagged `nonCanon`. | Nothing. Must never be cited as a source. |

Rules:
- Every fact in the ledger (§5) carries a canon tier and a spoiler tier. They are independent: a C0 fact can be reveal-tier 5.
- When two sources at the same tier disagree, the earlier-shipped one stands and the later is corrected, unless §7 lists the disagreement as deliberate.
- "It was never contradicted" is not canon. Unstated things are open.

## 2. Spoiler (reveal) tiers

How *early* a fact may be known by the player.

| Tier | Earliest point a player may be **told** | Typical carrier |
|---|---|---|
| **R0** | Any time, including marketing | Common knowledge in the world: the Tree is holy, the gods watch, Veldrenn fell. |
| **R1** | During Age I | The three Age I revelations and their supporting detail. |
| **R2** | During Age II | Erased records, Kesh, Marr, the Ravager's blood, *The Same Hand*. |
| **R3** | During Age III | Deicide, the Godless Covenant, the Grain as larder, Tessaly's murder, Vhal. |
| **R4** | During Age IV | The Hush as healing, the Remembered, Briar/Hush as opposites stated outright. |
| **R5** | During Age V | The Wanting, the Kernel, Orrin's identity, the purpose of the Firstfruit. |
| **RX** | Never stated by the game | Internal design truths and unresolved mysteries held in reserve. |

**Told vs. shown.** A tier governs what content may *state or confirm*. Earlier content may *show* evidence for a later-tier fact if (a) no character or text interprets it correctly, (b) the Ledger does not comment, and (c) it appears in the foreshadowing allowances in §4.3. Every such instance is registered against the fact it foreshadows.

Every content definition (quest, dialogue, lore, item, ledger entry, flag) carries `revealTier`. A definition may reference only facts at or below its tier, and may be reachable only at or after that tier's Age (§9).

## 3. Amendment process

1. **Propose.** Open a change containing: the fact(s) affected (ledger ids), the new wording, canon tier, spoiler tier, the reason, and every document and content id that must change with it.
2. **Search.** Run the content-validation tool's `lore refs <id>` to list all references. Paste the list into the proposal.
3. **Classify.**
   - *Addition* (new fact, contradicts nothing): Narrative Director approves.
   - *Clarification* (narrows something open; contradicts nothing shipped): Narrative Director approves; note which open mystery, if any, it touches.
   - *Retcon* (changes C0, or contradicts shipped C1): project owner **and** Narrative Director; must include an in-world accounting where possible (a C3 claim was wrong; a record was altered — this is a world of altered records, use that) and a migration note for affected flags.
   - *Mystery resolution* (closes an item in §6): project owner; only in the Age the mystery is scheduled for; never as a side effect of something else.
4. **Apply atomically.** `CANON_CORE.md` (if C0), this ledger, the affected creative docs and content change in one commit. Bump the canon version; add a changelog line (§11).
5. **Never** rename or reuse an id. A superseded fact keeps its ledger id with status `superseded by cf.NNN`.

Canon versioning: `major.minor`. Minor = additions/clarifications. Major = any retcon of C0. Pre-approval canon is `0.x`; the approved Phase 0 baseline becomes `1.0`.

## 4. Reveal schedule

### 4.1 What the player may know — Age I, by chapter

| By the end of… | The player has been **told** | The player may **suspect** | Must **not** yet be stated |
|---|---|---|---|
| Ch. 1 | They died on a date in autumn 1,186 YC and were buried by Brother-Sexton Hollin Marsh. | Their burial was arranged. | The year it now is (comes in Ch. 2). Why they woke. |
| Ch. 2 | It is 1,187. The Thornwake. The Briar. The word *Unrooted*; return costs memory; Hollows exist. The Briar harvests. | The Ledger is slightly ahead of events. People were sent up the Tithe Road before the Briar. | Any cause of being Unrooted. Any mention of the Hush by name. Anything about Orrin beyond "kind clerk". |
| Ch. 3 | The Briar *keeps* what it takes. The Communion's doctrine. The Vigil serves the Briar on orders. Crayle. | The Vigil's orders predate the Thornwake. | The Tithe's age or purpose. |
| Ch. 4 | The Root-Tithe: since c. 30 YC, run by the Vigil, countersigned by kings. Aldric rooted himself. **The Briar grows from the Mother-Bough.** Tobren lives, changed. | The dynasty's prosperity was bought. A heading was scraped off the oldest roll. | The name *Thirn*. Why the Tree hungers. That the Tree is anything but a tree. |
| Ch. 5 | The Wood is the shattered mind of the goddess Sibbeleth; she hid; she fears what is **under**. Grafting. A pale silent place exists where a village was forgotten. | The Kindreds were planted. The Wood and the Briar are opposed. The quiet place is something else again. | The word *Hush* (NPC usage), *the Still*, *the Grain*, what is "under". That the quiet is healing anything. |
| Ch. 6 | Memory can be removed and traded. **The Mere is the goddess Mereth Vey, dissolved — the gods can die.** The House of Marlo funded Crayle. | The Ascension is a story. Another Unrooted chose forgetting. | That *all* the gods were killed, by whom, or why. The Covenant's true nature. Aurenthal's corpse. |
| Ch. 7 | The Vigil was founded for the Tithe (Crayle's word). Class truths per §4.4. The Ledger held last night's account dated the day before; its hand matches a 600-year-old Kesh inscription. | Orrin is very old, or something is. | Who or what Orrin is. The words *Witness*, *Wanting*, *Kernel*. Any second matching script. |

### 4.2 What the player may know — by Age

| End of | Core revelation (CANON §10) | New vocabulary permitted | Still sealed |
|---|---|---|---|
| **Age I** | You are dead. The Briar is the holy Tree. The gods can die. | Unrooted, Hollow, Briar, Thornwake, Root-Tithe, memory-salt, Sibbeleth (as the Wood), grafting | Hush (as a named force), Grain, Quick (as a system), Still, Thirn, Firstfruit's purpose, Covenant's truth, Witness |
| **Age II** | Thrones are built on erased records; someone has been keeping them. | Kesh-Amaruth's rite; the Red Inheritance and Red Supper (Karrowmark's account); the closed hand = Marr; "the same hand" | Who the hand is; deicide as fact; Grain; Vhal |
| **Age III** | Deicide. Paradise is a larder. | Fellwar (true sense), Godless Covenant, Grain, Quick, Vhalic Letters, Reliquarists' work, Thirn (the scraped name) | That Briar and Hush are opposites; the Still as more than a word; the Kernel; Orrin = Witness (may be accused, not confirmed) |
| **Age IV** | The Hush is healing, not evil. Your record walks without you. | Hush, the Still, Echo (as a law), the Remembered, the Abbot is Vhal | The Wanting's nature and motive; the Firstfruit as seeds |
| **Age V** | The Kernel. The choice. | Everything | §6 items marked "may remain open" |

### 4.3 The Orrin reveal ladder (CANON §9) — enforcement

| Step | Age | What happens | Hard limits |
|---|---|---|---|
| 1 | I | The Ledger sometimes holds entries for things not yet done. | Exactly four pre-written entries in Age I (`mq.a1.06`, `.15`, `.24`, `.34`). No NPC remarks on the first three. No UI highlight. |
| 2 | I finale | The Ledger's hand matches a 600-year-old Kesh inscription. | One match only. Wick says "the same hand". Orrin says only that he is "ahead of himself" and that everything in it is true. |
| 3 | II | *The Same Hand*: matching scripts across four millennia. | Establishes *one writer*. Does not establish what the writer is. No divine or cosmological framing. |
| 4 | III | Tessaly's murder: she had indexed him. | The Index entry may describe "a scribe present at"; it may not name a nature. Her killer is **not** confirmed (§6, OM-04). |
| 5 | IV | The Remembered speak in his phrasing; the Ledgerhouse has no foundations in the Grain. | First point at which a character may say outright that Orrin is not a man. |
| 6 | V | The Kernel. | Full statement of CANON §1 and §9. |

**Standing rules for Orrin in every Age:**
- He never lies in writing (law 11) and, as a writing discipline, never lies in speech either; he omits, redirects and answers a nearby question.
- He never misremembers the player.
- He is never menacing. No sinister music cue, no camera push-in, no knowing aside. If a scene makes him read as a villain before Age V, cut it.
- The names **Witness**, **the Wanting**, **the Kernel** are R5. They must not appear in any player-visible string, asset filename, achievement id, cosmetic name or patch note before Age V.
- His prior identities (scribe at Tessaly's court; Edrec's confessor; Othmar Kesh's vizier-of-records; clerk of the Godless Covenant) are R2–R3 individually and R5 collectively.

**Foreshadowing allowances (shown, never interpreted) — registered:**

| Shown in | Evidence | Foreshadows | Tier of the truth |
|---|---|---|---|
| `mq.a1.03`, `sq.emberwick.09` | Burials "paid for, in advance" by a gentleman who gave no name | cf.071, OM-06 | R5 / RX |
| `dlg.orrin.the_ledger` | "I learned from someone very particular about her letters" | cf.036, cf.074 | R3 / R5 |
| `mq.a1.16` | A scraped heading beginning "Th—" | cf.003 | R3 |
| `loc.under_vault.clerks_cell` | A clerk's cell with wet ink | cf.073 | R5 |
| `mq.a1.17` | "I had another boy. North." | cf.062 | R2 |
| `mq.a1.14` | Crayle to the Ravager: "your mother's—" | cf.062 | R2 |
| `mq.a1.22` | The grey pilgrim | cf.039 | R4 |
| `mq.a1.22` | Orrin cannot bear the quiet place | cf.010, cf.075 | R4 / R5 |
| `mq.a1.21`, `.23` | Maedra "carrying" Liath's secret; "stillborn — set" | cf.058 | R2–R3 |
| `mq.a1.26` (Necromancer) | Linnet sold him a memory of her own face *as seen by him* | cf.066 | R3 |
| `mq.a1.33` | Crayle's order-book stops asking forgiveness in 1,150 | (character detail; no sealed fact) | R1 |

Anything not on this table that hints at an R2+ fact in Age I content is a continuity defect.

### 4.4 Class truths — earliest confirmation

| Class | R1 (Age I) | Sealed until |
|---|---|---|
| Warden | She carried Tobren down, turned back at the last door, and was killed by the Vigil on Crayle's order. | Whether the missing year touched her oath (RX/OM-06). |
| Druid | She was grafted as a stillborn; the ground answered before she spoke. | That the seed was Sibbeleth's own and she is part goddess — R2 at earliest, confirmed R3. That she was *called* by what is below — R4. |
| Ravager | He was marked for the Tithe by the closed hand. | Aldervane parentage; Marr's authorship of the Salted Moot — R2. Whether the Hunger is Karrow's — R3. |
| Necromancer | Linnet-Who-Is-Not is abroad and has sold him a memory of his daughter's face. | That she is made of *his* memories and he lost them in making her — R3. What he saw on the Thornwake (the Kernel reading) — he has it as one waking line in Age I, uninterpreted; stated R3 (as "something reading"), named R5. |

## 5. Continuity ledger of established facts

Seeded from `CANON_CORE.md` v0.1. **Source** is the section of CANON_CORE unless noted. **First revealed** is the earliest content allowed or planned to *state* the fact (`—` = never stated). Status: `est` established, `prov` provisional.

### 5.1 Cosmology and law

| id | Fact | Source | First revealed | Canon | Reveal | Status |
|---|---|---|---|---|---|---|
| cf.001 | Before the world was the Still: sequence-less, changeless; nothing in it is ever remembered. | §1, §3.1 | Age IV | C0 | R4 | est |
| cf.002 | One thing in the Still came to want — the Wanting — made itself a thorn and drove itself into the Still. | §1 | Age V | C0 | R5 | est |
| cf.003 | The World Tree's true ancient name is Thirn; "thorn" is the same word. The name was scrubbed after the Covenant. | §2 | Age III | C0 | R3 | est |
| cf.004 | The world is called the Underbough; the known continent is Ismere. | §2 | Age I | C0 | R0 | est |
| cf.005 | Time is the Tree's growth; a year exists because the Tree lays a ring. If growth stopped, time would stop for the rooted. | §3.2 | Age III (folk form R0: "years are Rings") | C0 | R3 | est |
| cf.006 | The Quick is the Tree's sap, the substance of life and magic; it rises at birth and descends at death. | §2, §3.3 | Age III (as system) | C0 | R3 | est |
| cf.007 | Nothing creates Quick; all magic moves it and something pays. | §3.3 | Age III | C0 | R3 | est |
| cf.008 | The Grain is the Tree's heartwood where the memory of every dead thing is recorded. | §2 | Age III | C0 | R3 | est |
| cf.009 | The dead in the Grain are record, not residents. Reading wears the record away; a fully read memory is gone. | §3.4–5 | Age III | C0 | R3 | est |
| cf.010 | The Kernel (the Wanting at the root-heart) reads the Grain slowly; a life lasts it millennia. | §1, §3.5 | Age V | C0 | R5 | est |
| cf.011 | Names anchor: a true name in the Grain binds a thing to the world. Oaths are names given to intentions and literally bind. | §3.6 | Age II (oaths: R1 in practice) | C0 | R2 | est |
| cf.012 | The Briar is the Tree's own harvesting growth. Briar-taken things are kept (recorded) even as they are consumed. | §2, §3.7 | Age I (`mq.a1.10`, `.18`) | C0 | R1 | est |
| cf.013 | The Hush is the Still's return: pale, soundless; erases memory, names and sequence. | §2, §3.7 | Age IV (shown unnamed R1) | C0 | R4 | est |
| cf.014 | The Briar and the Hush are opposite forces that mortals mistake for one "corruption". | §1 | Age IV | C0 | R4 | est |
| cf.015 | The Unrooted are severed from the Tree: unrecorded, unable to die properly; each return costs a memory. | §2, §3.8 | Age I (`mq.a1.08`) | C0 | R1 | est |
| cf.016 | An Unrooted with nothing left becomes a Hollow. | §2 | Age I | C0 | R1 | est |
| cf.017 | The Unrooted cannot be harvested by the Briar and resist erasure by the Hush. | §3.8 | Age I (Briar: `mq.a1.10`), Age IV (Hush) | C0 | R1/R4 | est |
| cf.018 | Memory loss on return is narrative only; never a mechanical penalty to progression. | §3.8 | — (design rule) | C0 | RX | est |
| cf.019 | Echoes: in Hush-thinned places more than one of the same person can exist; each is a real person, not a copy. | §2, §3.10 | Age IV | C0 | R4 | est |
| cf.020 | The Witness cannot lie in writing; he may omit, and may write before the event. | §3.11 | Age II (half-deduced by Marginalia), Age V | C0 | R2/R5 | est |
| cf.021 | Nothing an Unrooted does enters the Grain except what someone rooted writes down about them. | §3.12 | Age V | C0 | R5 | est |
| cf.022 | A god's corpse stays Quick-rich for millennia; post-Fellwar "miracles" are extraction from corpses; supply is finite. | §3.9 | Age III | C0 | R3 | est |
| cf.023 | Four traditions of magic: Oathcraft, Greenspeech, the Red Inheritance, Grainreading. | §3 | Age I (as class practice) | C0 | R0 | est |
| cf.024 | A broken oath festers into a second, harsher power: Oathbreak. | §3 | Age I (Warden kit) | C0 | R1 | est |
| cf.025 | Speaking *down* to the roots (Rootspeech) is forbidden to druids. | §3 | Age I | C0 | R0 | est |
| cf.026 | The Thornwake: the night of the autumn tithe-feast, 1,186 YC, when the Kernel woke; Briar erupted across Veldrenn and Hush-wells opened elsewhere. | §2 | Age I (event R0; cause R5) | C0 | R0/R5 | est |
| cf.027 | The present is 1,187 YC, "the Wake". | §2, §5 | Age I (`mq.a1.05`) | C0 | R0 | est |

### 5.2 The Firstfruit

| id | Fact | Source | First revealed | Canon | Reveal | Status |
|---|---|---|---|---|---|---|
| cf.028 | The seven gods are the Firstfruit: the first beings to ripen on the Tree. They are not creators. | §4 | Age III | C0 | R3 | est |
| cf.029 | Their true purpose was to be seeds cast into the Still to root new thorns. They refused (the Refusal). | §4 | Age V | C0 | R5 | est |
| cf.030 | The Wanting, as the Witness, taught mortals how to kill the Firstfruit. | §4 | Age V | C0 | R5 | est |
| cf.031 | Aurenthal, the Crown-Fruit, was killed at the Crownfall (1 BYC) by Edrec Aldervane; his corpse lies under Aurenhold. | §4, §5 | Age III | C0 | R3 | est |
| cf.032 | The Canopy's Reliquarists mine Aurenthal's corpse for miracles; it is nearly spent. | §4, §7 | Age III | C0 | R3 | est |
| cf.033 | Mereth Vey, the Tidewife, dissolved herself into the inland sea (61 BYC) rather than be butchered. The Mere is her; memory-salt is her precipitate. | §4, §5 | Age I (`mq.a1.28`–`.29`) | C0 | R1 | est |
| cf.034 | Dorrach, the Underwright, let the delvers kill him (140 BYC) in exchange for a promise they have forgotten. His body is Kharn Dorrach. | §4, §5 | Age IV | C0 | R4 | est |
| cf.035 | Sibbeleth, the Thousand-Leaf, is not dead: she shattered her mind across a forest to hide from the roots. The Sibbelwood is her. | §4 | Age I (`mq.a1.24`) | C0 | R1 | est |
| cf.036 | Tessaly, the Loom-Eyed, was murdered in the Fellwar (58 BYC); no mortal claimed the kill; her body was never found. She had noticed the Witness. | §4, §5 | Age III | C0 | R3 | est |
| cf.037 | Karrow, the Red Bough, was eaten by his war-clans at the Red Supper (212 BYC). | §4, §5 | Age II | C0 | R2 | est |
| cf.038 | The Red Inheritance is god-flesh in Karrowmark blood and is trying to reassemble Karrow. | §4, §3 | Age II (existence R0; purpose R3) | C0 | R2/R3 | est |
| cf.039 | Vhal, the Unwept, discovered what the Grain is, turned on his kin, armed the mortals, then severed himself — the first Unrooted. He lives as the Abbot of No Name. | §4 | Age III (defection), Age IV (identity) | C0 | R3/R4 | est |
| cf.040 | The Vhalic Letters are Vhal's writings on reading the Grain: the root of necromancy. | §2 | Age I (as forbidden text, R0), Age III (authorship) | C0 | R0/R3 | est |

### 5.3 History

| id | Fact | Source | First revealed | Canon | Reveal | Status |
|---|---|---|---|---|---|---|
| cf.041 | Five historical ages: Seedtime (myth–c. 4,200 BYC); Age of Crowns (c. 4,200–310 BYC); Fellwar (310–0 BYC); Long Canopy (0–742 YC); Thinning (742–1,186 YC). | §5 | Age I (Church names R0) | C0 | R0 | est |
| cf.042 | Old Ysmar was the first empire, servant of the gods; it fell in the Fellwar. | §5, §6 | Age I | C0 | R0 | est |
| cf.043 | The Fellwar was the war in which mortals killed the Firstfruit. The Church calls it the Ascension. | §2 | Age III | C0 | R3 | est |
| cf.044 | The Godless Covenant (Year 0): the victors agreed to rule in the dead gods' names. Its public face is "the Covenant". | §2, §5 | Age III | C0 | R3 | est |
| cf.045 | Veldrenn's Root-Tithe began c. 30 YC: living people paid to a root beneath Caer Aldren. | §2, §5 | Age I (`mq.a1.16`) | C0 | R1 | est |
| cf.046 | Vessarine was founded on its necropolis in 118 YC. | §5 | Age III | C0 | R0 | est |
| cf.047 | The Saltwrit League chartered in 260 YC. | §5 | Age I | C0 | R0 | est |
| cf.048 | Kesh-Amaruth, the Kingdom of One Name, ended in a single night in 611 YC; only its king's name, Othmar Kesh, is remembered. | §5, §6 | Age I coda (existence), Age II | C0 | R1/R2 | est |
| cf.049 | The Schism of Lamps divided the Church, 702–742 YC. | §5 | Age III | C0 | R0 | est |
| cf.050 | The delvers of Kharn Dorrach found the first Hush-well (the Silent Gallery) c. 985 YC and sealed it. | §4, §5 | Age IV | C0 | R4 | est |
| cf.051 | The Grey Fever, 1,172–73 YC. Linnet Kell died of it in 1,173, aged 11. | §5, §8 | Age I (Necromancer chain) | C0 | R0 | est |
| cf.052 | The Thaneswar and the Salted Moot (1,181 YC): Clan Vosk butchered at a peace-feast by host-thane Gorrim Harrow. | §5, §8 | Age I (as backstory) | C0 | R0 | est |
| cf.053 | The Salted Moot was arranged by Chancellor Ludovic Marr specifically to kill Dregan Vosk. | §7, §8 | Age II | C0 | R2 | est |

### 5.4 Player characters

| id | Fact | Source | First revealed | Canon | Reveal | Status |
|---|---|---|---|---|---|---|
| cf.054 | All four player characters died on the Thornwake where Briar and Hush met, were severed, were buried by the same gravedigger in the Tithe Road Catacombs, and wake one year later with that year missing. | §8 | Age I Ch. 1 (death/burial); cause R4 | C0 | R1/R4 | est |
| cf.055 | People who knew them remember them imperfectly. | §8 | Age I | C0 | R1 | est |
| cf.056 | Warden: Ser Maelis Corvane, 41, Shield-Captain of the Oaken Vigil, sworn shield to Prince Tobren Aldervane (9); friend of his mother Iselde. Oath: obey the Crown, guard the Blood, keep the Silence. | §8 | Age I | C0 | R0 | est |
| cf.057 | Maelis remembers refusing and fleeing with Tobren. In truth she carried him down singing, turned back at the last door, and was cut down by her brothers on Crayle's order. Tobren went through. | §8 | Age I (`mq.a1.33`) | C0 | R1 | est |
| cf.058 | Druid: Liath Fenmoor, 29, Moss-Speaker of Low Tarn, pupil of Maedra Hollowroot. She committed Rootspeech on the Thornwake. She caused nothing; she was called. She was stillborn and Maedra planted a seed of Sibbeleth in her. | §8 | Age I (grafted), II–IV (rest; see §4.4) | C0 | R1–R4 | est |
| cf.059 | Ravager: Dregan Vosk, 34, "the Oathless", last of Clan Vosk. | §8 | Age I | C0 | R0 | est |
| cf.060 | Dregan was warned of the Salted Moot by his lover Vara Harrow, walked out and did not warn his kin. | §8 | Age I (Ravager chain, private) | C0 | R1 | est |
| cf.061 | Dregan died on the Thornwake in a Veldrenn prison-cart on the Tithe Road, chained among tithe-victims. | §8 | Age I (`mq.a1.09`) | C0 | R1 | est |
| cf.062 | Dregan is the bastard son of King Aldric IV Aldervane, fostered north as an infant. He does not know. | §8 | Age II | C0 | R2 | est |
| cf.063 | Necromancer: Lector Isidore Kell, 52, former Chair of Mortuary Letters at Vessarine; expelled. | §8 | Age I | C0 | R0 | est |
| cf.064 | In 1,178 YC Isidore read Linnet out of the Grain and gave the reading a body. She left him and is abroad as Linnet-Who-Is-Not. | §8 | Age I | C0 | R1 | est |
| cf.065 | On the Thornwake Isidore attempted a second, deeper descent, saw the Kernel reading, and died of it. | §8 | Age III ("something reading"), Age V (named) | C0 | R3/R5 | est |
| cf.066 | Linnet's record was too worn; what Isidore raised was assembled from his own memories of her. Everything she remembers, he no longer does; he cannot recall his daughter's face. | §8 | Age III | C0 | R3 | est |
| cf.067 | Tobren Aldervane survives the Thornwake as the Thornling Prince. | §8 | Age I (`mq.a1.18`) | C0 | R1 | est |
| cf.068 | Class knowledge gates are flavour and optional content only; never core-campaign blockers. | §8 | — (design rule) | C0 | RX | est |

### 5.5 Orrin and the antagonists

| id | Fact | Source | First revealed | Canon | Reveal | Status |
|---|---|---|---|---|---|---|
| cf.069 | Orrin Tallow is Ledger-Keeper of Emberwick. The in-game journal (the Ledger) is diegetically his handwriting. | §9 | Age I (`mq.a1.06`) | C0 | R1 | est |
| cf.070 | Orrin is the Witness, the Wanting's walking form. | §9 | Age V | C0 | R5 | est |
| cf.071 | He cannot record the Unrooted through the Grain, so he writes them down by hand, and steers them at what threatens his hoard. | §9 | Age V | C0 | R5 | est |
| cf.072 | He is not cruel and not a liar in the ordinary sense; he is the most afraid thing in existence and believes what he does is love. | §9 | Age V | C0 | R5 | est |
| cf.073 | The Witness stood at every great event under other names: a scribe at Tessaly's court; Edrec's confessor; Othmar Kesh's vizier-of-records; the clerk who minuted the Godless Covenant. | §9 | Age II–III singly; Age V together | C0 | R2–R5 | est |
| cf.074 | Everyone who ever lived is preserved in him; to end him is to lose all of them. | §9 | Age V | C0 | R5 | est |
| cf.075 | The Ledgerhouse has no foundations in the Grain. | §9 | Age IV | C0 | R4 | est |
| cf.076 | The five major story antagonists: Edmund Crayle (I); Ludovic Marr (II); Seraphine Vauclaire (III); Vhal, the Abbot of No Name (III–IV); the Remembered (IV–V). | §9 | by Age | C0 | R1–R4 | est |
| cf.077 | The Remembered are the Tree's own record of each player character as they were at death, sent back as its champions. | §9 | Age IV | C0 | R4 | est |
| cf.078 | Edmund Crayle was Maelis's mentor, gave the order to kill her, and loved her like a daughter. | §8 | Age I | C0 | R1 | est |
| cf.079 | The Oaken Vigil was founded to administer the Tithe; it now serves the Briar openly as the Thorn Vigil. | §7 | Age I | C0 | R1 | est |
| cf.080 | Hierophant Seraphine Vauclaire knows the gods are dead and keeps the lie as mercy. | §7 | Age III | C0 | R3 | est |
| cf.081 | The Thornwake Communion's doctrine — to be harvested is to be kept forever — is factually correct. | §7 | Age I (doctrine), Age III (confirmed) | C0 | R1/R3 | est |
| cf.082 | The Greenoath's hidden truth: the Wood breeds its people like an orchard. | §7 | Age I (as inference, `sq.sibbelwood.08`), Age III (confirmed) | C0 | R1/R3 | est |
| cf.083 | The Last Axe is half right: the Tree eats the dead — and felling it ends time for the rooted. | §7 | Age IV | C0 | R4 | est |
| cf.084 | The Marginalia have found the same handwriting in documents four thousand years apart. | §7 | Age II | C0 | R2 | est |
| cf.085 | Chancellor Ludovic Marr seeks Kesh's ritual. | §7 | Age II | C0 | R2 | est |
| cf.086 | High Thane Vorga Redmaw is feeding the Inheritance on purpose. | §6 | Age II | C0 | R2 | est |
| cf.087 | Ending space (direction only): Keep the Root · Unroot · The Stillness · The Graft (hidden); each class has a personal variant. | §10 | Age V | C0 | R5 | est |

### 5.6 Established by Phase 0 quest design (C2 until approved)

| id | Fact | Source | First revealed | Canon | Reveal | Status |
|---|---|---|---|---|---|---|
| cf.088 | The Sexton's burial book records the player characters' burials as "paid for, in advance" by an unnamed gentleman, weeks before the Thornwake. | QUEST `mq.a1.03`, `sq.emberwick.09` | Age I | C2 | R1 (payer RX) | prov |
| cf.089 | Harrowfield tithes voluntarily under Reeve Alys Cotter. | QUEST `mq.a1.10` | Age I | C2 | R1 | prov |
| cf.090 | The Vigil's Great Gate log records "Sh.-Capt. Corvane and H.R.H. — down" on the night. | QUEST `mq.a1.13` | Age I | C2 | R1 | prov |
| cf.091 | The tithe-rolls and the Tithe Road waybills carry a countersign device of a closed hand; it is the seal of Chancellor Marr's office. | QUEST `mq.a1.09`, `.16`; CANON §7 (Marr "the Quiet Hand") | Age I (device), Age II (owner) | C2 | R1/R2 | prov |
| cf.092 | Maedra Hollowroot guided Crayle to the Wood's oldest root and grafted Tobren with Wood-stock over the Briar. | QUEST `mq.a1.23` | Age I | C2 | R1 | prov |
| cf.093 | The House of Marlo financed the Thorn Vigil under a sealed contract "for the provisioning of a general tithe, on the anniversary". | QUEST `mq.a1.27`–`.29` | Age I | C2 | R1 | prov |
| cf.094 | Captain Tamsin Brine is Unrooted (drowned on the Thornwake) and survives her Age I encounter. | QUEST `mq.a1.27` | Age I | C2 | R1 | prov |
| cf.095 | Tobren's fate at the end of Age I is one of: freed, rooted, given to the Wood, mercy (`flag.a1.tobren_fate`). | QUEST `mq.a1.33` | Age I | C2 | R1 | prov |
| cf.096 | Pollen-Blind Jory is the brother of the smith Brenna Colt and kept the royal apiaries. | QUEST `sq.briarmarch.05` | Age I | C2 | R1 | prov |
| cf.097 | The seat of the Court-in-Exile is Hallowmere Keep. | QUEST §8, §10 | Age I | C2 | R0 | prov — needs `WORLD_BIBLE.md` confirmation |
| cf.098 | Nine Wakeful soldiers on the muster roll are remembered by no one; Orrin's Ledger has their names. | QUEST `sq.emberwick.08` | Age I | C2 | R1 (cause R4) | prov |

## 6. Open-mysteries register

From CANON §12. **Do not resolve without a "mystery resolution" amendment (§3).** "Owner" is the role accountable for guarding it.

| id | Mystery | Owner | Earliest resolution | Resolution requires | Guard rails until then |
|---|---|---|---|---|---|
| OM-01 | Is the Still a being? Does it suffer the thorn, or merely close over it? | Narrative Director | Age V; **may remain open permanently** | Project-owner decision; affects the moral weight of every ending | No content may give the Still a voice, a name, intent or pain. The Hush has no dialogue. Quietists may *claim* (C3). |
| OM-02 | Did the Wanting plant itself, or was it cast out? | Narrative Director | Age V; may remain open | Project-owner decision | Orrin may not speak to it before Age V. If he ever does, law 11 applies: decide the truth first. |
| OM-03 | Is Thirn the only thorn? | Narrative Director | Post-Age V (expansion hook) | Franchise-level decision | No reference to other worlds, trees or skies beyond the canopy. The Firstfruit-as-seeds fact (cf.029) is the only door, and it is R5. |
| OM-04 | Who killed Tessaly, and where is her body? | Lead Writer, Age III | Age III (sharpened); confirmation Age V at earliest | Decide killer and body together; body location must be a place already in the world | Strong implication (the Witness) allowed from Age III. No confession, no eyewitness, no remains before the amendment. |
| OM-05 | What did Dorrach make the delvers promise? | Lead Writer, Age IV | Age IV | Must explain why they forgot it (Hush proximity is the obvious lever — decide deliberately) | The Nine Anvils say "we keep the promise" without content. No text of the promise. |
| OM-06 | Where were the player characters during the missing year? | Narrative Director | Age IV | Must be consistent with cf.054 (buried by the Sexton), cf.088 (prepaid burial) and cf.021 | In Age I the trail ends at an unsigned receipt. Characters do not recover any memory from the year. No NPC saw them. |
| OM-07 | Did Karrow order the Red Supper? | Lead Writer, Age II | Age II may deepen; resolution not before Age III | Karrowmark's account (C3) says yes; a decision must account for cf.030 | Both readings must stay supportable. |
| OM-08 | Can a Hollow be restored? | Narrative Director | Age IV | Must be consistent with law 8 and cf.016; consider ending availability | `sq.emberwick.07` is deliberately inconclusive. No cure, no partial cure, no rumour of a cure sold as real. |

**Secondary open questions created in Phase 0 quest design** (C2; resolve or fold into the above before ship):

| id | Question | Notes |
|---|---|---|
| OQ-01 | Why does the Tarnwatch Hart guard Low Tarn? | CANON intends "for reasons nobody understood". `BOSS_BIBLE.md` owns any truth. `sq.sibbelwood.02` gives an object (a cradle-board), not an answer. |
| OQ-02 | Who is the grey pilgrim at the Unspoken Glade? | Intended: Vhal or a Quietist. Leave unassigned until Age IV planning. |
| OQ-03 | What name does the Hollow Ansel Pike speak? | Must be chosen before ship and reserved; candidate uses in Age IV. Until chosen, script shows `[NAME — RESERVED]` and the validator blocks release. |
| OQ-04 | Who paid the Sexton in advance? | Implied: Orrin. Tied to OM-06. Never show handwriting on the receipt. |
| OQ-05 | What happened to the nine forgotten Wakeful? | Hush; Age IV. |

## 7. Deliberate contradictions (do not "fix")

These disagreements are intended. Content must keep **each account internally consistent and attributed** (canon tier C3), and must not let an authoritative narrator pick a winner before the stated tier.

### 7.1 The Fellwar — four accounts (CANON §5)

| Account | Claimant | What it says | True parts | May be confirmed false at |
|---|---|---|---|---|
| **The Ascension** | The Sevenfold Canopy | The gods ascended into the canopy and anointed mortal stewards; demons were slain. | Something ended; mortals took power. | R3 |
| **The Red Supper** | Karrowmark | "We ate our god because he asked us to; the southerners murdered theirs." | They ate him. The southerners did kill theirs. | Never fully (OM-07) |
| **Deicide** | The Marginalia | Deliberate killing of gods, covered up by the Covenant. | Substantially true. Misses *why* and *who taught them*. | — (incomplete, not false) |
| **The Mercy** | Vhalic gloss | It was a mercy killing, and unfinished. | True from Vhal's side; "unfinished" refers to Sibbeleth and to the Tree itself. | — |

### 7.2 Other maintained disagreements

| Topic | Version A (claimant) | Version B (claimant) | Truth | Tier |
|---|---|---|---|---|
| Founding of Veldrenn | Edrec was *anointed* by Aurenthal (Crown, Canopy) | Edrec was a usurper who slew his lord (Karrowmark song; Marginalia) | He killed Aurenthal at the Crownfall (cf.031) | R3 |
| Mereth Vey | She ascended (Canopy, Third Canticle) | She *gave* herself; "drink and be given to" (Saltwrit Tidal Rite) | She dissolved herself to avoid butchery (cf.033) | R1 |
| The afterlife | The Canopy Above, paradise (Canopy) | The dead are kept in the hedge / the Wood / the water (Communion, Kindreds, League — each locally "right") | The Grain is a larder (cf.008–010) | R3 |
| The corruption | One evil (Canopy, Crown, most people) | A blessing (Communion) / a release (Quietists) | Two opposite forces (cf.014) | R4 |
| The Root-Tithe | It bought the realm's fortune (Aldervane inner tradition; Crayle) | It bought nothing; it was only ever feeding (Last Axe, later) | The fat years are real (ring evidence, `sq.briarmarch.08`); *why* the root gave anything back is not stated | R1 / open |
| The Thornwake's cause | The Tithe was missed (Crayle) · A druid woke it (Liath's fear; Greenoath rumour) · Divine punishment (Canopy) · The gods' absence (Marginalia) | — | The Kernel woke (cf.026); the corpses are spent and the Hush is growing | R5 |
| What the Unrooted are | Spat out by the Mother (Communion) · Spared (Emeric) · Free (Brine) · A resource (Roake) | — | cf.015, cf.054 | R1 / R4 |
| Maelis on the night | She fled with the boy (her memory) | She carried him down (gate log, Vigil deserter, Crayle) | cf.057 — both halves: she carried him down *and* turned back | R1 |
| Kesh-Amaruth's end | A plague · a flood · divine wrath (various chronicles) | A king's ritual (Marginalia) | cf.048, cf.085 | R2 |
| Dregan's survival | He was the lone survivor by luck or cowardice (clan talk) | He was warned (his secret) | cf.060 | R1 (private) |

**Rule:** the Ledger (Orrin's voice) reports *who says what* in contested matters and does not adjudicate before the stated tier. He writes "The Canopy holds that…" and "I have heard it told in the north that…". He never writes a false account as fact (law 11), which in practice means he attributes.

## 8. Registry of proper nouns and ids

One line each. Ids marked † are proposed here or in `QUEST_ARCHITECTURE.md` and are C2. Sibling documents may register further ids; this table is the union point and must be kept complete.

### 8.1 Terms

| Name | Definition |
|---|---|
| The Still | What was before the world; no time, change or memory. |
| The Wanting / the Kernel / the Witness | The first desire; its root-heart form; its walking form (Orrin). R5. |
| Thirn | True ancient name of the World Tree. R3. |
| The Mother-Bough / Rootmother / Allmother Tree | Church and common names for the World Tree. |
| The Underbough; Ismere | The world; the known continent. |
| The Quick | The Tree's sap; life and magic. |
| The Grain; the Canopy Above | The Tree's heartwood, memory of the dead; the Church's name for it as paradise. |
| Rings | Years. |
| The Firstfruit / the Seven Boughs | The seven gods. |
| The Refusal | The Firstfruit's refusal to be seeds. R5. |
| The Briar | The Tree's harvesting growth. |
| The Hush; Hush-well | The Still's return; a place where it has opened. |
| The Unrooted; Hollow; Echo | Severed, deathless people; an emptied Unrooted; one of several simultaneous selves. |
| The Thornwake; the Wake | The night of autumn 1,186 YC; the present era. |
| The Fellwar / the Ascension | The war that killed the gods / the Church's name for it. |
| The Crownfall | Edrec's killing of Aurenthal at Aurenhold, 1 BYC. |
| The Red Supper | Karrow eaten by his clans, 212 BYC. |
| Dorrach's Bargain | Dorrach's death by agreement, 140 BYC. |
| The Dissolution | Mereth Vey's self-dissolving, 61 BYC. |
| The Godless Covenant / the Covenant | The secret pact of Year 0 / its public face. |
| The Root-Tithe | Aldervane payment of living people to the root. |
| Memory-salt | Crystallised memory from the Mere. |
| The Vhalic Letters | Vhal's forbidden writings; root of necromancy. |
| Oathcraft; Oathbreak; Greenspeech; Rootspeech; the Red Inheritance (the Hunger); Grainreading | The traditions of magic and their forbidden or shadow forms. |
| The Ledger | The player's journal, in Orrin's hand. |
| YC / BYC | Year of the Covenant / before it. |
| The Great Tithe | Crayle's planned mass tithe at Emberwick on the anniversary. |
| The Great Index | Tessaly's record, Age of Crowns. |
| The Schism of Lamps | Church schism, 702–742 YC. |
| The Grey Fever | Epidemic, 1,172–73 YC. |
| The Thaneswar; the Salted Moot | Karrowmark war; the peace-feast massacre of 1,181 YC. |
| The Silent Gallery | First Hush-well, Kharn Dorrach, sealed c. 985 YC. |
| Leaf-giving | Kindred custom: the old walk into the Wood to be absorbed. |
| Grafting | Greenoath craft of setting living wood in the dying. |
| The Tidal Rite | Saltwrit religion: drinking the Mere, sharing memory. |
| The Wrought | Stone-touched delvers of Kharn Dorrach. |
| Moss-Speaker | Kindred druid. |
| The Lamplit; the Reliquarists; Almoners of the Bough | Canopy orders: inquisitors; corpse-miners; charitable order. |
| The Inner Ring | The Vigil's initiated core. |

### 8.2 Gods

Aurenthal (the Crown-Fruit) · Mereth Vey (the Tidewife) · Dorrach (the Underwright) · Sibbeleth (the Thousand-Leaf) · Karrow (the Red Bough) · Tessaly (the Loom-Eyed) · Vhal (the Unwept). Fates: cf.031–039.

### 8.3 Places and regions

| Name / id | Definition |
|---|---|
| `region.briarmarch` — the Briarmarch | Fallen Crownlands of Veldrenn. Launch region 1. Contains Emberwick, the Tithe Road, Harrowfield, Caer Aldren. |
| `region.sibbelwood` — the Sibbelwood | The forest that is Sibbeleth. Launch region 2. |
| `region.saltwrit_mere` — the Saltwrit Mere | The inland sea (Mereth Vey) and Port Vey. Launch region 3. |
| `region.glass_barrens` † — the Glass Barrens | Ruins of Kesh-Amaruth. Age II. |
| `region.karrowmark` † — Karrowmark | Northern thanedoms. Age II. |
| `region.aurenhold` † — Aurenhold | Seat of the Canopic See, on Aurenthal's grave. Age III. |
| `region.vessarine` † — Vessarine | City of Indices. Age III. |
| `region.kharn_dorrach` † — Kharn Dorrach | Deepholds in Dorrach's corpse. Age IV. |
| `region.underroot` † — the Underroot | Beneath the Tree. Age V. |
| Kingdom of Veldrenn; Caer Aldren | Heartland kingdom; its capital, fallen on the Thornwake. |
| The Under-Vault | Beneath Caer Aldren's throne: the Tithe's stair, office and well. |
| The Tithe Road; Tithe Road Catacombs; Saint Edrec's Chapel | Pilgrim road to Caer Aldren; burial vaults beneath it; the chapel over them. |
| Emberwick; the Ledgerhouse; the Tithing Field | Refugee hub town; Orrin's registry; the common south of the wall. |
| Harrowfield | Briarmarch village that tithes willingly. |
| Low Tarn | Kindred lake-grove village; Liath's home; guarded by the Tarnwatch Hart. |
| The Moot of Hollows | Governing assembly (and site) of the Kindreds. |
| The Unspoken Glade | First Hush site seen in play; a forgotten village. |
| The Heartgrove † | Where the Thousand-Leaf Choir gathers. |
| Port Vey; the Drowned Quarter †; the Salt Exchange † | Saltwrit capital; its flooded old city; its market. |
| The Mere | The inland sea. |
| Harrowstead; the Red Moot | Seat of Karrowmark's High Thane; its assembly. |
| The Nine Anvils | Guild-government (and seat) of Kharn Dorrach. |
| Old Ysmar; Kesh-Amaruth | Lost civilizations (cf.042, cf.048). |
| Hallowmere Keep † | Seat of the Court-in-Exile (cf.097; unconfirmed). |
| Harrow Cross † | Briarmarch gaol town. |

### 8.4 Factions

`faction.canopy` the Sevenfold Canopy · `faction.aldervane` House Aldervane / Court-in-Exile · `faction.vigil` the Oaken (Thorn) Vigil · `faction.marginalia` the Marginalia · `faction.briarsworn` the Thornwake Communion · `faction.quietists` the Hushed Chapter · `faction.wakeful` the Wakeful · `faction.tallyhouses` the Tally-Houses · `faction.greenoath` the Greenoath · `faction.lastaxe` the Last Axe · `faction.lectorate` the Lectorate of Vessarine · `faction.redmoot` the Red Moot · `faction.nineanvils` the Nine Anvils. One-line truths: CANON §7.

### 8.5 People

| Name (id) | Definition | Alive in 1,187? |
|---|---|---|
| Ser Maelis Corvane | Warden player character. | Unrooted |
| Liath Fenmoor | Druid player character. | Unrooted |
| Dregan Vosk, the Oathless | Ravager player character. | Unrooted |
| Lector Isidore Kell | Necromancer player character. | Unrooted |
| Orrin Tallow (`npc.orrin_tallow`) | Ledger-Keeper of Emberwick; the Witness. | — (not a mortal) |
| Captain Jessamy Roake (`npc.jessamy_roake`) | Leader of the Wakeful. | Yes |
| Father Emeric Holloway (`npc.emeric_holloway`) | Canopy chaplain of Emberwick. | Yes |
| Tomasin "Wick" Wick (`npc.tomasin_wick`) | Copyist; secretly Marginalia. | Yes |
| Brenna Colt (`npc.brenna_colt`) | Smith of Emberwick. | Yes |
| Factor Piero Lank (`npc.piero_lank`) | Tally-House factor in Emberwick. | Yes |
| Hale Thornless (`npc.hale_thornless`) | Greenoath dissenter; guide. | Yes |
| Sister Penitent Ruth (`npc.sister_penitent_ruth`) | Lapsed Briar-Sworn. | Yes |
| King Aldric IV Aldervane (`boss.rooted_king`) | The Rooted King. | Rooted; dies in `mq.a1.17` |
| Princess-Regent Iselde Aldervane | Tobren's mother; leads the Court-in-Exile. | Yes |
| Prince Tobren Aldervane (`boss.thornling_prince`) | Child-heir; the Thornling Prince. | Yes (fate by flag) |
| Edrec Aldervane, "the Anointed" | Founder of Veldrenn; killed Aurenthal. | Dead c. Year 0 + |
| Vigil-Marshal Edmund Crayle | Age I antagonist. | Dies in `mq.a1.33` |
| Chancellor Ludovic Marr, the Quiet Hand | Age II antagonist. | Yes |
| Hierophant Seraphine Vauclaire | Age III antagonist; effective ruler of the Canopy. | Yes |
| High Canon Aubert IX | Figurehead of the Canopy. | Yes |
| The Abbot of No Name | Vhal; leader of the Quietists. | Unrooted |
| Perpetua Sorn, the Rubricator | Leader of the Marginalia. | Yes |
| Mother Agnes Tarrow, the First Pricked (`boss.first_pricked`) | Leader of the Communion. | Yes |
| Tallymistress Corenza Marlo (`boss.the_brimming`) | Leader of the Tally-Houses. | Dies in `mq.a1.29` |
| Grove-Mother Maedra Hollowroot (`boss.grove_mother`) | Greenoath leader; Liath's mentor and grafter. | Fate by flag |
| Axe-Father Bodrek Gant | Leader of the Last Axe. | Yes |
| Provost Hesper Lune | Head of the Lectorate. | Yes |
| High Thane Vorga Redmaw (`boss.redmaw`) | Ruler of Karrowmark. | Yes |
| Forge-Regent Ulla Brannoch | Head of the Nine Anvils. | Yes |
| Thane Gorrim Harrow, the Salt-Host (`boss.salt_host`) | Host of the Salted Moot. | Yes |
| Vara Harrow | Gorrim's daughter; Dregan's lover. | Yes |
| Linnet Kell; Linnet-Who-Is-Not (`boss.linnet`) | Isidore's daughter (d. 1,173); the reading he raised (1,178). | Dead; abroad |
| Othmar Kesh, the One Name (`boss.one_name`) | Last king of Kesh-Amaruth. | See `BOSS_BIBLE.md` |
| Brother-Sexton Hollin Marsh (`boss.sexton`) | Gravedigger of the Tithe Road. | Dies in `mq.a1.03` |
| Ser Aldous Penn, the Gate-Thorn (`boss.gate_thorn`) | Vigil knight grown into the Great Gate. | Dies in `mq.a1.13` |
| Captain Tamsin Brine, the Undrowned (`boss.undrowned`) | Unrooted blockade-runner. | Unrooted |
| Reliquarist-Prime Benedek Soule (`boss.marrow_miner`) | Head of the Reliquarists. | Yes |
| The Thousand-Leaf Choir (`boss.thousand_leaf_choir`) | A waking shard of Sibbeleth. | Scattered in `mq.a1.24` |
| The Tarnwatch Hart (`boss.tarnwatch_hart`) | Guardian of Low Tarn. | Fate by flag |
| The Leaf-Given Host (`boss.leaf_given_host`) | The absorbed elders, walking. | — |
| The Auditor of Tides (`boss.auditor_of_tides`) | Tally-House construct of sold memories. | Destroyed in `mq.a1.28` |
| Aurenthal's Husk (`boss.crown_fruit_husk`) | The god's animated corpse. | — |

**Elites (`elite.*`, CANON §11):** Old Tam Thistle, the Hedge-Reeve · Sister Oda of the Open Hand · Ser Wymond the Twice-Sworn · the Tithe-Bearer of Harrowfield · Pollen-Blind Jory · the Rood-Hound Mercy · Grandmother Rushlight · the Unleafed Stag · Senna Mosswake, the Forsworn Speaker · the Hollow that Hums · Brackenjaw · Bosun Hake Many-Lives · the Pearl-Eyed Notary · Mistress Quill-and-Brine · the Low-Tide Choirmaster · Skarn Bitterhand · Lamplit Inquisitor Clothilde Marne · the Vizier's Empty Robe · Gallery-Warden Hod the Unheard · the Page Who Reads Ahead.

**Enemy families (`enemy.<family>.*`):** `briar_dead` (Pricklings, Thornhusks, Briar-hounds, Tithe-bearers) · `thorn_vigil` · `sibbel_kin` · `brine_drunk` · `hushed` (the Hushed and Hollows) · `reliquary` · `red_moot` · `remembered`.

**Minor names from `QUEST_ARCHITECTURE.md` (C2):** Ansel Pike · Reeve Alys Cotter · Dame Petra Hallow · Orrish Tarn · Marta Dunn · Nell · Davy Rook · Ivo Reedmere · Corwin Aldermoss · Elowen Trask · Sabelo Ferris · Pia Lowe · Kit Marrack · Hesta Quillan · the *Patient Debt* · House of Marlo.

### 8.6 Id prefixes

CANON §13: `region.` `faction.` `npc.` `boss.` `elite.` `enemy.` `item.` `lore.` `dlg.` `flag.`; quests `mq.a<n>.<nn>` `fq.<faction>.<nn>` `pq.<class>.<nn>` `sq.<region>.<nn>` `we.<region>.<nn>`.
**Proposed additions (pending amendment A-0001):** `loc.` locations · `jrn.` Ledger entries · `enc.` encounters · `rt.` reward tables · `cf.` ledger facts · `OM-`/`OQ-` mysteries · sub-namespaces `flag.sq.*`, `flag.account.*`, `flag.<class>.*`.

## 9. Validation rules for the content-validation tool

The tool cannot judge prose. It can make most continuity errors impossible to ship by accident. Rules prefixed `E` fail CI; `W` warn and require an acknowledged waiver in the change.

### 9.1 Identity and reference

- **E-ID-01** Every id is unique across all content, matches its prefix grammar, and is lowercase snake_case.
- **E-ID-02** No id present in the previous released manifest is missing or renamed (retired ids move to a `retired` list and remain reserved).
- **E-ID-03** Every reference (`npc.`, `boss.`, `loc.`, `lore.`, `flag.`, `dlg.`, quest ids, `item.`, `rt.`) resolves to a definition.
- **E-ID-04** Every proper noun tagged in text (`{{npc.orrin_tallow}}` style tokens; display names are injected from data) resolves. Free-typed canon names in strings are flagged by dictionary match → **W-ID-05** (use the token so renames stay possible).
- **E-ID-06** Placeholder tokens such as `[NAME — RESERVED]` block a release build.

### 9.2 Reveal-tier gating

- **E-RT-01** A definition's `revealTier` ≥ the maximum tier of every fact (`cf.*`), lore item and flag it references.
- **E-RT-02** A definition with `revealTier` *n* must be unreachable before Age *n*: its prerequisites, location availability and content flag must imply completion of the relevant earlier content (computed over the quest graph).
- **E-RT-03** **Sealed-term list.** Player-visible strings in content of tier < T may not contain terms sealed until T (case-insensitive, with inflections). Seed list:
  - sealed until R5: `Witness`, `the Wanting`, `Kernel`, `the Refusal`
  - sealed until R4: `the Hush`, `Hush-well`, `the Still`, `the Remembered`
  - sealed until R3: `Thirn`, `the Grain`, `Godless Covenant`, `deicide`, `Fellwar` (the Church term `Ascension` is R0)
  - sealed until R2: `One Name` (except the bare place-name `Kesh` / `Glass Barrens` in `mq.a1.34` and `sq.emberwick.03`), `Red Supper`
  - Exceptions are per-string waivers recorded in §4.3's foreshadowing table.
- **E-RT-04** Sealed terms may not appear in asset filenames, achievement ids, cosmetic names, store copy or analytics event names at any tier below their own (these leak through data-mining).
- **W-RT-05** Any Orrin (`npc.orrin_tallow`) line in tier < 5 content containing first-person statements about his age, origin or nature requires narrative review sign-off.

### 9.3 Chronology and state

- **E-CH-01** Date sanity. Every dated fact parses to a YC/BYC value; BYC dates count down to 0; nothing is dated after the content's "present" (1,187 YC for Age I; later Ages declare their present). Derived ages are checked: e.g. Linnet born 1,162, died 1,173 aged 11; Isidore 52 in 1,187; Tobren 9; the Thornwake 1,186.
- **E-CH-02** Fixed anchors (cf.031–053 dates) are constants in the validator; any content literal that restates one with a different number fails.
- **E-CH-03** Dead characters do not appear. Each character has `lifeState` by story point (`alive`, `dead`, `rooted`, `unrooted`, `hollow`, `scattered`, `by_flag`). A character may be a speaker or quest giver only where reachable conditions imply a living/present state. Conditional deaths (e.g. Maedra, Wymond, the Hart, Tobren on `mercy`) require the content to test the flag.
- **E-CH-04** Historical figures (Edrec, Othmar Kesh, the gods) may appear only via `lore.*`, memory vignettes or boss definitions that declare `manifestation` (husk, record, shard).
- **E-CH-05** A character's `misremembers` lines may contradict only facts on that character's allowed-misremembering list.
- **W-CH-06** Any numeral in prose near a canon date (±5) that does not match is flagged.

### 9.4 Quest and flag integrity (lore-relevant subset)

- **E-QF-01** Every flag has ≥1 setter and ≥1 reader (shipped or registered as a future reader with an owner).
- **E-QF-02** Enum flags are only compared against declared values; released values are never removed.
- **E-QF-03** No unreachable quest state; no quest whose prerequisites are unsatisfiable on any flag assignment; `mq.a1.31` ally minimum is satisfiable on every assignment.
- **E-QF-04** Every outcome has a reward table (possibly empty by explicit declaration) and at least one Ledger entry.
- **E-QF-05** Party-decision count per Age ≤ its declared budget (Age I: 12).
- **E-QF-06** Pre-written Ledger entries per Age ≤ declared budget (Age I: 4, at the registered quests only).

### 9.5 Voice and law (assisted checks)

- **W-VL-01** Ledger entries must carry `reviewedForLaw11: true`. Missing → warn in dev, fail on release branch.
- **W-VL-02** Ledger entries containing unattributed assertions about items in §7 (keyword match: *ascended*, *anointed*, *paradise*, *punishment*…) are flagged for attribution.
- **W-VL-03** Hush-tagged enemies and locations must have no `bark` or `dlg` definitions and blank nameplates (OM-01 guard rail).
- **W-VL-04** Naming-palette lint: new `npc.*` definitions declare `culture`; names are checked against that culture's phoneme list (CANON §6) and against existing names for near-collisions (edit distance ≤ 2).
- **W-VL-05** Class-conditional options on a main quest must not be the only transition out of a stage (cf.068).

### 9.6 Reports

`lore refs <id>` (all references) · `lore tier-map` (facts by first reachable point) · `lore diff <manifestA> <manifestB>` (facts whose references changed) · `lore sealed-scan` (E-RT-03/04 over all strings and asset names). All are part of the release checklist.

## 10. Writer's checklist

Before writing:
- [ ] Read `CANON_CORE.md` §1–3 again. Then the ledger rows your piece touches.
- [ ] Decide the piece's **reveal tier**. What is the latest-tier fact it relies on? Is the piece reachable only after that?
- [ ] Does it brush an open mystery (§6)? If yes: stay inside the guard rails, or stop and propose an amendment.
- [ ] Does it touch a deliberate contradiction (§7)? Then **attribute** — who says so, and why would *they* say it that way?

While writing:
- [ ] Every claim in a character's mouth is something that character could believe, in their culture's voice and naming palette.
- [ ] Nobody explains the cosmology. People explain their corner of it, wrongly or partially.
- [ ] If Orrin speaks: he omits, he never lies, he never menaces, he never misremembers you. If it is a Ledger entry: law 11, third person, past tense, attributed where contested.
- [ ] If someone who knew a player character speaks: one detail slightly wrong.
- [ ] Class-specific lines add texture; they never carry required information.
- [ ] The Briar *keeps* (vivid, crowded, voiced). The Hush *forgets* (pale, silent, unnamed). Never swap their sensory language.
- [ ] Magic costs. If a spell, miracle or relic does something, say (to yourself, and ideally in the fiction) where the Quick came from.
- [ ] Dates: use YC/BYC; check against §5.3. Ages: check arithmetic.
- [ ] New proper noun? Check §8 for collisions; follow the palette; give it an id; add it to §8.
- [ ] New decision? It needs a flag, a setter, a reader, a row in the quest document's register — and it must fit the Age's decision budget.

Before submitting:
- [ ] Add or update ledger rows (§5) for every new fact; set canon tier (usually C2 → C1 on approval) and reveal tier.
- [ ] If you showed evidence of a later-tier fact, register it in §4.3.
- [ ] Run `content-validation` (`lore sealed-scan`, `lore refs`). Zero errors; waivers explained.
- [ ] Add a changelog line (§11) if canon changed.
- [ ] Ask: *would a player who only follows quest markers still understand this? Would a player who reads everything learn something more?* Both must be yes.

## 11. Changelog

| Canon | Date | Change | Approved by |
|---|---|---|---|
| **0.1** | 2026-11-28 | Initial canon core (`CANON_CORE.md`). Ledger seeded: cf.001–cf.087 (C0). Open mysteries OM-01–08 registered. Reveal schedule and Orrin ladder enforcement defined. | Pending owner approval (Phase 0) |
| 0.1 (prov.) | 2026-11-28 | Provisional facts from Phase 0 quest design registered: cf.088–cf.098 (C2). Secondary questions OQ-01–05 opened. | Pending |
| — | — | **Pending amendment A-0001 (addition):** extend CANON §13 id prefixes with `loc.`, `jrn.`, `enc.`, `rt.` and the flag sub-namespaces. No fact changed. | Pending |
| — | — | **Pending amendment A-0002 (addition):** confirm or replace "Hallowmere Keep" as the seat of the Court-in-Exile (cf.097) against `WORLD_BIBLE.md`. | Pending |
| — | — | **Pending reconciliation R-0001:** align `flag.a1.tobren_fate`, `flag.a1.maedra`, `flag.a1.tarnwatch_hart`, `flag.a1.wymond` outcomes and Tamsin Brine's survival (cf.094–095) with `BOSS_BIBLE.md` alternative outcomes; align class slot details (`QUEST_ARCHITECTURE.md` §6.2) with `CHARACTER_BIBLE.md`. | Pending |

On owner approval of Phase 0: promote cf.088–098 as amended to C1, close A-0001/A-0002/R-0001, and tag **Canon 1.0**.

## 12. Names introduced in this document

No new in-world proper nouns. New **process** identifiers only: canon tiers C0–C3/CX; reveal tiers R0–R5/RX; ledger fact ids `cf.001`–`cf.098`; mystery ids `OM-01`–`OM-08` and `OQ-01`–`OQ-05`; amendment ids `A-0001`, `A-0002`; reconciliation id `R-0001`; validator rule ids (`E-ID-*`, `E-RT-*`, `E-CH-*`, `E-QF-*`, `W-VL-*`); proposed region ids `region.glass_barrens`, `region.karrowmark`, `region.aurenhold`, `region.vessarine`, `region.kharn_dorrach`, `region.underroot`; proposed npc ids for hub characters (`npc.orrin_tallow`, `npc.jessamy_roake`, `npc.emeric_holloway`, `npc.tomasin_wick`, `npc.brenna_colt`, `npc.piero_lank`, `npc.hale_thornless`, `npc.sister_penitent_ruth`). In-world names first used in `QUEST_ARCHITECTURE.md` are listed in that file's final section and mirrored in §8.5 above.
