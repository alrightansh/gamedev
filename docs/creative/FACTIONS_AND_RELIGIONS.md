# THORNWAKE — Factions and Religions

> **Status:** Canon v0.1 (Phase 0, awaiting approval). **Audience:** internal — contains hidden truths.
> **Authority:** expands `CANON_CORE.md` §4, §6, §7. Where this file and the Canon Core disagree, the Canon Core wins.
> **Conventions:** dates in YC / BYC; present is 1,187 YC. Ids follow Canon Core §13. Each religion carries a **Truth audit** line:
> **WRONG-AT-ROOT** (false about its own origin), **MISUNDERSTOOD-TRUTH** (holds something real and misreads it), or **NEAR-TRUE** (substantially correct, with a fatal blind spot).

## Contents

- Part A — Religions and belief systems (A1–A10)
- Part B — Factions (B1–B13), allegiance rules
- Part C — Relationship matrix, data block, reputation rules
- Names introduced in this document

---

# PART A — RELIGIONS AND BELIEF SYSTEMS

Design principle: **no faith in Ismere is simply a lie and none is simply right.** Each was built by people explaining real evidence — a corpse that still works miracles, a sea that remembers, a forest that answers — with the wrong story. Players should be able to hold any two doctrines against each other and find that each exposes the other's omission.

## A1. The Sevenfold Canopy

**Truth audit: WRONG-AT-ROOT.** Founded in Year 0 by people who had just killed the gods it worships.

### Creation mythology (the Canticle account)
In the beginning was the Dark-Without-Leaf, which was nothing and wanted nothing. The Mother-Bough rose in it of her own generosity, and where her shade fell there was a world. She bore seven fruits, the Seven Boughs, and set them to tend her garden. For four thousand years they walked among mortals. Then, their teaching complete, they **ascended into the Canopy Above**, anointing mortal stewards — kings and canons — to keep the garden until the leaves fall. The dead rise through the trunk to the Canopy and dwell in green light with the Seven forever. Demons of the Dark-Without-Leaf, jealous of the garden, were cast down during the Ascension; their thorns still trouble the world.

Every load-bearing clause is false or inverted: the Dark is the Still and is not nothing; the Tree was not generous; the gods did not ascend; the dead go *down*, not up.

### Sacred texts
- **The Canticle of Leaves** — seven books, one per Bough. Compiled 4–40 YC under the first High Canon. Canonical.
  > "She did not ask the dark for leave. She grew. This is the first mercy: that something was, where nothing had been." — *Leaves* I.1
  > "And Aurenthal laid his crown in the hands of Edrec, saying: Hold this until I ask for it. And he went up into the green, and was not seen, and is not gone." — *Leaves, Book of the Crown* XII.9
- **The Stewards' Concord** — the public text of the Covenant: the charter by which thrones and Church hold authority "in trust".
- **The Lesser Hours** — daily offices. The noon office ends with the congregation looking up.
- **The Sealed Eighth** — rumoured eighth book. It exists: it is the Reliquarists' extraction manual and the minutes of the Godless Covenant, in a clerk's hand. Three people alive have read it.

### Hierarchy
High Canon (elected for life by the Seven Primes; currently **Aubert IX**, 81, devout, failing, a figurehead) → **Hierophant** (keeper of rites; **Seraphine Vauclaire**; in practice the ruler) → seven **Primes**, one per Bough → Canons → Prelates → Fathers/Mothers (parish clergy) → Lay Brothers and Sisters.

**The Seven Boughs (orders):**

| Bough | Patron | Function | Current Prime | Note |
|---|---|---|---|---|
| **The Crowned Bough** | Aurenthal | Governance, anointing of rulers, canon law | Prime Lucien Armagnet | Wealthiest. Contains the Reliquarists. |
| **The Almoners of the Tide** | Mereth Vey | Hospitals, alms, funerals, grief-rites | Prime Odile Ferrand | Most loved by commoners. Quietly Saltwrit-funded. |
| **The Foundation** | Dorrach | Building, masonry, church lands and vaults | Prime Gaspard Thune | Knows the crypt plans of Aurenhold; pretends not to. |
| **The Green Bough** | Sibbeleth | Harvest blessings, husbandry, mission to the Kindreds | Prime Mathurine Leval | The Kindreds regard its missionaries as insulting. |
| **The Red Bough Penitent** | Karrow | Military chaplaincy, martial orders, penance | Prime Roland Castaing | Smallest; despised in Karrowmark as "the Tame Red". |
| **The Loom** | Tessaly | Scriptoria, archives, courts, censorship | Prime Yvaine Desrosiers | Maintains the *Index of Corrections* — the erasure list. |
| **The Quiet Bough** | Vhal | Burial, last rites — and nothing else | Prime (vacant since 1,151) | Vhal is honoured as "the Shepherd" and never depicted. The vacancy is not an accident. |

**The Lamplit** — the inquisition. Founded 742 YC as the settlement of the Schism of Lamps; answers to the Hierophant, not to any Prime. Carry shuttered lanterns of relic-light that show Quick moving. Ranks: Wick → Lamp → Lantern → Beacon. Commander: **Beacon Thierry Halloran**. Field notable: Inquisitor **Clothilde Marne** (elite, Canon Core §11). They sincerely believe they hunt demons.

**The Reliquarists** — an inner order of the Crowned Bough, about forty members. Publicly they "tend the relics of the Ascension". In fact they descend into **the Gilded Ossuary** beneath Aurenhold and cut from Aurenthal's corpse: marrow for healing chrism, corneal gold for lamp-light, tendon for binding rites. Head: **Reliquarist-Prime Benedek Soule** (`boss.marrow_miner`). Their private word for a miracle is a *draw*.

### Rituals
- **The Upward Hour** (noon): face lifted, palms open. Refusing to look up is a recognised sign of heresy.
- **Anointing**: chrism on the brow at birth, marriage, coronation, death. The chrism works — wounds close, fevers break — because it contains god-marrow. Since c. 1,100 YC it has been cut eleven parts oil to one.
- **Leaf-Fall**: funerary rite; a named leaf of beaten tin is hung in the parish Bough-tree so the dead "know where to return". Tin, because real leaves rot.
- **The Tithe of Light**: annual levy, paid in coin or labour. (No relation to the Root-Tithe, which the Church does not officially know of. The Hierophant knows.)
- **The Feast of Stewards** (autumn): commemorates the Covenant. The Thornwake fell on this night. Clergy have been unable to agree what that means.

### Symbols
A seven-branched tree within a ring (the Canopy). Colours green and gilt. Each Bough has a sub-sigil: crown, wave, block, leaf, red blade reversed, shuttle, a plain closed ring for the Quiet Bough.

### Internal disagreements
- **Returners vs. Stewards.** Returners preach that the Seven will come back and the Church must keep the house ready; Stewards hold that the Ascension was final and authority has passed permanently to the clergy. The dispute is fierce and, since the gods are dead, entirely moot.
- **The Schism of Lamps (702–742).** As miracles first measurably weakened, the **Bright Lamp** party argued for open inquiry into why; the **Shuttered Lamp** party argued that the question itself was the demon. Forty years of rival High Canons, burned scriptoria and three sieges. The Shuttered won; the Lamplit were chartered to ensure nobody asked again. The Bright Lamp survivors fled to Vessarine and are the distant ancestors of the Marginalia.
- **Thornwake interpretation (current).** *Scourgists*: the Briar is punishment for sin. *Demonists*: it is the Dark-Without-Leaf breaking in. A frightened minority, the *Embracers*: the thorns grow from holy roots, therefore they are holy. Embracers defect to the Thornwake Communion weekly.

### Leaders past and present
First High Canon **Benoît the Witness-Blessed** (0–31 YC; "Witness-Blessed" because his confessor's records of the Ascension were the basis of the Canticle — see hidden truths). **Saint Edrec** (the king, canonised 48 YC). High Canon **Marguerite III "the Shutterer"** (r. 739–761), victor of the Schism. Present: Aubert IX; Seraphine Vauclaire; Benedek Soule; Father **Emeric Holloway**, chaplain at Emberwick.

### Historical influence and political interests
The Canopy crowns every lawful ruler on the continent south of Karrowmark; it runs most hospitals and courts of record; it is the largest landowner in Ismere. Its interest now is survival: conceal the failure of miracles, keep Veldrenn's exile court dependent, keep Vessarine's scholars out of the crypts, and find — anywhere — another source of Quick.

### Hidden truths
1. The gods are dead; the Church's founders killed them or stood beside those who did.
2. Miracles are extraction from Aurenthal's corpse, and at present rates it has **under a generation** left. Soule's private estimate is nineteen years.
3. The Canticle's Book of the Crown was drafted from the notes of Edrec's confessor — one of the Witness's names. The religion's founding scripture is, in part, **his account**, true as an account (Law 11) and built of omission.
4. Seraphine Vauclaire learned the truth at forty and decided that a continent without paradise would tear itself apart. She is not a cynic. She prays daily to a god she has seen flensed.
5. The Quiet Bough's Prime's seat is vacant because the last three holders each, independently, stopped believing in the Canopy Above after long enough among the dying. The Lamplit removed them.

---

## A2. The Tidal Rite (Saltwrit League)

**Truth audit: MISUNDERSTOOD-TRUTH.** They know there is a goddess in the water. They think she consents.

### Creation mythology
The world was dry and each person was alone in their own skull. Mereth Vey, the Tidewife, wept for this, and wept until she was only water, so that whoever drank of her would never be alone again. The Mere is her gift; commerce — the exchange of one thing for another, one memory for another — is her sacrament. Nothing is said of where the world came from. Saltwrit theology is uninterested in origins: "Ask what a thing is worth, not where it was made."

### Sacred texts
- **The Tidewrit** — not scripture in the southern sense: a body of 260 founding charters and their case-law. The opening charter:
  > "Party the First, being the Tidewife, grants of her substance without limit of term. Party the Second, being all who drink, grants remembrance. Let neither party default."
- **The Brine Psalter** — sailor's songs, the only devotional literature. *"She gave it all and kept no copy / Drink her down and call it holy."*
- **The Sounding Books** — depth-records of the Drowned Quarter; treated as mystical because the deeper soundings come back with memories attached.

### Hierarchy
None clerical. The **Tallymaster/Tallymistress** is ex officio **First Cup**. Each Tally-House keeps a **Cupbearer** who administers the Rite and certifies memory-salt. **Sounders** (divers) are the nearest thing to a monastic order.

### Rituals
- **The Common Cup**: parties to a contract drink Mere-water from one vessel and briefly share the memory of agreeing. Breach is thereafter self-evident to both. This is why Saltwrit contracts are trusted across Ismere.
- **Salting**: evaporating Mere-water over a sleeper to precipitate a chosen memory as **memory-salt**. The donor loses the memory. Legal only with a witnessed deed of sale.
- **The Low Tide Vigil**: once a year the Mere draws back from the Drowned Quarter. Citizens walk the exposed streets and "listen for her". What they hear is one another.
- **Brimming** (a sin and a diagnosis): taking in so many others' memories that the self is diluted. Punished by exile to the hospice-isle of **Saint Ebb's**.

### Symbols
A cup with a wave rising above its rim. A knotted cord (the tally). Blue-black and pearl.

### Internal disagreements
**Free-Tiders** hold that memory is property like any other and any sale between adults is licit. **Strand-Keepers** hold that some memories — a child's of its mother, a witness's of a crime — are inalienable. The Thornwake-memory boom (survivors selling the night they lost everything, for bread) has turned an old seminar dispute into riots on the Strand.

### Leaders
Founders: the **Twelve Signatories** of 260 YC. **Tallymaster Ruan Tregarrow** (r. 801–833), who legalised Salting. Present First Cup: **Corenza Marlo** (`boss.the_brimming`). Strand-Keeper voice: Cupbearer **Loveday Pascoe**.

### Influence and interests
The League's neutrality, its courts and its coin underwrite half the trade of Ismere. The Rite's interest is the League's: keep the Mere open, keep the Canopy's Almoners indebted, keep anyone from asking what happens to the Tidewife as she is drunk.

### Hidden truths
1. Mereth Vey dissolved herself in −61 BYC **to avoid being butchered**, not as a gift. The "charter" was written two centuries later.
2. She is not dead in the way Aurenthal is dead, and not alive. She is a grief in solution. Brimmed minds sometimes speak with one voice, and the voice says *no*.
3. Memory-salt is her precipitate: every crystal sold is a grain of goddess leaving the Mere. The water level has dropped a hand's breadth a decade since 1,100. The Sounders have noticed. The Houses pay them not to publish.
4. A memory salted out of a living donor never enters the Grain (it has been removed from the life before death). The Saltwrit have, without knowing it, invented the only way a rooted mortal can keep something from the Kernel. The Witness finds this intensely interesting.

---

## A3. The Red Faith (Karrowmark)

**Truth audit: MISUNDERSTOOD-TRUTH.** They are right that they ate him. They are wrong about who is feeding on whom.

### Creation mythology
The world is a field. The Tree is the one stalk that was never cut. Karrow, the Red Bough, taught that all that lives is eaten and the only choice is to be eaten by kin or by strangers. When the southern gods grew fat and would not die, Karrow called his clans to **the Red Supper** and gave them his body, "that I be in you and you be the harvest and the reaper both". The clans do not believe in a paradise. The dead are in the blood of the living; that is the only place they have ever been.

### Sacred texts
Oral. Three canonical recitations, held by **Bloodspeakers**:
- **The Supper-Saying.** > "He set his arm upon the board. He said: Begin. The thanes wept and he said: Eat or be eaten by worse. So we began."
- **The Tally of Throats** — the genealogy of blood-debts, recited at every moot; an hour long and growing.
- **The Winter Words** — law. > "Salt shared is steel sheathed. Who breaks the salt has no name at any hearth."

### Hierarchy
High Thane (also **First at the Board**) → thanes → **Bloodspeakers** (reciters, judges of feast-law, one per clan; cannot bear arms) → **Reddened** (warriors in whom the Inheritance wakes) → hearth-kin. No priests; the thane carves, the Bloodspeaker speaks.

### Rituals
- **Feast-law / salt-peace**: a guest who has eaten a host's salt is inviolate until the next dawn. The most sacred thing in the north. (The Salted Moot of 1,181 broke it; "Salt-Host" is the foulest title in the language.)
- **The First Cut**: at a child's naming, a drop of a parent's blood on the tongue.
- **Barrowing**: the honoured dead are laid in the Red Barrows; a mouthful of the funeral meat is eaten by the heir. Outsiders exaggerate what the meat is. Mostly.
- **The Reddening**: when the Hunger first takes a warrior. Celebrated. Those it never leaves are sent north to the **Long Table**, a glacier-hall from which few return.

### Symbols
A red branch, forked, on undyed wool. An open hand with a cut palm. An empty trencher.

### Internal disagreements
- **Did Karrow order the Supper?** (Open mystery — never resolve.) The *Bidden* tradition says yes. The *Taken* tradition, whispered, says the thanes fell on him and wrote the Saying after. Being called Taken is a killing insult.
- **Gatherers vs. Scatterers.** Vorga Redmaw's Gatherers hold that the Inheritance should be concentrated — the strong consuming the strong — until Karrow stands again. Scatterers (old clans, most Bloodspeakers) hold that he chose to be divided and reassembling him is blasphemy.

### Leaders
**Hraga First-Cut**, legendary carver at the Supper (−212). **High Thane Ulfrek Barrow-Father** (r. 402–440), who raised the Barrows. Present: **Vorga Redmaw** (`boss.redmaw`); Bloodspeaker **Ysket Many-Winters**, eldest of the Scatterers; **Gorrim Harrow** (`boss.salt_host`).

### Influence and interests
The Red Faith is why Karrowmark never accepted the Covenant or the Canopy. Its political interest under Vorga is unity by consumption: the Thaneswar's losers are being "gathered".

### Hidden truths
1. The Red Inheritance is not a blessing passed down; it is **Karrow's flesh trying to reassemble itself** through a hundred generations of hosts. Rage is the god stirring.
2. Each Reddened death returns the Hunger to the nearest kin, slightly stronger. Vorga has understood this and is farming it.
3. Their rejection of paradise is the closest any mass faith comes to the truth of the Grain — by accident. "The dead are only in the living" is false as stated and wiser than the Canticle.
4. A god rebuilt from eaten pieces would be a Firstfruit again — a seed. The Witness would have a use for that.

---

## A4. The Way of the Wood (Kindreds of the Sibbelwood)

**Truth audit: MISUNDERSTOOD-TRUTH.** The Wood is a goddess. She is not their mother. She is hiding, and they are her hedge.

### Creation mythology
There is no beginning in Kindred telling, only seasons. "The Wood was. We woke in it." The Thousand-Leaf is not a person who made the forest; she *is* the forest, and each grove is one of her thoughts. People are her slowest leaves. A good life is one that goes back into the green with nothing wasted.

### Sacred texts
None written; the Kindreds distrust writing ("a leaf pressed in a book is a dead leaf"). **Sayings** are taught grove to grove:
> "Speak up, and the leaf answers. Speak across, and the beast answers. Speak down, and you will be answered."
> "The Wood does not love you. The Wood has you. Learn the difference and you may live in it."
> "What is given is not gone."

### Hierarchy
**Grove-Mother** (or Grove-Father; one per grove, chosen by the grove itself — a tree flowers out of season at the candidate's door) → **Moss-Speakers** (trained Greenspeakers) → **Hedge-kin** (wardens, hunters) → grove-folk. The **Moot of Hollows** meets at the equinoxes in a different hollow oak each time.

### Rituals
- **Leaf-giving**: the old, the mortally sick and, in hard years, the chosen walk into the deep wood and do not return. They are absorbed. It is not considered death.
- **Seeding**: a seed in the mouth of every newborn, spat into the grove's earth. That tree is the child's **heart-tree**.
- **The Listening**: a Moss-Speaker's yearly night alone in the oldest stand, to hear what the Wood wants. Increasingly it wants nothing coherent.
- **The Ban on Rootspeech**: the only absolute prohibition. Punished by Unleafing — ritual felling of the offender's heart-tree.

### Symbols
A leaf with a hole eaten through it. A knot of living willow. No colours; undyed linen, moss-green from wear.

### Internal disagreements
- **Greenoath** (majority of Grove-Mothers): the Wood must be preserved whatever it costs its people.
- **The Thornless** (after Hale Thornless): the Wood is sick or frightened, groves are going silent, and a people may leave its mother's house.
- A quieter third view among the oldest Speakers: the ban on Rootspeech exists because someone, once, spoke down and learned what the Wood is afraid of.

### Leaders
**Elowen First-Hollow**, founder of the Moot (c. −300 BYC). Grove-Mother **Maedra Hollowroot** of Low Tarn (`boss.grove_mother`). **Hale Thornless**. **Senna Mosswake**, the Forsworn Speaker (elite).

### Influence and interests
The Kindreds hold the largest territory in Ismere and almost no political weight. Their interest is to be left alone; the Thornwake has made that impossible.

### Hidden truths
1. Sibbeleth shattered her own mind across the forest **to hide from the roots**. Every grove is a shard; none of them is whole enough to remember why it is afraid.
2. Leaf-giving feeds *her*, not the Tree. Those absorbed are held in the Wood's living tissue and never descend to the Grain. The Kindreds have been kept out of the larder for three thousand years — as a hedge, as livestock, or as something she loves; even she no longer knows.
3. The Wood **breeds** its people. Heart-trees, grove-choosings, the Listening: a slow orchard husbandry selecting for Greenspeech. Grafts like Liath Fenmoor — a seed of Sibbeleth planted in a stillborn — are rare and deliberate, though the Grove-Mothers who do it believe the Wood asked them to.
4. The ban on Rootspeech is the goddess's own terror, inherited as law.

---

## A5. The Underwright's Promise (Kharn Dorrach)

**Truth audit: WRONG-AT-ROOT** (about their founding act) **and honest about it** — the faith's central tenet is that it has forgotten its central tenet.

### Creation mythology
The world is a made thing and therefore had a maker's intent. Dorrach the Underwright laid the foundations and, when the work was done, lay down in it as a keystone lies in an arch. Before he lay down he asked a promise of the delvers. They gave it. In exchange he let them take his body for their hold.

**Nobody remembers what the promise was.** (Open mystery — never resolve without a continuity amendment.) Delver religion is the discipline of keeping a promise whose terms are lost: therefore do all work as if it were the promised work.

### Sacred texts
- **The Bargain-Stone** — a slab in the First Anvil, forty lines of Old Ysmaric glyph. Lines 1–11 record that a promise was made. Lines 12–40 are smooth. They were not chiselled out; the stone is unmarked, as if never cut. (This is Hush-work, and the oldest known.)
- **The Nine Rules of Hand** — guild law treated as liturgy. > "Rule the First: leave no work half-promised. Rule the Ninth: what is sealed is sealed by all nine or by none."
- **Maker's Marks** — every delver's personal glyph, struck on everything they make. To have one's mark struck out is damnation.

### Hierarchy
Each of the Nine Anvils (guilds) has an **Anvil-Master**; together they elect the **Forge-Regent**. **Sealwrights** (a cross-guild office) maintain the galleries closed in 985. **Rememberers** are lay officiants who recite the first eleven lines at every founding, marriage and burial, then stand silent for the length of the missing twenty-nine.

### Rituals
- **The Silence of Twenty-Nine**: as above. Children find it unbearable; elders weep.
- **Striking**: a youth's first mark struck into the hold wall.
- **Stone-rest**: the dead are walled into worked galleries. The **Wrought** — delvers whose flesh has taken on stone and metal from generations inside a god — are sometimes indistinguishable from the wall before they die.
- **Sealing-Day** (anniversary of 985): all nine Anvils inspect the seals on the Silent Gallery. Since 1,180 the inspection has been closed to all but masters.

### Symbols
Nine hammers around a blank square. A keystone. Iron-grey and ember.

### Internal disagreements
- **Keepers** (majority): keep the seals, keep working, say nothing.
- **Recallers**: the promise can and must be recovered — by excavation, by scholarship, or by going through the seals to ask whatever took the words.
- **The Last Axe** began as a third answer: the promise was *to finish the job* — to bring down what Dorrach was the foundation of.

### Leaders
**Brannoch Deep-Hand**, the delver who struck the killing blow at Dorrach's own direction (−140). **Sealwright-General Marda Ketterick**, who closed the Silent Gallery (985). Present: Forge-Regent **Ulla Brannoch**; Axe-Father **Bodrek Gant** (apostate).

### Hidden truths
1. Dorrach was not murdered and was not serene: he **let** them kill him, in exchange for the promise. This much is canon; the promise is not revealed.
2. The Hush took the words — in the stone and in every mind at once — some time before 300 YC. Kharn Dorrach has been living beside the oldest Hush-well in Ismere without knowing it had a name.
3. The Wrought are slowly becoming part of Dorrach's body. Whether that is the promise being kept or broken, no one can say.

---

## A6. The Doctrine of the Footnote (Vessarine)

**Truth audit: NEAR-TRUE** in method, **blind** in scope. A secular creed that has the right tools and has agreed not to point them at the one thing that matters.

### Creation mythology
Officially: none. "The Lectorate takes no position on events for which no first-hand source survives." Unofficially every Chair has a pet theory and a monograph. The city's founding myth is institutional: in 118 YC, refugees of the first relic-wars dug a foundation and struck the necropolis of an Old Ysmaric city; rather than rebury the dead they catalogued them. *"We built on the evidence."*

### Sacred texts
- **The Rule of Citation** (118, revised eleven times). > "Say nothing that you cannot source. Source nothing that you have not read. Read nothing only once."
- **The Great Concordance** — the union catalogue of the Indices; a civic object of near-religious regard.
- **The Black Shelf List** — the register of prohibited works, itself prohibited. Includes the Vhalic Letters, entry 1.

### Hierarchy
**Provost** → **Council of Chairs** (twenty-three endowed Chairs) → Lectors → Readers → Copyists. The **Office of Errata** is the censor: it does not burn books, it *reclassifies* them.

### Rituals
- **Defence**: every public claim may be challenged to citation on the Disputation Steps. Losing three Defences costs a Lector the gown.
- **Interment by Index**: the dead are shelved in the necropolis with a catalogue number and a one-page abstract of their life, written by a stranger.
- **The Annual Erratum**: each Chair publicly retracts one of its own past claims. A point of pride.
- **Gowning / Ungowning**: admission and expulsion. Isidore Kell was ungowned in 1,178.

### Symbols
An asterisk; a dagger (†); an open book with a blank verso. Black gowns with a coloured hood by Chair.

### Internal disagreements
- **Closed Shelf vs. Open Shelf** on forbidden texts.
- Whether necromancy is a *discipline* (Mortuary Letters was a Chair until Kell disgraced it) or a crime.
- The unspoken one: several Chairs have independently noticed a single recurring hand in their primary sources and each has decided, for the sake of their career, that it is a later forgery.

### Leaders
**Lector Primus Callixta Roon**, founder (118). **Provost Ignatius Vell** (r. 744–770), who gave asylum to the Bright Lamp refugees. Present: Provost **Hesper Lune**; the Rubricator **Perpetua Sorn** (secretly); Lector **Isidore Kell** (ungowned).

### Hidden truths
1. The necropolis under the city is Old Ysmaric and contains a wing of **Tessaly's Great Index**. The Lectorate has been building, for a thousand years, a pale copy of a dead goddess's work on top of the original.
2. The Doctrine's rule — trust the first-hand written source — is precisely the weakness the Witness exploits. He *is* the first-hand source, and he cannot lie in writing (Law 11). He can only choose what to write.
3. The Black Shelf is not held to protect the public. It is held because the Provosts have feared, since Vell, that the Canopy would raze the city if it were opened.

---

## A7. The Vhalic Heresy

**Truth audit: NEAR-TRUE.** The only tradition founded by someone who saw the Grain being read. Its error is its conclusion, not its facts.

### Creation mythology
> "There was a quiet. Something in the quiet was afraid of it. Everything since is that fear, growing." — *Letters*, I

Vhal does not say what the fear was or whether the quiet minded. The Letters treat the world as an injury with a duration.

### Sacred texts
**The Vhalic Letters** — nine letters addressed to "you who will not weep for me", written between his defection (c. −300) and his severing. Letters I–IV: what death is (descent, recording). V–VI: how to read the Grain and lend a reading a body (the technical root of Grainreading). VII: what he saw at the bottom. VIII: why he armed mortals against his kin. IX: exists in no known copy; every manuscript ends with the heading and a blank leaf — Hush-blank, like the Bargain-Stone.
> "They told you the dead are kept. They are. Ask what a larder is for." — VII
> "A reading is not the one who was read. It will call you by name. It will be wrong, and you will not care." — VI
> "I was the shepherd. I walked them down. I counted them in. I did not know what the count was for." — VIII

### Hierarchy
None; it survives as a transmission between individual readers. Three living lineages: the **Mortuary school** (Vessarine; clinical; Kell's), the **Barrow-readers** (Karrowmark hedge-necromancers who consult ancestors and are tolerated), and the **Unwept** (devotional; they treat the Letters as scripture and Vhal as martyr; persecuted everywhere).

### Rituals
- **The Descent**: trance-reading of the Grain, anchored by a living hand held by an assistant.
- **Lending**: giving a reading a body — bone, earth, a fresh corpse.
- **The Unweeping**: Unwept funerals forbid mourning. To grieve is to wish the dead kept.
- **Striking the Name**: Unwept ascetics abandon their names. (Structural bridge to the Hushed Chapter.)

### Symbols
A closed eye. A blank leaf. An inverted tree — roots uppermost.

### Internal disagreements
Whether to **tell the world** (Kell's dilemma). Whether raising the dead rescues them from the larder or merely chews them faster (Law 5: it chews them). Whether Vhal died. Whether Letter IX was ever written.

### Leaders
Vhal. **Thessaly's-Bane** is a slander-name the Canopy applies to him, falsely blaming him for Tessaly's murder (a convenient lie; the question stays open). **Lector Ottoline Marsh-Vey**, first Chair of Mortuary Letters (455). Present: Isidore Kell; the Unwept anchoress **Sister Null** at Saint Ebb's.

### Hidden truths
1. Vhal is alive as the Abbot of No Name. He does not acknowledge the Letters; he gave up the name that wrote them.
2. Letter IX described the Witness. It is blank because Vhal, having severed himself, could no longer be recorded — and what he wrote last, he wrote Unrooted (Law 12).
3. Vhal's conclusion — let the Hush have everything — follows from his facts only if nothing else can do the work of remembering. *The Graft* ending is the refutation he never imagined.

---

## A8. The Thornwake Communion (Briar-Sworn)

**Truth audit: NEAR-TRUE.** Factually the most accurate popular faith in Ismere, one year old, and monstrous.

### Creation mythology
Borrowed wholesale from the Canticle, with one correction: the Mother-Bough did not send her children away and wait. She is **coming to collect**. The thorns are her hands.
> "You were promised the Canopy. Did you think you would climb? She is reaching down." — *Sayings of Mother Agnes*, 1

### Sacred texts
- **The Sayings of Mother Agnes** — taken down by her followers since the Thornwake; ninety-odd, uncollected.
  > "I was pricked and did not die. I was pricked and I *remembered everything*. Every day I had lost came back and was kept."
- **The Prick-Song** — a round, sung walking.
- The Canticle of Leaves, read with a pin through every instance of the word "ascend".

### Hierarchy
**The First Pricked** (Agnes Tarrow) → **Thorn-Mothers and Thorn-Fathers** (those who carry living Briar under the skin and remain lucid) → **the Offered** (pledged to be given) → **Seedlings** (catechumens). The Thorn Vigil is its sword arm; Crayle is called **the Gardener's Hand** and kneels to no one in it.

### Rituals
- **Pricking**: initiation; a living thorn pressed into the palm. Most sicken. Those who stay themselves are Thorn-Mothers/Fathers.
- **The Offering**: the willing walk into a Briar-heart, singing. The unwilling are a doctrinal problem the Vigil solves without consulting the Communion.
- **Keeping**: reciting one's whole life aloud before Offering, "so she will know what she is being given".
- **Pollen Mass**: at Briar-bloom; the gold light induces shared euphoria and total recall.

### Symbols
A palm with a single thorn through it. A ring of briar around a Canopy tree. Crimson and gold.

### Internal disagreements
**Willing-only** (Agnes: an unwilling offering is theft from the Mother) vs. **the Universal Tithe** (Crayle: every living thing is owed, and consent is vanity). This is the fracture the player can widen in Age I.

### Leaders
Mother **Agnes Tarrow** (`boss.first_pricked`), formerly a parish Almoner of Harrowfield. Sister **Oda of the Open Hand** (elite). **Sister Penitent Ruth** (lapsed; Emberwick).

### Hidden truths
1. They are right: the Briar-taken are **kept** in the Grain, vividly, entire. Agnes's revelation was a true perception.
2. They are wrong that being kept is being loved. Kept means stored; stored means, eventually, read.
3. Agnes survived her pricking because the thorn that took her had just fed on forty of her parishioners, and she received their memories with her own. She has never been alone in her head since. She calls this grace.

---

## A9. The Hushed Chapter (Quietists)

**Truth audit: MISUNDERSTOOD-TRUTH.** They are right about what the Hush is not (evil). They do not ask who told them.

### Creation mythology
> "Before the noise there was rest. Rest was broken. Let it mend."

That is the whole of it. Elaboration is discouraged; elaboration is noise.

### Sacred texts
- **The Rule of Less** — a rule of life that each abbot shortens by one line on accession. It began at ninety lines. It now has four:
  > "Own nothing that has a name. / Answer to nothing that is a name. / Leave no mark. / Be at rest."
- **The Blank Office** — a liturgy of timed silences.
- Novices copy out their own life story once, then wash the ink off in a Hush-well.

### Hierarchy
**The Abbot of No Name** → **the Stilled** (those who have surrendered name and most memory, and can stand in a Hush-well) → **Fading Brothers and Sisters** → **the Named** (novices; the lowest rank is to still have a name).

### Rituals
- **Unnaming**: the novice's name is spoken a last time by everyone present, then by no one, ever. In a Hush-well this is not symbolic.
- **Sitting**: hours at the lip of a Hush-well.
- **The Kindness**: for the dying who ask — carried into the Hush so that they are never recorded. The Chapter regards this as rescue. To the bereaved, the person did not die; they stop having existed, and the grief has nowhere to attach.

### Symbols
None by rule. In practice: an empty circle scratched and then rubbed out. Undyed grey.

### Internal disagreements
Barely articulated, by design. A **Gentle** tendency waits for the Hush; an **Opening** tendency digs wells for it. The Abbot has never ruled between them, and his silence is read as permission by both.

### Leaders
The Abbot of No Name. **Brother Ash** (formerly somebody; the Chapter's contact with the world). The **Stilled Sister at the Unspoken Glade**.

### Influence and interests
Negligible before the Thornwake; now a hospice movement with a queue. Its interest is the end of interests.

### Hidden truths
1. The Abbot is **Vhal the Unwept**, first of the Unrooted. He has not told them. He has largely stopped being able to tell himself.
2. The Hush is the Still healing its wound. The Chapter is right that it is not malice.
3. The Kindness works: a person given to the Hush is never eaten. It also means they never were. Whether that is mercy is the question Age IV asks.
4. Vhal does not intend the world's end out of hatred. He walked every soul down for four thousand years and found out what for. He is trying to un-deliver them.

---

## A10. The Cult of the Undying Name (Kesh-Amaruth, extinct)

**Truth audit: MISUNDERSTOOD-TRUTH**, pursued to atrocity.

### Creation mythology (reconstructed from fragments)
The river Amar rises from a root of the World Tree and carries the names of all things to the sea. A thing with a strong name is carried whole; a thing with a weak name is worn away like silt. The King is the **Name of the People**: while his name is spoken, all Kesh endures in it.

### Sacred texts
- **The Litany of Kesh** — once a king-list of 140 names. Every surviving copy now reads *Othmar Kesh* 140 times. The inscriptions were not recut. They simply say that.
- **The Glass Stelae** — fused sand markers in the Barrens; they bear one cartouche, repeated.
  > "I am Othmar Kesh. I am Kesh. There was no other." — every stele
- A single anomalous ostracon, held by the Marginalia: > "my mother's name was" — the rest is clean clay.

### Hierarchy (as far as can be known)
Sacred monarch → **Name-Priests** → **Vizier-of-Records** (an office: see hidden truths) → scribes → the unnamed people.

### Rituals
- **The Speaking**: the population recited the king's names at dawn.
- **Name-burial**: commoners were buried with a tablet bearing the *king's* name, not their own, "that they travel in his".
- **The Night of One Name** (611 YC): the final rite.

### Symbols
A cartouche containing a cartouche. Glass.

### Hidden truths
1. Kesh theology grasped Law 6 — **names anchor** — more precisely than any living faith.
2. In 611, with the kingdom dying of drought and relic-starvation, Othmar gave his entire people to the Grain in a single rite such that the only name recorded for all of them was his. A million lives are in the Grain under one name. Everyone in Ismere remembers King Othmar. No one can remember a single other Keshite.
3. He believed he was preserving them. In the narrowest sense he did: they are kept. They cannot be told apart.
4. His Vizier-of-Records designed the rite's notation. The vizier's hand is on the stelae. (The Witness; Canon Core §9.)
5. Chancellor Ludovic Marr has a copy of the rite's surviving half.

---

## A11. Minor and folk beliefs (for texture and side content)

- **The Lantern Custom** (Emberwick, new): a lamp is lit for each Unrooted who goes out, and never put out by another hand. Wakeful superstition.
- **Hedge-saints** of rural Veldrenn: local dead credited with small miracles; the Canopy tolerates them. Several are misremembered tithe-victims.
- **The Scribe at the Door**: a folk figure across all cultures — a clerk who arrives before a disaster and asks your name. Children's rhymes in four languages. Nobody has asked why four unrelated peoples have the same bogeyman.
- **Ysmaric survivals**: glyph-charms copied without understanding; the commonest reads, in Old Ysmaric, *"thorn"*.

---

# PART B — FACTIONS

**Reputation ladder (shared mechanic).** Every faction uses seven tiers on a −3…+3 scale; tier names are faction-specific. Thresholds are data (default points: −3 ≤ −6000 · −2 ≤ −3000 · −1 ≤ −500 · 0 · +1 ≥ 1500 · +2 ≥ 6000 · +3 ≥ 15000). Reputation is per-character and server-authoritative.

**Joinability summary**

| Faction | Joinable | When | Notes |
|---|---|---|---|
| Wakeful | Yes | Launch (auto-enrolled, Ch. 2) | Default allegiance; never exclusive |
| Greenoath | Yes | Launch (Ch. 5) | Excludes Last Axe |
| Tally-Houses | Yes | Launch (Ch. 2 vendor, Ch. 6 full) | Excludes nothing; high rank strains Greenoath |
| Marginalia | Yes (secret) | Launch (hidden; via Wick) | Capped at +1 with Canopy if exposed |
| Canopy | Yes | Launch (Ch. 2) | Excludes Briar-Sworn, Quietists, Last Axe above tier +1 |
| Court-in-Exile (Aldervane) | Yes | Launch (Ch. 3) | Excludes Red Moot at tier +2 or more; excludes Thorn Vigil |
| Briar-Sworn | Fraught / optional | Launch (Ch. 3, hidden) | Excludes Canopy, Wakeful officer ranks, Last Axe, Quietists |
| Last Axe | Fraught / optional | Launch (Ch. 6, rumour); full in Age II | Excludes Greenoath, Canopy, Briar-Sworn |
| Quietists | Later | Age III–IV | Excludes Briar-Sworn, Nine Anvils; costs named rewards |
| Thorn Vigil | No (Warden infiltration content only) | — | Antagonist |
| Lectorate | Standing only | Age III | Patron, not allegiance |
| Red Moot | Standing only (Ravager has unique track) | Age II | — |
| Nine Anvils | Standing only | Age IV | — |

**Mutual-exclusion rules (canonical):**
1. A character may hold **sworn membership** (tier +2 or above) in at most **two** joinable factions besides the Wakeful.
2. **Hard exclusions** (cannot both be ≥ +2): Canopy ↔ Briar-Sworn · Canopy ↔ Quietists · Canopy ↔ Last Axe · Greenoath ↔ Last Axe · Briar-Sworn ↔ Quietists · Briar-Sworn ↔ Last Axe · Aldervane ↔ Thorn Vigil · Aldervane ↔ Red Moot.
3. **Soft exclusions** (allowed, with dialogue and price consequences): Marginalia ↔ Canopy · Tally-Houses ↔ Greenoath · Marginalia ↔ Lectorate.
4. Reaching +2 with a faction hard-excluded from one already held triggers a **Reckoning** quest in the older faction: leave, betray, or spy. Outcomes are persistent narrative flags (`flag.reckoning.<faction>`).
5. No allegiance ever blocks the main campaign. Excluded content is always optional content.
6. Party play: reputation gains are individual; faction-gated dialogue uses the speaking player's standing.

---

## B1. The Sevenfold Canopy — `faction.canopy`

- **Leader:** High Canon Aubert IX (figurehead); **Hierophant Seraphine Vauclaire** (actual).
- **Hierarchy:** see A1. Player-facing track is lay: the player never becomes clergy.
- **History:** Founded Year 0 as the public face of the Godless Covenant. Golden age 0–700. Schism of Lamps 702–742. Since then: managed decline, rising inquisition.
- **Ideology:** The gods live and watch; order is stewardship; doubt is the first thorn.
- **Internal rivalries:** Returners vs. Stewards; Almoners vs. Lamplit over refugees; Primes Armagnet and Desrosiers both positioning for the succession; Soule vs. Vauclaire over how fast to spend what remains of the corpse.
- **Important NPCs:**
  - *Father Emeric Holloway* — Emberwick chaplain. Sincere, tired, kind; his questline ends with him in the Ossuary.
  - *Hierophant Seraphine Vauclaire* — keeps the lie as mercy; Age III antagonist.
  - *Benedek Soule* — Reliquarist-Prime; believes he is the last honest priest because he at least knows what he cuts.
  - *Inquisitor Clothilde Marne* — Lamplit; hunts Unrooted as "demons wearing the faithful".
  - *Prime Odile Ferrand* — Almoner; will shelter the player against her own inquisition.
  - *Beacon Thierry Halloran* — Lamplit commander; privately a Bright Lamp sympathiser.
- **Allies:** Court-in-Exile (anointing dependence), Wakeful (chaplaincy, alms). **Enemies:** Marginalia, Briar-Sworn, Quietists, Last Axe; cold toward the Kindreds, Vessarine and Karrowmark.
- **Quest chain:**
  - `fq.canopy.01` *Leaves of Tin* — hang name-leaves for Emberwick's dead; discover how many graves are empty.
  - `fq.canopy.02` *The Watered Chrism* — escort a chrism shipment; it heals a tenth of what the label claims.
  - `fq.canopy.03` *A Lamp for the Dark* — ride with a Lamplit patrol; decide whether to hand over a harmless hedge-saint cult.
  - `fq.canopy.04` *The Embracers* — a parish is defecting to the Communion; persuade, expose, or let them go.
  - `fq.canopy.05` *The Vacant Seat* — Prime Ferrand asks what happened to the last three Primes of the Quiet Bough.
  - `fq.canopy.06` *What Father Emeric Saw* (Age III) — accompany Holloway into the Gilded Ossuary.
  - `fq.canopy.07` *The Mercy of Seraphine* (Age III) — the Hierophant offers the player the lie to keep.
- **Unique rewards:** relic-light lantern (reveals hidden Quick-traces/secret rooms); chrism consumables; *Tin Leaf* trinket set; cosmetic Lay Canon vestments; title "Steward's Friend".
- **Reputation tiers:** Anathema · Heretic · Doubter · Unlettered · Faithful · Lay Steward · Bough-Friend.
- **Long-term objective:** *I:* contain the Thornwake narrative. *II:* secure Kesh relics as a new Quick source. *III:* the Ossuary is exposed; schism or reform (player-influenced). *IV:* a rump Church faces the Hush with no gods. *V:* decides whether to preach the truth at the end.

## B2. House Aldervane / the Court-in-Exile — `faction.aldervane`

- **Leader:** Princess-Regent **Iselde Aldervane** (regent for a son she believes dead); Chancellor **Ludovic Marr**.
- **Hierarchy:** Regent → Chancellor → Privy Council (Marshal-in-Exile, Lord Treasurer, Keeper of the Seal) → marcher lords → household knights → sworn commons. Seat: **Hallowmere Keep** on the eastern march.
- **History:** Founded by Edrec "the Anointed" (Year 0). Root-Tithe from c. 30 YC, known only to king, Vigil-Marshal and an inner ring. 1,150 years of unbroken succession — bought. Capital lost on the Thornwake.
- **Ideology:** Legitimate order restored is lives saved. A crown is a promise.
- **Internal rivalries:** Iselde (rebuild for the living) vs. Marr (preserve the *kingdom* as an idea, whatever it costs the refugees); loyalist lords vs. those negotiating with the Canopy for a protectorate; a whispering faction that wants a strong claimant — any claimant.
- **Important NPCs:**
  - *Iselde Aldervane* — capable, grieving, does not know about the Tithe. Maelis's oldest friend; remembers her wrongly.
  - *Ludovic Marr, "the Quiet Hand"* — arranged the Salted Moot; Age II antagonist; holds half of Kesh's rite.
  - *Ser Hugh Ravensworth* — Marshal-in-Exile; honest soldier, suspects Marr.
  - *Dame Alys Corbray* — Keeper of the Seal; knows there was a bastard sent north.
  - *Old Wat Fennick* — royal archivist; has the Tithe ledgers and thinks they are grain accounts.
- **Allies:** Canopy, Wakeful (uneasily), Tally-Houses (creditors). **Enemies:** Thorn Vigil, Briar-Sworn, Red Moot.
- **Quest chain:**
  - `fq.aldervane.01` *The Regent's Muster* — bring three marcher lords' answers to Hallowmere.
  - `fq.aldervane.02` *Grain Accounts* — recover Fennick's ledgers from the Briarmarch; they are not about grain.
  - `fq.aldervane.03` *A Crown in Pawn* — the regalia is collateral at Port Vey; redeem, steal, or leave it.
  - `fq.aldervane.04` *The Quiet Hand* — errands for Marr that turn out to be loose-end removal.
  - `fq.aldervane.05` *Blood Sent North* — Dame Alys asks you to find proof of a royal bastard (Ravager: unique path).
  - `fq.aldervane.06` *One Name for Veldrenn* (Age II) — stop, or enable, Marr's Kesh rite over the refugee camps.
- **Unique rewards:** Aldervane heraldic cosmetics; *Writ of Passage* (opens Vigil-locked doors); house-forged weapon line; title "Sworn to the Exile".
- **Reputation tiers:** Attainted · Outlaw · Suspect · Commoner · Sworn · Household · Shield of the Blood.
- **Long-term objective:** *I:* survive; learn the Tithe. *II:* succession crisis — Tobren, Dregan, or no throne. *III:* the Covenant's exposure delegitimises every anointed crown. *IV–V:* whether a kingdom can be owed loyalty once its foundation is known.

## B3. The Oaken Vigil → the Thorn Vigil — `faction.vigil`

- **Leader:** Vigil-Marshal **Edmund Crayle**.
- **Hierarchy:** Vigil-Marshal → the **Inner Ring** (seven, the only ones told the Tithe) → Shield-Captains → Knights-Vigilant → Squires → Rood-keepers (lay). Post-Thornwake ranks add **Thorn-Sworn** (Briar-grafted knights).
- **History:** Chartered 31 YC by Edrec's son to "guard the Crown, the Blood, the Silence". The Silence was always the point: the Vigil escorted tithe-victims as "pilgrims to the Under-Shrine" for eleven centuries. On the Thornwake the Inner Ring saw the root answer and took it for the Mother's voice.
- **Ideology (now):** The Tithe was always holy; the sin was keeping it small and secret. All are owed.
- **Internal rivalries:** Thorn-Sworn zealots vs. knights who merely followed orders and are now trapped; Crayle's grief for Maelis, which his lieutenants read as weakness; **Ser Wymond the Twice-Sworn** (elite) playing both Vigil and Communion.
- **Important NPCs:** *Edmund Crayle* — gave the order to kill Maelis and loved her like a daughter. *Ser Aldous Penn* (`boss.gate_thorn`). *Ser Wymond*. *Squire Bettris Hale* — sixteen, never told anything, deserts if given a door. *Rood-keeper Alban Stroud* — keeps the pre-Thornwake muster roll; knows who was in the Vault.
- **Allies:** Briar-Sworn. **Enemies:** everyone else; the Court-in-Exile has attainted the order.
- **Quest content (not joinable):** antagonist beats in `mq.a1.*`; Warden infiltration in `pq.warden.*`; two redemption side-threads — `fq.vigil.01` *The Muster Roll* (recover Stroud's roll; names the Inner Ring) and `fq.vigil.02` *A Door for Bettris* (extract a deserter; founds the **Unthorned**, a remnant that can rejoin the Court or the Wakeful).
- **Unique rewards:** Unthorned Vigil armour appearance; Oathcraft inscriptions (Warden); *Rood of the Silence* trinket.
- **Reputation tiers:** Marked for Tithe · Oathbreaker · Trespasser · Unknown · (positive tiers exist only for the Unthorned sub-track: Trusted · Brother/Sister-at-Arms · Keeper of the Silence).
- **Long-term objective:** *I:* the Great Tithe. *II:* leaderless, fractured; Unthorned vs. Thorn-Sworn. *IV:* Remembered knights — the Vigil as the Grain recalls it — return.

## B4. The Marginalia — `faction.marginalia`

- **Leader:** the Rubricator, **Perpetua Sorn**.
- **Hierarchy:** Rubricator → **Glossators** (cell heads; five) → **Annotators** (field agents) → **Catchwords** (couriers, informants) → **Blank Leaves** (prospects who do not yet know who they are helping). Cells do not know each other. Members sign with proofreaders' marks.
- **History:** Descends from Bright Lamp refugees given asylum in Vessarine (744). Formally constituted c. 890 when a Glossator first laid a Covenant-era minute beside a Kesh stele-rubbing and saw one hand. Three Rubricators have died by misadventure since; Sorn assumes that is not coincidence and is not sure whose doing it is.
- **Ideology:** Read what was erased. An honest gap is better than a false page.
- **Internal rivalries:** **Publishers** (release everything now) vs. **Collators** (not until the proof is complete — nobody survives a half-made accusation against the Church); a third question nobody voices: whether the Hand *knows* about them and permits it.
- **Important NPCs:** *Perpetua Sorn* — brilliant, frightened, has not left her rooms in two years. *Tomasin "Wick" Wick* — Emberwick copyist, Annotator; idolises Orrin Tallow's penmanship. *Glossator Emlyn Darke* — Publisher firebrand. *Catchword "Pilcrow"* — a courier who may be reporting to Lune. *The Erratum* — an unnamed inside source in the Loom.
- **Allies:** Wakeful (through Wick); ambivalent toward the Lectorate that houses and disowns them. **Enemies:** Canopy (the Loom and Lamplit above all).
- **Quest chain:**
  - `fq.marginalia.01` *A Proofreader's Mark* — Wick asks you to carry "a harmless collation" out of the Briarmarch.
  - `fq.marginalia.02` *Palimpsest* — recover a scraped Vigil charter; the undertext names the Under-Shrine.
  - `fq.marginalia.03` *The Index of Corrections* — steal a page of the Loom's erasure list.
  - `fq.marginalia.04` *Three Fellwars* — collect Canopy, Karrowmark and Vhalic accounts of one battle; reconcile nothing.
  - `fq.marginalia.05` *My Mother's Name Was* — the Kesh ostracon (Age II).
  - `fq.marginalia.06` *The Same Hand* (Age II) — the collation completes. Wick sees whose hand it is.
  - `fq.marginalia.07` *Publish or Collate* (Age III) — the player decides what the world is told.
- **Unique rewards:** *Annotator's Loupe* (reveals marginal lore-text on inscriptions and items); cipher-keyed secret rooms; *Red Ink* crafting reagent; title "Blank Leaf" → "Annotator".
- **Reputation tiers:** Struck Out · Redacted · Misread · Unread · Catchword · Annotator · Glossator.
- **Long-term objective:** the reveal ladder of Canon Core §9 is largely *their* work. *V:* they hold the knowledge the Graft ending requires.

## B5. The Thornwake Communion — `faction.briarsworn`

- **Leader:** Mother **Agnes Tarrow**, the First Pricked.
- **Hierarchy / history / ideology / rivalries:** see A8. One year old; perhaps four thousand adherents and growing with every failed harvest.
- **Important NPCs:** *Agnes Tarrow* — gentle, certain, never alone in her head. *Sister Oda of the Open Hand* — recruiter; elite. *Thorn-Father Corwin Aske* — former Lamplit; believes he has found what the lanterns were looking for. *Sister Penitent Ruth* — lapsed, in Emberwick; knows the Communion's routes. *The Offered Boy, Perrin* — eleven, pledged by his parents; a decision point.
- **Allies:** Thorn Vigil. **Enemies:** Canopy, Wakeful, Court-in-Exile, Last Axe, Quietists.
- **Quest chain (fraught allegiance; hidden start in Ch. 3):**
  - `fq.briarsworn.01` *The Open Hand* — attend a Pollen Mass; receive a memory you had lost to dying.
  - `fq.briarsworn.02` *Keeping* — witness and record an elder's life-recitation before her Offering.
  - `fq.briarsworn.03` *Willing Only* — Agnes asks you to free unwilling captives from a Vigil tithe-cart.
  - `fq.briarsworn.04` *Perrin* — the pledged child. Every outcome costs standing somewhere.
  - `fq.briarsworn.05` *The Gardener's Hand* — choose between Agnes and Crayle before the Great Tithe; can remove `boss.first_pricked` from the fight roster, or make her an ally in `mq.a1.07`.
- **Unique rewards:** Briar-graft cosmetic growths; *Pollen Draught* (restores a "lost" Ledger memory — narrative collectible); thorn-themed weapon appearances; title "Unpricked Witness" (Unrooted cannot take the thorn — a recurring line).
- **Reputation tiers:** Blight · Weed · Stony Ground · Fallow · Seedling · Tended · Kept-in-Waiting.
- **Long-term objective:** *I:* the Great Tithe, or Agnes's schism from it. *III:* vindicated by the Ossuary's exposure — "we told you she was collecting". *IV:* their kept dead return as the Remembered; the Communion must face what "kept" was for.

## B6. The Hushed Chapter — `faction.quietists`

- **Leader:** the Abbot of No Name (Vhal).
- **Hierarchy / doctrine:** see A9.
- **History:** A hermitage tradition of unknown age around the oldest thin places; organised as a Chapter only in the 900s. Since the Thornwake, five houses and a waiting list.
- **Internal rivalries:** Gentle vs. Opening.
- **Important NPCs:** *The Abbot* — courteous, vague, devastating; forgets the player between meetings and apologises. *Brother Ash* — almoner to the world; remembers being someone's father and not whose. *The Stilled Sister of the Unspoken Glade* — first contact in Ch. 5. *Novice Tamsy Reed* — still Named; wants out; nobody can remember her asking.
- **Allies:** wary sympathy with the Last Axe (shared enemy, opposite reasons). **Enemies:** Canopy, Thorn Vigil, Briar-Sworn, Nine Anvils (Sealwrights).
- **Quest chain (joinable from Age III; contact content from launch):**
  - `fq.quietists.01` *The Unspoken Glade* (launch, contact only) — find a village no map omits and no one recalls.
  - `fq.quietists.02` *The Kindness* — carry a dying woman to the well at her request; her family will never know they had her.
  - `fq.quietists.03` *The Rule of Less* (Age III) — reduce your own Ledger by a page. Orrin notices.
  - `fq.quietists.04` *Tamsy Reed* — rescue a novice everyone has forgotten is a prisoner.
  - `fq.quietists.05` *The Shepherd* (Age IV) — the Abbot remembers, briefly, who he was.
  - `fq.quietists.06` *Letter the Ninth* (Age IV) — what he wrote last.
- **Unique rewards:** deliberately *subtractive* — unnamed grey gear with no flavour text; the ability to hide your display name inside Hush-wells; a title that renders as blank.
- **Reputation tiers:** Loud · Named · Remembered · Passing · Fading · Quiet · Stilled.
- **Long-term objective:** *III:* revealed as more than a hospice. *IV:* principal moral counterweight; *the Stillness* ending. *V:* Vhal at the Kernel.

## B7. The Wakeful — `faction.wakeful`

- **Leader:** Captain **Jessamy Roake**.
- **Hierarchy:** Captain → Lantern-Sergeants (four) → Watchers → Lamp-carriers (auxiliaries, including children who trim wicks) — plus **the Returned**, their unofficial word for Unrooted, who hold no rank and are given the worst jobs with apologies.
- **History:** Formed the week after the Thornwake at the Emberwick waystation by a toll-road serjeant (Roake), a smith, and two hundred people with nowhere else to go. No charter; it has a wall, a roster and a rule: *nobody gets left in the dark who can be carried*.
- **Ideology:** Hold the line, shelter the living, ask questions later.
- **Internal rivalries:** Roake (pragmatist; takes anyone's help) vs. Sergeant **Cobb Arrowsmith** (wants the Returned out — "things that don't stay dead aren't ours"); pressure from both Court and Canopy to be absorbed.
- **Important NPCs:** *Jessamy Roake* — forty-six, ex-toll-serjeant, counts heads every night. *Brenna Colt* — smith, co-founder; lost a wife to the Briar and makes very good thorn-cutters. *Cobb Arrowsmith* — sceptic; convertible. *"Lamp" Nell* — nine, wick-trimmer, remembers every Unrooted's name on principle. *Orrin Tallow* — keeps the roster. Of course he does.
- **Allies:** Canopy (chaplaincy), Court-in-Exile, Marginalia (unknowingly), Tally-Houses (supply), Greenoath. **Enemies:** Thorn Vigil, Briar-Sworn.
- **Quest chain:**
  - `fq.wakeful.01` *Head Count* — walk the wall with Roake; learn the hub.
  - `fq.wakeful.02` *Carried* — bring in three stranded households from the Tithe Road.
  - `fq.wakeful.03` *A Lamp Unlit* — an Unrooted has not returned; find the Hollow he became.
  - `fq.wakeful.04` *Arrowsmith's Objection* — defend the Returned at a moot, by word or deed.
  - `fq.wakeful.05` *The Second Wall* — gather Greenoath timber, Tally credit and Colt's iron; a persistent hub upgrade.
  - `fq.wakeful.06` *No Foundations* (Age IV) — the Ledgerhouse casts no Quick-trace. Roake asks you why.
- **Unique rewards:** hub upgrades (wall, forge tier, infirmary); *Roake's Whistle* (party rally cosmetic/emote); Wakeful lantern back-item; title "Carried and Carrying".
- **Reputation tiers:** Turned Out · Unwelcome · Stranger · Sheltered · Watcher · Lantern-Bearer · Wall-Friend.
- **Long-term objective:** stay alive and stay decent across all five Ages; become, by Age V, the model for what *the Graft* means — people who remember each other on purpose.

## B8. The Tally-Houses — `faction.tallyhouses`

- **Leader:** Tallymistress **Corenza Marlo**; Factor **Piero Lank** at Emberwick.
- **Hierarchy:** Tallymaster/mistress → **Principals** of the Twelve Houses → **Factors** → **Notaries** and **Cupbearers** → **Tallymen** → **Sounders** and crews. Enforcement by the **Auditors**.
- **History:** Chartered 260 YC. Legalised Salting under Tregarrow (c. 810). Creditor to every crown in Ismere by 1,000. The Thornwake-memory boom is the most profitable year in League history.
- **Ideology:** Everything has a price, memory included; a fair price is the only justice that scales.
- **Internal rivalries:** Free-Tiders vs. Strand-Keepers; House Marlo vs. House Tregarrow for the tally-chair; the Principals' growing awareness that the Tallymistress is Brimming and that whoever says so first inherits the scandal.
- **Important NPCs:** *Corenza Marlo* (`boss.the_brimming`) — bought so many dying memories "to keep them safe" that she is a crowd. *Piero Lank* — affable, exact, will sell you your own past at cost. *Cupbearer Loveday Pascoe* — Strand-Keeper conscience. *Principal Jago Tregarrow* — rival; would rather the Mere dried than Marlo kept the chair. *Sounder Keziah Dunn* — has the depth-records the Houses suppress. *The Pearl-Eyed Notary* (elite).
- **Allies:** Court-in-Exile (debtor), Wakeful, Lectorate, Nine Anvils (ore contracts). **Enemies:** none declared; friction with Greenoath (timber), Briar-Sworn, Quietists (forgetting is bad for business), Last Axe.
- **Quest chain:**
  - `fq.tallyhouses.01` *Line of Credit* — open an account with Lank; unlocks the memory-salt vendor.
  - `fq.tallyhouses.02` *The Common Cup* — witness a contract and share the memory; learn the Rite.
  - `fq.tallyhouses.03` *Salt for Bread* — refugees are selling the Thornwake night for food; enforce, renegotiate, or sabotage.
  - `fq.tallyhouses.04` *Deep Sounding* — dive the Drowned Quarter with Keziah Dunn; the Mere is falling.
  - `fq.tallyhouses.05` *The Audit* — an Auditor comes for a debtor who has forgotten the debt because he sold the memory of incurring it.
  - `fq.tallyhouses.06` *Succession* — after `boss.the_brimming`: Pascoe, Tregarrow, or an empty chair.
- **Unique rewards:** memory-salt crafting recipes; shared-stash expansion themed as a strongbox; Saltwrit cosmetics; the ability to **buy back class-specific death memories** (Ledger collectibles); title "Account in Good Standing".
- **Reputation tiers:** Defaulter · Bad Paper · Unsecured · Walk-in · Account-Holder · Preferred · Signatory.
- **Long-term objective:** *I:* profit. *II:* finance both sides of the Veldrenn succession. *III:* salted memories become the only evidence the Kernel has not eaten — the Houses discover they hold the most important archive in the world and try to price it.

## B9. The Greenoath — `faction.greenoath`

- **Leader:** Grove-Mother **Maedra Hollowroot**; dissenter **Hale Thornless**.
- **Hierarchy:** the Moot of Hollows → Grove-Mothers/Fathers → Moss-Speakers → **Hedge-kin** (the armed arm) → **Oath-leaves** (sworn outsiders — the player's track).
- **History:** The Oath itself is ancient ("the Wood before the Kindred"); the Greenoath as an organised party dates from the first silent grove (1,160s). After the Thornwake it became the Moot's majority.
- **Ideology:** The Wood must be preserved whatever it costs its people.
- **Internal rivalries:** Maedra vs. Hale; Speakers who have heard fear in the Listening and will not say so; the unspoken matter of grafts.
- **Important NPCs:** *Maedra Hollowroot* (`boss.grove_mother`) — planted the seed in Liath; believes she saved a child. *Hale Thornless* — cut down his own heart-tree to prove a person can live without one; in Emberwick. *Speaker Orrish Deepfern* — heard the Wood say "under" and has not Listened since. *Hedge-captain Brae Alderwick* — practical; will work with anyone who kills Briar. *Senna Mosswake* — forsworn, tried Rootspeech before Liath did (elite).
- **Allies:** Wakeful. **Enemies:** Last Axe (absolute), Briar-Sworn, Thorn Vigil; friction with Tally-Houses, Canopy missionaries, Red Moot raiders and delver prospectors.
- **Quest chain:**
  - `fq.greenoath.01` *Leave No Mark* — cross a grove without the Wood noticing; tutorial in forest hazards.
  - `fq.greenoath.02` *The Silent Grove* — survey a grove that no longer answers. It is not Briar.
  - `fq.greenoath.03` *Leaf-Giving* — escort an elder to the deep wood. Her granddaughter follows.
  - `fq.greenoath.04` *The Tarnwatch* — why a beast guards Low Tarn (ties to `boss.tarnwatch_hart`; spare path).
  - `fq.greenoath.05` *Thornless* — Hale asks you to lead forty Kindred out. Maedra asks you to stop him.
  - `fq.greenoath.06` *Orchard* (Druid-enhanced) — the heart-tree registers are a stud-book.
  - `fq.greenoath.07` *What the Wood Is Afraid Of* (Age IV) — Listening, with the player as anchor.
- **Unique rewards:** living-wood weapon/armour appearances that leaf with the season; *Oath-leaf* trinket (forest stealth); beast-companion skins; hub garden upgrade; title "Oath-leaf".
- **Reputation tiers:** Axe-hand · Trampler · Outwooder · Path-walker · Oath-leaf · Hedge-kin · Hollow-friend.
- **Long-term objective:** *I:* survive the Choir's waking. *II–III:* the exodus question. *IV:* Sibbeleth must decide whether to pull herself together to face the roots — and what happens to the people living in her if she does.

## B10. The Last Axe — `faction.lastaxe`

- **Leader:** Axe-Father **Bodrek Gant**.
- **Hierarchy:** Axe-Father → **Hafts** (cell captains) → **Edges** (fighters, sappers) → **Kindling** (sympathisers). Recruiter at Emberwick: **Gant's Daughter** (Hesk Gant), who is tired of being called that.
- **History:** Founded c. 1,165 by Recaller delvers expelled from the Sixth Anvil for arguing that Dorrach's lost promise was to *finish* — to bring down the Tree. Spread to Karrowmark, where "the Tree eats the dead" met a culture already half-convinced. Since the Thornwake: a continental movement with a simple argument and a lot of grieving recruits.
- **Ideology:** The Tree eats our dead; fell it.
- **Internal rivalries:** **Fellers** (cut the trunk — destroy it all) vs. **Pruners** (sever the roots that feed, starve the Kernel, keep the world); Gant's delvers vs. the Karrowmark wing, who mostly want to fight; nobody in it has asked what happens to time.
- **Important NPCs:** *Bodrek Gant* — ex-Sealwright; opened a seal once, lost a brother to it, cannot remember the brother's name and built a war on that. *Hesk Gant* — recruiter; a Pruner; the sanest person in the movement. *Haft Skarn Bitterhand* (elite; Karrowmark). *The Charcoal-Burner, Old Edda* — runs the Sibbelwood cell; the Greenoath wants her dead.
- **Allies:** Red Moot (Vorga finds them useful); odd sympathy with the Quietists. **Enemies:** Canopy, Greenoath, Briar-Sworn, Thorn Vigil; disowned by the Nine Anvils.
- **Quest chain (fraught allegiance):**
  - `fq.lastaxe.01` *Kindling* — Hesk asks one question: where do you think they go?
  - `fq.lastaxe.02` *Cut the Feeder* — sever a Briar taproot; a village is saved and a grove dies.
  - `fq.lastaxe.03` *Charcoal* — supply Old Edda's burners inside the Sibbelwood; open war with the Greenoath if discovered.
  - `fq.lastaxe.04` *Bitterhand's Way* — a Haft wants to burn a Canopy hospital for its relics. Stop him, or don't.
  - `fq.lastaxe.05` *Fellers and Pruners* (Age II) — back Hesk or Bodrek for the movement's direction.
  - `fq.lastaxe.06` *What Stops* (Age IV) — a Marginalia proof reaches the Axe: fell the Tree and time ends for the rooted.
- **Unique rewards:** root-cutting axes and saw-blades (bonus vs. Briar structures); sapper consumables; charcoal-black cosmetics; title "Kindling" → "Edge".
- **Reputation tiers:** Rootbound · Sap-drinker · Shade-sitter · Bystander · Kindling · Edge · Haft.
- **Long-term objective:** *the Unroot* ending is their programme carried through. The Pruner line, if the player sustains it, becomes a necessary part of *the Graft*.

## B11. The Lectorate of Vessarine — `faction.lectorate`

- **Leader:** Provost **Hesper Lune**.
- **Hierarchy / doctrine / history:** see A6.
- **Ideology:** Neutral knowledge; the city is a library and libraries do not take sides.
- **Internal rivalries:** Open vs. Closed Shelf; the vacant Chair of Mortuary Letters; Lune's private knowledge that the Marginalia operate under her roof, which she can neither admit nor end.
- **Important NPCs:** *Hesper Lune* — a great administrator; has read one page of the Black Shelf and sleeps badly. *Lector Cassian Roon-Aldous* — Chair of Ysmaric Epigraphy; has seen the Hand and published it as forgery. *Reader Philippa Dace* — Kell's last student; kept his notes. *The Corrector, Magister Tobiah Finch* — Office of Errata; reclassified Linnet Kell's interment record.
- **Allies:** Tally-Houses, Nine Anvils. **Enemies:** officially none; Canopy relations are a cold war; publicly hostile to the Marginalia and to necromancers.
- **Quest content (standing only; Age III):** `fq.lectorate.01` *Reader's Ticket* · `fq.lectorate.02` *A Defence on the Steps* (argue a claim with collected lore as evidence — a lore-check encounter) · `fq.lectorate.03` *Reclassified* (find what the Office of Errata moved) · `fq.lectorate.04` *The Black Shelf* · `fq.lectorate.05` *The Lower Index* (Tessaly's wing under the necropolis).
- **Unique rewards:** lore codex completion bonuses; scholar's gown cosmetics; *Reader's Ticket* (access to restricted lore chambers in any dungeon); Necromancer regowning path.
- **Reputation tiers:** Proscribed · Ungowned · Uncited · Visitor · Reader · Fellow · Honorary Chair.
- **Long-term objective:** forced off neutrality in Age III; decides whether Tessaly's Index is published or re-buried.

## B12. The Red Moot — `faction.redmoot`

- **Leader:** High Thane **Vorga Redmaw**.
- **Hierarchy / faith:** see A3. Moot seat: Harrowstead.
- **History:** The Moot has chosen High Thanes since the Supper. **The Thaneswar** (1,179–1,181) began as a succession dispute, was fed with Veldrenn silver by Chancellor Marr, and ended at **the Salted Moot**, where Clan Vosk was butchered under salt-peace by host-thane Gorrim Harrow. Vorga rose out of the wreckage on a promise that the north would never again be weak enough to be bought.
- **Ideology:** Karrow will return in us.
- **Internal rivalries:** Gatherers vs. Scatterers; clans that profited from the Salted Moot vs. clans shamed by it; the standing question of what to do with Gorrim Harrow, whom Vorga keeps alive as a warning.
- **Important NPCs:** *Vorga Redmaw* (`boss.redmaw`). *Gorrim Harrow* (`boss.salt_host`) — did it for a price and has not eaten at any table since. *Vara Harrow* — his daughter; warned Dregan; now a Bloodspeaker's apprentice, unarmed by law. *Bloodspeaker Ysket Many-Winters* — holds the Tally of Throats; knows there is a southern name in Clan Vosk's line. *Skarn Bitterhand* (elite).
- **Allies:** Last Axe (convenience). **Enemies:** Court-in-Exile (blood-debt for Marr's silver), Canopy, Thorn Vigil; raids on the Sibbelwood fringe.
- **Quest content (standing only; Age II; Ravager has an expanded track):** `fq.redmoot.01` *Salt Offered* · `fq.redmoot.02` *The Tally of Throats* · `fq.redmoot.03` *The Long Table* · `fq.redmoot.04` *Gather or Scatter* · `fq.redmoot.05` *First at the Board*.
- **Unique rewards:** Karrowmark war-gear appearances; feast-hall buffs; blood-debt bounty board; title "Salt-True" (Ravager: "Last of Vosk").
- **Reputation tiers:** Salt-Breaker · Nameless · Southron · Guest · Salt-True · Hearth-kin · Board-Friend.
- **Long-term objective:** reassemble Karrow. In Age V a regrown Firstfruit is a wild card: a seed that might be cast, or might refuse a second time.

## B13. The Nine Anvils — `faction.nineanvils`

- **Leader:** Forge-Regent **Ulla Brannoch** of the Third Anvil.
- **Hierarchy / faith:** see A5. The nine guilds: First (Foundation/Law), Second (Ore), Third (Arms), Fourth (Engines), Fifth (Glass and Lamp), Sixth (Deep Survey), Seventh (Provision), Eighth (Trade), Ninth (Seals — created 985).
- **History:** Kharn Dorrach has stood since Dorrach's Bargain (−140). The Sixth Anvil's deep surveys broke into the **Silent Gallery** in 985: forty surveyors went in; the hold's rolls now list thirty-one for that shift and nobody can say who is missing. Sealed. Seals failing since c. 1,180.
- **Ideology:** Keep the seals; tell no one what is below.
- **Internal rivalries:** Keepers vs. Recallers; the Sixth Anvil (disgraced, and the only people who understand the problem) vs. the Ninth (who hold the keys); Ulla's own doubt.
- **Important NPCs:** *Ulla Brannoch* — descendant of the delver who killed a god; half Wrought; has started forgetting apprentices. *Gallery-Warden Hod the Unheard* (elite). *Sealwright Enna Ketterick* — heir of the sealing; believes the seals were always meant to fail slowly. *Surveyor Dunmar Sixth* — keeps the unreconciled shift-roll of 985.
- **Allies:** Tally-Houses, Lectorate. **Enemies:** Quietists (who want the seals open), Last Axe (apostates); wary of Greenoath and Briar alike.
- **Quest content (standing only; Age IV):** `fq.nineanvils.01` *Guest-Mark* · `fq.nineanvils.02` *Thirty-One of Forty* · `fq.nineanvils.03` *The Silence of Twenty-Nine* · `fq.nineanvils.04` *Seal Inspection* · `fq.nineanvils.05` *The Promise* (deliberately unresolved at Phase 0 — open mystery).
- **Unique rewards:** maker's-mark crafting (signed legendary crafting tier); Wrought cosmetic sets; seal-wards against Hush hazards; title "Guest-Marked".
- **Reputation tiers:** Struck Out · Unmarked · Topsider · Guest · Guest-Marked · Journeyman-Friend · Anvil-Friend.
- **Long-term objective:** hold the seals through Age IV, fail, and learn in failing what Dorrach asked.

---

# PART C — RELATIONSHIPS AND REPUTATION

## C1. Baseline relationship matrix (1,187 YC, campaign start)

Scale: **−2** hostile (attack on sight / open war) · **−1** opposed (obstruct, refuse service) · **0** neutral or no contact · **+1** friendly (trade, cooperation) · **+2** allied (shared forces). Symmetric at baseline. Abbreviations: CAN Canopy · ALD Aldervane · VIG Vigil · MAR Marginalia · BRI Briar-Sworn · QUI Quietists · WAK Wakeful · TAL Tally-Houses · GRN Greenoath · AXE Last Axe · LEC Lectorate · RED Red Moot · ANV Nine Anvils.

| | CAN | ALD | VIG | MAR | BRI | QUI | WAK | TAL | GRN | AXE | LEC | RED | ANV |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **CAN** | — | +1 | −1 | −2 | −2 | −2 | +1 | 0 | −1 | −2 | −1 | −1 | 0 |
| **ALD** | +1 | — | −2 | 0 | −2 | −1 | +1 | +1 | 0 | −1 | 0 | −2 | 0 |
| **VIG** | −1 | −2 | — | −1 | +2 | −2 | −2 | 0 | −1 | −2 | 0 | −1 | 0 |
| **MAR** | −2 | 0 | −1 | — | −1 | 0 | +1 | 0 | 0 | 0 | −1 | 0 | 0 |
| **BRI** | −2 | −2 | +2 | −1 | — | −2 | −2 | −1 | −1 | −2 | −1 | 0 | −1 |
| **QUI** | −2 | −1 | −2 | 0 | −2 | — | −1 | −1 | −1 | +1 | −1 | 0 | −2 |
| **WAK** | +1 | +1 | −2 | +1 | −2 | −1 | — | +1 | +1 | 0 | 0 | 0 | 0 |
| **TAL** | 0 | +1 | 0 | 0 | −1 | −1 | +1 | — | −1 | −1 | +1 | 0 | +1 |
| **GRN** | −1 | 0 | −1 | 0 | −1 | −1 | +1 | −1 | — | −2 | 0 | −1 | −1 |
| **AXE** | −2 | −1 | −2 | 0 | −2 | +1 | 0 | −1 | −2 | — | −1 | +1 | −1 |
| **LEC** | −1 | 0 | 0 | −1 | −1 | −1 | 0 | +1 | 0 | −1 | — | 0 | +1 |
| **RED** | −1 | −2 | −1 | 0 | 0 | 0 | 0 | 0 | −1 | +1 | 0 | — | 0 |
| **ANV** | 0 | 0 | 0 | 0 | −1 | −2 | 0 | +1 | −1 | −1 | +1 | 0 | — |

**Notes on non-obvious cells.** CAN–VIG is −1, not −2: the Canopy has condemned the Thorn Vigil but the Hierophant has not ordered war on an order that knows about the Tithe. VIG–TAL is 0: the Houses still honour the Vigil's old letters of credit. MAR–QUI is 0: the Marginalia regard the Chapter as a primary source. QUI–AXE is +1: opposite reasons, shared target. BRI–RED is 0: Karrowmark has no Briar yet and no opinion. LEC–MAR is −1 publicly; privately complicated (see B11).

## C2. Machine-readable block (for `packages/game-definitions/factions/relationships.yaml`)

```yaml
schema: thornwake.faction_relationships/v1
content_version: 0.1.0
as_of: "1187 YC"
scale: { min: -2, max: 2 }
symmetric: true
factions:
  - faction.canopy
  - faction.aldervane
  - faction.vigil
  - faction.marginalia
  - faction.briarsworn
  - faction.quietists
  - faction.wakeful
  - faction.tallyhouses
  - faction.greenoath
  - faction.lastaxe
  - faction.lectorate
  - faction.redmoot
  - faction.nineanvils
# Row/column order matches `factions`. Diagonal is null.
matrix:
  - [null,  1, -1, -2, -2, -2,  1,  0, -1, -2, -1, -1,  0]  # canopy
  - [ 1, null, -2,  0, -2, -1,  1,  1,  0, -1,  0, -2,  0]  # aldervane
  - [-1, -2, null, -1,  2, -2, -2,  0, -1, -2,  0, -1,  0]  # vigil
  - [-2,  0, -1, null, -1,  0,  1,  0,  0,  0, -1,  0,  0]  # marginalia
  - [-2, -2,  2, -1, null, -2, -2, -1, -1, -2, -1,  0, -1]  # briarsworn
  - [-2, -1, -2,  0, -2, null, -1, -1, -1,  1, -1,  0, -2]  # quietists
  - [ 1,  1, -2,  1, -2, -1, null,  1,  1,  0,  0,  0,  0]  # wakeful
  - [ 0,  1,  0,  0, -1, -1,  1, null, -1, -1,  1,  0,  1]  # tallyhouses
  - [-1,  0, -1,  0, -1, -1,  1, -1, null, -2,  0, -1, -1]  # greenoath
  - [-2, -1, -2,  0, -2,  1,  0, -1, -2, null, -1,  1, -1]  # lastaxe
  - [-1,  0,  0, -1, -1, -1,  0,  1,  0, -1, null,  0,  1]  # lectorate
  - [-1, -2, -1,  0,  0,  0,  0,  0, -1,  1,  0, null,  0]  # redmoot
  - [ 0,  0,  0,  0, -1, -2,  0,  1, -1, -1,  1,  0, null]  # nineanvils
joinable:
  launch:    [faction.wakeful, faction.greenoath, faction.tallyhouses, faction.marginalia, faction.canopy, faction.aldervane]
  fraught:   [faction.briarsworn, faction.lastaxe]
  later:     [faction.quietists]
  standing_only: [faction.lectorate, faction.redmoot, faction.nineanvils]
  never:     [faction.vigil]
max_sworn_memberships: 2          # besides faction.wakeful
sworn_tier: 2
hard_exclusions:
  - [faction.canopy, faction.briarsworn]
  - [faction.canopy, faction.quietists]
  - [faction.canopy, faction.lastaxe]
  - [faction.greenoath, faction.lastaxe]
  - [faction.briarsworn, faction.quietists]
  - [faction.briarsworn, faction.lastaxe]
  - [faction.aldervane, faction.vigil]
  - [faction.aldervane, faction.redmoot]
soft_exclusions:
  - [faction.marginalia, faction.canopy]
  - [faction.tallyhouses, faction.greenoath]
  - [faction.marginalia, faction.lectorate]
reputation_thresholds: [-6000, -3000, -500, 1500, 6000, 15000]  # boundaries between tiers -3..+3
spillover_rate: 0.25
```

The content-validation tool must check: matrix is square and symmetric; every id exists in the faction definitions; every exclusion pair is a known id; no faction is listed in two joinability classes.

## C3. How player actions shift reputation

1. **Sources of reputation.** Faction quests (large, one-time); world events and bounties flagged for a faction (small, repeatable, with diminishing returns per day — no infinite grind); narrative decisions (large, signed, permanent); killing faction-flagged elites or bosses (signed); donations and deliveries (small, capped weekly).
2. **Spillover.** A gain or loss of *X* with faction *A* applies `X × spillover_rate × relation(A,B) / 2` to every other faction *B* whose baseline relation with *A* is non-zero. Helping the Canopy (+100) gives the Wakeful +12, the Marginalia −25, the Last Axe −25. Spillover never moves a character across a tier boundary on its own; it stops one point short. Tier changes require the player's direct action.
3. **Secrecy.** Marginalia, Briar-Sworn and Last Axe reputation is **covert** by default: no spillover is generated until the character is *exposed* (specific quest outcomes, or acting for them in front of flagged witnesses). Exposure sets `flag.exposed.<faction>` and applies withheld spillover at once.
4. **Decisions outweigh grind.** Each faction has two or three **pivot decisions** (e.g. `fq.briarsworn.04` Perrin, `fq.greenoath.05` Thornless, `fq.canopy.03`). A pivot can lock a tier ceiling or floor for that character permanently. Pivots are stored as narrative decisions, not derived from point totals, and survive any later rebalance of point values.
5. **Hostility thresholds.** At tier −2 a faction's vendors refuse service; at −3 its patrols attack in the open world. Hub safety is absolute: no faction is ever hostile inside Emberwick's walls. Main-quest NPCs always remain interactable for main-quest steps.
6. **Atonement.** Tiers −1 and −2 can be repaired through that faction's atonement task (data-defined; once per Age). Tier −3 earned by a pivot cannot.
7. **World-state shifts.** The *baseline* matrix is versioned content. Campaign milestones may publish a new matrix (e.g. after `mq.a1.07`: VIG–BRI drops from +2 to 0 if Agnes broke with Crayle; ALD–RED moves if Dregan's parentage is public). Matrix versions are selected per-character by narrative flags, so two players in one party may see different faction politics; in shared instances the party leader's world-state governs encounters while each player's own standing governs their dialogue and rewards.
8. **Class modifiers** (flavour, never a hard lock): Warden begins Oathbreaker (−2) with the Vigil and Sworn-eligible with the Court; Druid begins Path-walker+ with the Greenoath and is marked for Unleafing if Rootspeech is exposed; Ravager begins Guest with the Red Moot under a contested name; Necromancer begins Ungowned (−2) with the Lectorate and one tier up with the Marginalia.
9. **Integrity.** All reputation changes are computed server-side from validated events, written as append-only ledger rows with a source id, and are idempotent per (character, source event). The client never submits a reputation value.

---

# Names introduced in this document

Minor proper nouns not present in `CANON_CORE.md`. All are subordinate to canon and may be amended through the continuity process.

**Canopy:** Primes Lucien Armagnet, Odile Ferrand, Gaspard Thune, Mathurine Leval, Roland Castaing, Yvaine Desrosiers · Beacon Thierry Halloran · High Canon Benoît the Witness-Blessed · High Canon Marguerite III "the Shutterer" · the Canticle of Leaves · the Stewards' Concord · the Lesser Hours · the Sealed Eighth · the Index of Corrections · the Gilded Ossuary · the Dark-Without-Leaf · the Canopy Above (term in canon; doctrine detailed here) · Bright Lamp / Shuttered Lamp parties · Returners, Stewards, Scourgists, Demonists, Embracers · the Feast of Stewards · order names: the Crowned Bough, the Almoners of the Tide, the Foundation, the Green Bough, the Red Bough Penitent, the Loom, the Quiet Bough · Lamplit ranks Wick/Lamp/Lantern/Beacon.

**Saltwrit:** the Tidewrit · the Brine Psalter · the Sounding Books · the Common Cup · Salting · Brimming (as term) · the Low Tide Vigil · Saint Ebb's · the Twelve Signatories · Tallymaster Ruan Tregarrow · Principal Jago Tregarrow · Cupbearer Loveday Pascoe · Sounder Keziah Dunn · Free-Tiders, Strand-Keepers · the Auditors (office) · the Drowned Quarter (named in canon spine context; detailed here).

**Karrowmark:** Bloodspeakers · the Reddened · the Supper-Saying · the Tally of Throats · the Winter Words · the Long Table · Hraga First-Cut · High Thane Ulfrek Barrow-Father · Bloodspeaker Ysket Many-Winters · Bidden / Taken traditions · Gatherers / Scatterers · the Thaneswar dates (1,179–1,181).

**Kindreds:** the Sayings · heart-trees · Seeding · the Listening · Unleafing (as punishment) · Hedge-kin · Elowen First-Hollow · Speaker Orrish Deepfern · Hedge-captain Brae Alderwick · the Thornless (party).

**Kharn Dorrach:** the Bargain-Stone · the Nine Rules of Hand · the Silence of Twenty-Nine · Sealwrights, Rememberers · Keepers / Recallers · Brannoch Deep-Hand · Sealwright-General Marda Ketterick · Sealwright Enna Ketterick · Surveyor Dunmar Sixth · the guild assignments of the nine Anvils.

**Vessarine:** the Doctrine of the Footnote · the Rule of Citation · the Great Concordance · the Black Shelf List · the Office of Errata · the Disputation Steps · Lector Primus Callixta Roon · Provost Ignatius Vell · Lector Cassian Roon-Aldous · Reader Philippa Dace · Magister Tobiah Finch · Lector Ottoline Marsh-Vey.

**Vhalic / Quietist:** the Mortuary school, the Barrow-readers, the Unwept · Sister Null · the Rule of Less · the Blank Office · the Kindness · the Stilled · Brother Ash · the Stilled Sister of the Unspoken Glade · Novice Tamsy Reed · Gentle / Opening tendencies.

**Briar-Sworn:** the Sayings of Mother Agnes · the Prick-Song · Pollen Mass · the Offered · Thorn-Mothers/Fathers · Thorn-Father Corwin Aske · Perrin (the Offered Boy) · "the Gardener's Hand" · the Universal Tithe.

**Kesh:** the Cult of the Undying Name · the Litany of Kesh · the Glass Stelae · the river Amar · Name-Priests · the Night of One Name.

**Court, Vigil, Wakeful, Marginalia, Last Axe:** Hallowmere Keep · Ser Hugh Ravensworth · Dame Alys Corbray · Old Wat Fennick · the Inner Ring · Squire Bettris Hale · Rood-keeper Alban Stroud · the Unthorned · Sergeant Cobb Arrowsmith · "Lamp" Nell · the Returned (Wakeful slang) · Glossator Emlyn Darke · "Pilcrow" · the Erratum · Marginalia ranks (Glossator, Annotator, Catchword, Blank Leaf) · Hesk Gant ("Gant's Daughter") · Old Edda the Charcoal-Burner · Fellers / Pruners · Last Axe ranks (Haft, Edge, Kindling).

**Folk:** the Lantern Custom · hedge-saints · the Scribe at the Door.

**Mechanics terms:** Reckoning quests · pivot decisions · covert reputation / exposure · all reputation tier names.
