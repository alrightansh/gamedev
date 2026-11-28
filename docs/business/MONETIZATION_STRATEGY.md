# THORNWAKE — Monetization Strategy

> **Status:** Phase 0 plan, awaiting approval. **Nothing in this document is implemented.** No payment, advertising or analytics provider is integrated, contracted or configured.
> **Numbers:** every price, rate and percentage here is a *planning assumption to be validated* (marked **[A]**). None is market data. Do not quote them externally.
> **Related:** `LIVE_OPERATIONS_PLAN.md` (seasons, admin tooling), `docs/technical/SECURITY_ARCHITECTURE.md`, `ACCOUNT_ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `TECHNICAL_ARCHITECTURE.md` (commerce module), `docs/creative/CANON_CORE.md` (reveal schedule that cosmetics must respect).
> Commercial systems are built in **Phase 7**, not before. This document exists now so that Phases 1–6 do not make decisions that later force bad monetization.

---

## 1. Objectives and non-objectives

**Objectives**

1. Fund continued development and hosting of a free game from revenue that players give willingly.
2. Keep the entire core campaign, all classes, all combat power and all co-op play free.
3. Make every purchase legible: the player knows exactly what they get, for how long, before paying.
4. Build revenue that scales with goodwill and retention rather than with pressure.

**Non-objectives**

- Maximising revenue per user. We will leave money on the table to keep trust.
- Monetising frustration, time-gates, inventory pain or difficulty.
- Any system whose revenue depends on a small number of players overspending.

## 2. Player-trust charter

This charter is a product constraint, not marketing copy. A change that violates it requires an explicit owner decision recorded as an ADR and announced to players in advance.

| # | Commitment | Concretely means |
|---|---|---|
| C1 | **Cosmetic-only purchases** | No purchasable item, pass, membership or ad reward changes damage, defence, drop rates, drop quality, movement, cooldowns, inventory capacity affecting gameplay, crafting outcomes, or matchmaking priority. |
| C2 | **No pay-to-win, no pay-to-skip-power** | No paid XP boosts, loot boosts, stat items, revive tokens, crafting accelerators or paid gear. No paid level skips. |
| C3 | **No loot boxes or gambling mechanics** | No paid randomised rewards of any kind: no boxes, gacha, keys for chests, paid rerolls, wheels, or "mystery bundles". Every paid product has fixed, fully listed contents. |
| C4 | **No dark patterns** | No fake countdowns, fake scarcity, confirm-shaming, pre-ticked upsells, obscured cancel flows, deceptive currency bundles sized to leave leftovers, or purchase prompts during or immediately after a death or boss failure. |
| C5 | **Clear disclosure** | Every product page lists contents, price in local currency with tax treatment, whether it is one-off or recurring, renewal date and price if recurring, and refund terms. |
| C6 | **Core story always free** | All five campaign Ages, when released, are playable without payment. No main quest, faction questline, personal class questline, region or boss required for the story is paywalled. |
| C7 | **Classes are free** | The four launch classes are free. Future classes are free to play; see §8 for what may be sold around them. |
| C8 | **Ads are optional and never interrupt play** | See §7. A player can complete everything without ever watching an ad. |
| C9 | **Paid cosmetics do not vanish** | A purchased cosmetic is a permanent account entitlement for as long as the game runs, including after refunds of *other* items and after a membership lapses (membership-exclusive loans excepted and labelled). |
| C10 | **Spend controls** | Purchase history is always visible. Optional self-set monthly spend limit. Parental/age handling per §15. |
| C11 | **Earnable prestige stays earned** | Cosmetics that signify achievement (boss titles, difficulty-tier trophies, leaderboard marks) are never sold. |
| C12 | **Honest shutdown terms** | If the service ever closes, purchases stop being sold a published period beforehand and the closure is announced with notice. (Exact periods: legal review.) |

**Test for any proposed product:** *Would a free player in the same party be weaker, slower to progress, or shut out of content because they did not buy it?* If yes, it is rejected.

## 3. Revenue streams at a glance

| Stream | Type | Activation phase | Notes |
|---|---|---|---|
| Cosmetic marketplace | One-off purchases | Phase 7 (post-beta gate) | Primary stream. Direct real-money prices. |
| Seasonal pass (premium track) | One-off per season | After at least one free-track-only season has run cleanly | Never expires once bought. |
| Supporter membership | Recurring subscription | After one-off purchases are proven stable | Cosmetic and community benefits only. |
| Optional content packages | One-off purchases | Expansion 1 or later | Side content only; story stays free (§8). |
| Advertisements | Optional rewarded / out-of-game placements | Last; only if owner approves after compliance review | May never be activated. The game must be viable without it. |

## 4. Currency design

### 4.1 Decision: no purchasable virtual currency at launch

All real-money products are priced and sold **directly in the player's local currency**. There is no paid "gems"-style intermediary.

**Why**

- Disclosure (C5): the player sees the real price, not an abstracted one.
- Removes the leftover-balance dark pattern (C4) by construction.
- Avoids the regulatory, accounting and refund complexity of stored-value balances (deferred revenue, regional rules on virtual currency disclosure, unspent-balance obligations).
- Smaller fraud surface: there is no purchasable balance to steal, launder or duplicate.

**Cost of this decision:** no micro-transactions below the payment provider's practical minimum, and no "gift a balance" feature. Accepted. Revisit only with legal advice and an ADR.

### 4.2 Earned currencies (gameplay only)

| Currency | Working name | Source | Sinks | Purchasable? | Tradeable? |
|---|---|---|---|---|---|
| Gameplay coin | **Marks** | Enemy drops, quest rewards, vendor sales | Vendors, crafting fees, enchanting, repairs if any | Never | Design decision deferred to Phase 4 (default: no player trading at launch) |
| Crafting materials | per-region materials | Drops, salvage, world events | Crafting, enchanting | Never | As above |
| Cosmetic tokens | **Wicks** | Season free track, achievements, seasonal challenges, optional rewarded ads (capped) | A rotating shelf of earnable cosmetics and past free-track rewards | Never | Never |
| Faction reputation | per `faction.*` | Faction quests and activities | Unlocks faction vendors/cosmetics | Never | Never |

Names are working names and must live in content data.

Rules:

- All balances are server-side, held in an append-only ledger with idempotent transactions (see `DATABASE_DESIGN.md`). The client never states a balance.
- Wicks exist so that a player who never pays still has a meaningful cosmetic progression, and so that ad rewards (if ever enabled) have somewhere harmless to land.
- No conversion exists from real money to Marks, materials, reputation or Wicks, directly or indirectly (including via paid items that can be sold to vendors — paid cosmetics have no vendor value and cannot be salvaged).

### 4.3 Legal and regional cautions (for legal review, not conclusions)

- Even earned-only currencies can attract consumer-protection attention if combined with paid randomness. We have none (C3); keep it that way.
- If player-to-player trading is ever added, real-money trading risk and anti-money-laundering exposure must be reassessed before it ships.
- If a purchasable currency is ever introduced: local-price equivalence display, no odd-sized bundles, refund treatment of unspent balance, and age-related restrictions all need review per region first.

## 5. Cosmetic marketplace

### 5.1 Product types

| Type | Scope | Notes |
|---|---|---|
| Character appearances | Per class, full-body look | Must preserve class silhouette and readability in co-op. |
| Armour appearances | Per slot or set; transmog over equipped gear | Never hides gameplay-relevant state (e.g. a telegraphed buff). |
| Weapon appearances | Per weapon family | Hitbox and reach unchanged; effect must not obscure telegraphs. |
| Spell/ability effects | Recolour or restyle of an ability's VFX | **Clarity budget:** same footprint, same timing, enemy-facing readability unchanged. Reviewed by combat design. |
| Portal / entrance effects | Town portal, dungeon entry | Out-of-combat only. |
| Companion skins | Appearance of summons/pets where a class has them | Summon readability rules as for spells. |
| Emotes and animations | Social, idle, victory | Cannot be triggered during hit-stun or to cancel animations. |
| Profile decorations | Frames, backgrounds, nameplates | Shown on profile and party UI. |
| Banners | Party/camp banners | Purely decorative. |
| Stash/UI themes | Out-of-game and inventory skin | No extra capacity. |

**Clarity rule (applies to all):** a cosmetic may never make a player, an ally's ability, or an enemy telegraph harder to read. Any cosmetic can be locally hidden by other players via a "simplified effects for allies" setting.

### 5.2 Lore-grounded collections (examples)

Collections are authored as content data and must pass the continuity review (`LIVE_OPERATIONS_PLAN.md` §3). **Spoiler rule:** a store item may only reference what a player who has *not* started the campaign could learn from the public setting. It may never reference a hidden truth, a boss identity before that boss's content has been live for a full season, or anything on the reveal ladder for the overarching antagonist.

| Collection (working title) | Culture / faction | Contents sketch | Spoiler check |
|---|---|---|---|
| **Vigil Parade Harness** | Veldrenn, the Oaken Vigil (as publicly known: royal guard) | Lacquered oak-and-steel armour looks, oak-leaf shields, vow-ribbon weapon wraps | Shows the Vigil as honoured guardians only. No thorn motifs until Age I ch.3 has been live a season. |
| **Canopy Processional** | The Sevenfold Canopy | Seven-bough vestments, gilded censers as off-hand looks, stained-light spell tints | Devotional and sincere. Nothing implying the gods' fate. |
| **Red Moot Feast-Gear** | Karrowmark | Antler and red-cloth war dress, feast-hall banners, bone-toggle cloaks | "Red Bough" iconography as the clans display it; no Supper imagery. |
| **Lectorate Robes of the Chairs** | Vessarine | Chair-colours, index-tab stoles, footnote-ribbon staves, a lectern portal effect | Public academic regalia only; nothing Vhalic. |
| **Kindred Moss-Weave** | Sibbelwood Kindreds | Living-moss mantles, grove-mask looks, firefly and leaf-fall spell tints | Forest as beautiful and strange. No graft imagery. |
| **Saltwrit Tally-Finery** | Saltwrit League | Brocade coats, salt-crystal jewellery, ledger-chain belts, tide-glass weapon looks | Memory-salt appears as a luxury good, as any traveller would see it. |
| **Emberwick Lantern-Bearers** | The Wakeful (hub faction) | Patched militia gear, lantern back-pieces, refugee-banner set | Safe at launch; this is the first thing players see. |
| **Old Ysmar Glyphwork** | Lost empire (ruins are public knowledge) | Glyph-etched weapon looks, verdigris armour, ruin-arch portal | Decorative glyphs only; real inscriptions carrying lore are *never* sold — lore is found in play. |

**Reserved for earning, never sold (C11):** anything tied to the Briar or the Hush as worn trophies (e.g. a thorn-crown from a regional boss, a silence-pale cloak from a high difficulty tier), boss titles, grave-marker motifs from the opening, and anything in the Ledger's handwriting. These are the game's prestige language and must stay unpurchasable.

### 5.3 Store design rules

- **Fixed shelf plus rotation.** A permanent catalogue of evergreen items; a featured rotation changes on a published schedule. Rotated-out items remain purchasable from the catalogue or return on a stated cycle. No "last chance forever".
- **Bundles are honest.** A bundle lists each item and its individual price; owned items reduce the bundle price pro rata ("complete the set").
- **Preview everything** on the player's own character, in motion, before purchase.
- **No store prompts in play.** The store is reachable from the main menu, the hub's menu and the account portal. No pop-ups in dungeons, on death, on boss wipes, or on loot drops.
- **Two-step purchase** with a summary screen; for the first purchase on an account, a slightly longer confirmation that states refund terms.
- **Gifting:** deferred. If added, it is gift-of-item to a friend of established standing, never a transferable balance.

## 6. Seasonal pass

### 6.1 Structure

| Property | Plan |
|---|---|
| Season length | Target **12 weeks** **[A]**; may flex 10–14 with notice. Seasons run only when the team can staff them (`LIVE_OPERATIONS_PLAN.md` §2). |
| Tiers | ~40 **[A]**. Sized so a player engaging ~3–4 hours a week completes it within the season **[A]**; tuned from beta data. |
| Progress source | Season XP from ordinary play (dungeons, quests, world events) plus weekly and seasonal challenges. All content types contribute; no single "optimal" chore. |
| Free track | Every tier band has free rewards: Wicks, crafting materials, at least one complete cosmetic set across the season, achievements, event rewards. |
| Premium track | Additional cosmetics only: exclusive appearances, profile customisation, extra cosmetic unlocks. |
| Power | **Neither track grants combat power beyond what ordinary play already drops.** Free-track materials are convenience quantities, never exclusive materials. |
| Story | Season narrative content (quests, world events) is free to all. The pass rewards participation; it does not gate it. |

### 6.2 Anti-FOMO rules

1. **A purchased premium pass never expires.** After the season ends, the owner can continue to progress that pass at any time (one "active legacy pass" selectable alongside the current one).
2. **Buy late, lose nothing.** Buying premium at any point retroactively grants all premium rewards for tiers already earned.
3. **No tier-skip sales.** Tiers are not sold. (Selling skips monetises impatience and pushes design toward grind.)
4. **Catch-up:** weekly challenges accumulate — missed weeks remain completable for the rest of the season; late-season XP bonus for players below the median tier.
5. **Past passes return.** Premium tracks from previous seasons become purchasable from an **Archive** after a stated delay (planning assumption: two seasons **[A]**) at the same price. Exclusivity is "first", not "only".
6. **No login-streak rewards** and no rewards that require daily play.
7. **Honest end dates.** Real dates, published at season start; any extension only ever benefits players.

### 6.3 First season guardrail

The first live season runs **free-track only**, to validate pacing, challenge design and infrastructure before a premium track is ever sold.

## 7. Supporter membership

An optional recurring membership for players who want to back the project.

| Benefit | Detail | Charter check |
|---|---|---|
| Supporter badge and profile flair | Optional display | Cosmetic |
| Monthly supporter cosmetic | One item per month, permanently owned once granted | Cosmetic; kept after lapse (C9) |
| Supporter wardrobe themes | Cosmetic storage/stash UI themes | No capacity change |
| Extra profile customisation | Additional frames, backgrounds, banner slots | Cosmetic |
| Development diaries | Behind-the-scenes posts, art process, design notes | No gameplay or lore spoilers ahead of release |
| Test-realm access | Early access to selected **non-competitive** test environments; progress there is wiped and never transfers | No advantage on live |
| Current premium pass included? | **Open decision.** Default: *not* included at launch; revisit with data. | — |

Rules:

- No combat benefit, no queue priority that matters, no extra loot, no extra character slots that affect play (character slot count is the same for all players).
- Cancel in two clicks from the account portal, effective at period end; no retention maze. Reminder before each renewal where law requires and by default for annual plans.
- Items granted during membership stay. Anything that is a *loan* while subscribed (e.g. a rotating theme) is labelled as such before purchase.
- Lapsed members keep badge history ("supporter since/for N months") unless they hide it.

## 8. Expansion and content-package strategy

**Free, always:** campaign Ages I–V, their regions, main quests, faction questlines, personal class questlines, regional and story bosses, new difficulty tiers, balance and system updates, the free track of every season.

**May be sold as optional packages (fixed contents, fully listed):**

| Package type | May contain | May not contain |
|---|---|---|
| Cosmetic collection packs | Themed sets tied to an expansion's culture | Anything with stats |
| Side-story packs | Self-contained optional side tales (e.g. a historical vignette dungeon played as a non-canonical "account in the Ledger"), with cosmetic and Wick rewards | Main-story revelations; best-in-slot gear; unique legendaries with gameplay effects unavailable elsewhere |
| Supporter editions | Bundle of cosmetics, soundtrack, digital art book, name in credits tier | Early access to story content on live servers |
| Soundtrack / art book | Digital goods | — |

Rules:

- A side-story pack may add lore *colour* but never a rung of the main reveal ladder and never the only source of a fact needed to understand the story. Narrative continuity review signs this off.
- In co-op, if the party leader owns a side-story pack, **party members may join it without owning it** (they do not receive its cosmetic rewards). Paid content must not split friend groups.
- **Future classes:** free to play. A class may launch with an optional cosmetic "founder" bundle. Selling time-limited early access to a class is *not planned*; if ever considered it requires an ADR and a charter review, because early access to a class is arguably power.

## 9. Advertising policy

Advertising is the lowest-priority stream and the one most likely to damage trust. The default state is **off**. The game's business case must not depend on it.

### 9.1 Allowed placements (only after approval and compliance testing)

| Placement | Trigger | Reward | Cap **[A]** |
|---|---|---|---|
| Rewarded video — hub | Player chooses it at a specific hub fixture | Small Wick grant | 3 per account per day; 15 per week |
| Rewarded video — post-solo-activity | Offered on the results screen of selected **solo** activities, never in a party | Small Wick grant or cosmetic-only bonus roll for Wicks | Counts against the same cap |
| Static/out-of-game placement | Launcher/landing page, account portal footer, patch-notes page | None | Frequency-capped by provider |

Reward is **Wicks only** — never Marks, materials, XP, loot, revives or season XP. A paying user and a free user get identical combat outcomes whether or not anyone watches anything (C1, C8).

### 9.2 Hard prohibitions

Never:

- Interrupt combat, a boss encounter, a cutscene, dialogue or any multiplayer session.
- Show an ad automatically, on a timer, on death, on load, or between rooms.
- Require an ad to progress, to claim an earned reward, or to restore anything lost.
- Offer "double your loot" style rewards on gameplay drops.
- Serve ads to accounts flagged as minors where regional rules or provider policy forbid it, or personalised ads without valid consent.
- Allow ad creatives in categories on the blocklist (gambling, adult, political, weapons, crypto/financial speculation, competitor games at owner's discretion).
- Render third-party ad code inside the game canvas's privileged context (see §9.3).

Supporter members and any account that has made a purchase can disable all ad surfaces globally. **[A]** (Also open: simply never show ads to payers by default.)

### 9.3 Ad abstraction layer (requirements)

A provider-agnostic interface so no game code references an ad network.

```
AdService
  isAvailable(placementId) -> { available, reason }
  requestRewarded(placementId) -> AdSession      // user-initiated only
  onCompleted(AdSession) -> RewardClaimToken      // opaque, short-lived
NullAdProvider                                    // default; always unavailable
```

- **Default provider is `NullAdProvider`.** Placements render nothing when unavailable; no empty frames, no "ad failed" nags.
- **Reward validation is server-side.** The client submits a claim token; the server verifies completion via the provider's server-to-server callback (signed), enforces caps, and writes the Wick grant to the ledger idempotently. No client-attested rewards.
- **Isolation:** provider SDKs load only on demand, in a sandboxed iframe/origin separate from the game and account origins, with a strict CSP. They get no access to tokens, cookies or game state.
- **Consent gate:** no provider script loads before the consent state allows it (§13.3).
- **Kill switch:** each placement and the whole system are behind server-controlled feature flags.
- **Performance budget:** loading an ad may not degrade frame rate in active play, because ads never load during active play.

## 10. Pricing assumptions

All **[A]** — placeholders for modelling and legal/tax review, in a USD reference. Not commitments.

| Product | Reference price **[A]** | Notes |
|---|---|---|
| Single small cosmetic (emote, profile frame) | 2–4 | |
| Weapon or spell-effect appearance | 4–8 | |
| Full character/armour appearance | 8–15 | |
| Collection bundle | 15–25 | Hard ceiling for any single bundle **[A]**: 30 |
| Premium seasonal pass | 8–10 | Same price in Archive |
| Supporter membership | 5 / month; annual at ~10 months' price | |
| Side-story pack | 5–12 | |
| Supporter edition | 20–40 | |

Principles:

- **No single purchase above the bundle ceiling**, and no "whale" tiers. Total possible spend per season is naturally bounded by a finite catalogue.
- **Regional pricing:** local-currency price lists per region using the payment provider's supported currencies, set from a purchasing-power-aware table reviewed quarterly, with tax-inclusive display where local law expects it. Abuse controls: billing-country must match payment-method country; region changes rate-limited.
- **Sales:** occasional, honest discounts with the real prior price shown (many jurisdictions regulate reference-price claims — legal review). No perpetual "sale".
- **Price changes** to recurring products: advance notice and explicit consent where required.

## 11. Payment infrastructure requirements

Design detail belongs in `TECHNICAL_ARCHITECTURE.md` (commerce module of the platform API) and `SECURITY_ARCHITECTURE.md`; data model in `DATABASE_DESIGN.md` (purchases, entitlements, subscriptions). This section states the business requirements those designs must satisfy. Provider is undecided; the baseline assumes a Stripe-style provider with hosted checkout. **No provider is to be integrated without explicit owner approval, sandbox testing and legal review.**

| # | Requirement |
|---|---|
| P1 | **Hosted checkout only.** Card data never touches our servers or front-end code. We store provider customer/payment references, never card numbers. |
| P2 | **Server-created checkout sessions.** The server decides product, price and currency from the catalogue; the client sends only a product id. Client-supplied prices are ignored. |
| P3 | **Entitlements are granted only from verified, provider-signed webhook events** (signature, timestamp tolerance, replay protection). A client "success" redirect only shows a pending state and polls. |
| P4 | **Idempotency.** Every provider event id is recorded; reprocessing is a no-op. Every grant uses an idempotency key derived from the order line. |
| P5 | **Atomicity.** Recording the purchase and granting the entitlement happen in one database transaction; failures are retried from a durable queue and alarmed. |
| P6 | **Purchase history** visible to the player in the account portal: item, date, price, tax, status, receipt/invoice link. |
| P7 | **Refunds and chargebacks.** Refund → entitlement revoked for that item only (cosmetic unequipped, not deleted from history). Chargeback → revoke, flag account for review; no automatic ban on first occurrence. Policy for consumed/time-limited goods: legal review. |
| P8 | **Subscriptions.** Lifecycle driven by provider events (created, renewed, payment failed, cancelled, expired). Grace period on payment failure **[A]** 7 days. Cancel from the account portal without contacting support. |
| P9 | **Tax and invoicing.** Use the provider's tax calculation or a merchant-of-record arrangement; issue compliant receipts/invoices where required. Decision between "own merchant" and "merchant of record" is an open business decision with large compliance impact — see §15. |
| P10 | **Regional currency support** via provider price lists (§10). |
| P11 | **Reconciliation.** Daily job compares provider payouts/events with our purchase ledger; discrepancies surface in the admin portal (`LIVE_OPERATIONS_PLAN.md` §7). |
| P12 | **Fraud controls.** Provider risk tools enabled; velocity limits per account/payment method; new-account purchase limits **[A]**; manual review queue. |
| P13 | **Separation of duties.** The commerce module is the only component that can write entitlements; admin grants go through an audited, dual-controlled path. Webhook endpoint is isolated, rate-limited and accepts only provider IPs/signatures. |
| P14 | **Test mode discipline.** Sandbox keys in dev/staging only; production keys in the secret manager; a staging purchase can never grant a production entitlement. |

## 12. Entitlement model

An **entitlement** is the server's record that an account may use something. It is the only source of truth for ownership; the client is told what it owns and never tells the server.

| Field | Meaning |
|---|---|
| `account_id` | Owner. Entitlements are account-wide unless stated. |
| `sku` | Catalogue item (versioned definition in content data). |
| `kind` | `permanent` · `subscription_bound` (valid while membership active) · `season_pass` (permanent right to progress pass N) · `loan` (time-boxed, labelled) |
| `source` | `purchase` · `season_free` · `season_premium` · `achievement` · `wick_shop` · `support_grant` · `promo` · `membership` |
| `source_ref` | Purchase line, season tier, achievement id, or admin audit event id |
| `status` | `active` · `revoked` (with reason: refund, chargeback, error correction) · `expired` |
| `granted_at`, `revoked_at` | Timestamps |

Rules:

- A SKU bundle expands to individual item entitlements at grant time, so partial ownership and "complete the set" pricing work.
- Revocation never deletes rows; history is preserved.
- Granting is idempotent on (`account_id`, `sku`, `source_ref`).
- Game server and client read a signed/short-lived entitlement snapshot at session start; equipping a cosmetic is validated server-side against it.
- Cosmetics have **no stats fields** in their schema. The content validator rejects any cosmetic definition that references a gameplay modifier (structural enforcement of C1).

## 13. Analytics and KPIs

### 13.1 KPI definitions

| KPI | Definition | Notes |
|---|---|---|
| **DAU / MAU** | Distinct accounts with ≥1 authenticated game session in a UTC day / trailing 30 days | Report DAU/MAU "stickiness" |
| **Retention D1/D7/D30** | % of a registration-day cohort with a session on day 1/7/30 after registration (bounded, not rolling) | Also report by acquisition channel if known |
| **Average session length** | Mean and median of session duration (first to last authenticated activity, 15-min idle cut-off) | Median is the headline |
| **Dungeon completion rate** | Completed runs ÷ started runs, by dungeon, difficulty tier, party size, class mix | Also wipe location histogram |
| **Returning players** | Accounts active in a week that were inactive the prior 4 weeks but active before | Reactivation health |
| **Churn** | % of accounts active in month *M* with no session in *M+1* | Split payer / non-payer |
| **Conversion to paying** | Accounts with ≥1 completed purchase ÷ accounts active in the period; also cohort lifetime conversion | |
| **ARPPU** | Net revenue ÷ distinct paying accounts in the period | Net of refunds, chargebacks, tax; before provider fees stated separately |
| **ARPDAU / ARPU** | Net revenue ÷ DAU (daily) or ÷ MAU (monthly) | |
| **Cosmetic purchase rates** | Units and purchasers per SKU and per category ÷ active accounts; store-view → purchase funnel | |
| **Season-pass conversion** | Premium purchasers ÷ accounts with season progress ≥ tier 1; plus completion rate by track | |
| **Advertisement engagement** | Opt-in rate (accounts watching ≥1 rewarded ad ÷ eligible accounts), completions per opted-in user, cap-hit rate | Only if ads are ever enabled |
| **Refund and chargeback rate** | Refunded/charged-back orders ÷ orders | Trust and fraud signal |
| **Spend concentration** | Share of revenue from top 1% / 10% of payers | **Guardrail metric:** a rising concentration is a warning, not a win |

### 13.2 Event taxonomy (planned)

Naming: `domain.object.action`, snake_case properties, schema-versioned. Events are emitted **server-side** wherever the server knows the fact; client events are limited to UX funnels and performance.

| Domain | Example events | Key properties |
|---|---|---|
| `account` | `account.registered`, `account.login.succeeded` | pseudonymous account id, auth method class (password/social/passkey) |
| `session` | `session.started`, `session.ended` | duration, platform class (desktop/mobile), client build |
| `character` | `character.created`, `character.level.gained` | class, level |
| `dungeon` | `dungeon.run.started`, `.completed`, `.abandoned`, `.wiped` | dungeon id, tier, party size, class mix, duration, room index |
| `boss` | `boss.encounter.started`, `.defeated`, `.failed` | boss id, phase reached, attempts |
| `quest` | `quest.accepted`, `.step.completed`, `.completed`, `quest.decision.made` | quest id, decision id |
| `economy` | `economy.currency.earned`, `.spent`, `economy.item.crafted` | currency, amount, source/sink |
| `store` | `store.viewed`, `store.item.previewed`, `store.checkout.started` | sku, surface |
| `commerce` (server only) | `commerce.purchase.completed`, `.refunded`, `commerce.subscription.started`, `.renewed`, `.cancelled` | sku, net amount, currency, region |
| `season` | `season.tier.reached`, `season.challenge.completed`, `season.premium.purchased` | season id, tier |
| `ads` | `ads.rewarded.offered`, `.started`, `.completed`, `.reward.granted` | placement id |
| `perf` | `perf.fps.sample`, `perf.load.completed`, `perf.disconnect` | aggregates only |

### 13.3 Privacy-conscious collection rules

1. **Data minimisation.** Collect only what a named KPI or operational need requires. Every event has an owner and a documented purpose; events without one are deleted from the schema.
2. **Pseudonymous by default.** Analytics uses a rotating-salt pseudonymous id, not the account id, email or display name. The join key to accounts is held separately with restricted access.
3. **No sensitive data.** No free-text chat content, no precise location (country/region from billing or coarse IP, IP then discarded), no device fingerprinting, no contact lists, no cross-site tracking identifiers.
4. **First-party first.** Prefer self-hosted or privacy-focused analytics; no third-party marketing trackers in the game client or account portal.
5. **Consent.** Strictly necessary operational telemetry (errors, security, fraud) is separated from optional product analytics; optional analytics and any advertising respect the player's consent state and regional requirements, with an in-portal privacy setting.
6. **Retention.** Raw events **[A]** 13 months, then aggregated; commerce records kept as tax/accounting law requires.
7. **Rights.** Data export and deletion requests (account portal) cover analytics data linked to the account.
8. **Minors.** No behavioural profiling of accounts flagged as minors; see §15.
9. **Access.** Analytics Viewer role sees aggregates only; no row-level player lookup from analytics tooling.
10. **No selling or sharing** of player data with third parties for their own purposes.

## 14. Unit economics model

A deliberately simple model for scenario planning. All inputs are placeholders to be replaced with measured values after beta. **No scenario below is a forecast.**

### 14.1 Formulas

```
Paying users (month)        PU   = MAU × c                      c = monthly payer conversion
Gross revenue (month)       GR   = PU × ARPPU_gross
Net revenue                 NR   = GR × (1 − t) × (1 − f) × (1 − r)
                                   t = effective tax share, f = payment/platform fee share, r = refund+chargeback share
Ad revenue (if enabled)     AR   = DAU × o × v × 30 × eCPM / 1000
                                   o = opt-in rate, v = completed views per opted-in user per day
ARPU                        = (NR + AR) / MAU
Variable cost per MAU       VC   = hosting + bandwidth/CDN + support + provider minimums, per MAU
Contribution (month)        CM   = NR + AR − MAU × VC
Operating result            OR   = CM − fixed costs (people, tools, legal, audio/art contracting)
Lifetime value              LTV  ≈ ARPU × expected lifetime months  (lifetime ≈ 1 / monthly churn, capped)
Acquisition constraint      CAC  < LTV × target margin   (organic-first; paid acquisition is not planned)
Break-even MAU              MAU* = fixed costs / (ARPU − VC)
```

### 14.2 Scenario table (fill after beta)

| Input | Conservative | Base | Optimistic | Source when measured |
|---|---|---|---|---|
| MAU | *tbd* | *tbd* | *tbd* | Analytics |
| Monthly payer conversion *c* | *tbd* | *tbd* | *tbd* | Commerce |
| ARPPU (gross, monthly) | *tbd* | *tbd* | *tbd* | Commerce |
| Season-pass conversion | *tbd* | *tbd* | *tbd* | Season |
| Supporter subscribers ÷ MAU | *tbd* | *tbd* | *tbd* | Commerce |
| Fee share *f* | provider quote | | | Provider contract |
| Refund share *r* | *tbd* | | | Commerce |
| Variable cost per MAU | *tbd* | | | Infra billing ÷ MAU |
| Fixed monthly cost | *tbd* | | | Budget |

Planning discipline:

- Until measured, model with pessimistic conversion and assume **ads = 0**.
- Infrastructure spend follows players, not hopes (`TECHNICAL_ARCHITECTURE.md`: smallest footprint that works).
- Track **cost per MAU** from the first public test so break-even MAU is known early.
- Review the model at each activation gate (§16).

## 15. Compliance checklist (for legal review)

This is a list of questions to put to qualified counsel and tax advisers. It is not legal advice and makes no jurisdiction-specific claims.

**Consumer law**

- [ ] Terms of Service, Privacy Policy, Refund Policy drafted and reviewed for target regions.
- [ ] Pre-contract information: total price, taxes, recurring terms, digital-content right-of-withdrawal handling and any required express consent/acknowledgement.
- [ ] Price-reduction and reference-price rules for sales.
- [ ] Rules on virtual items/currencies disclosure (we sell items directly; confirm treatment).
- [ ] Confirmation that the catalogue contains no paid random-reward mechanics (regional loot-box rules then should not apply — confirm).
- [ ] Unfair-commercial-practice review of store UX against C4.
- [ ] Service-closure and entitlement-duration language (C12).

**Minors**

- [ ] Minimum age and age-assurance approach per region; parental consent requirements for data processing.
- [ ] Purchase restrictions or limits for minors; advertising restrictions for minors.
- [ ] Children's-privacy regimes applicability, including for any ad or analytics provider.

**Subscriptions**

- [ ] Auto-renewal disclosure, consent capture, renewal reminders, cancellation-method parity ("as easy to cancel as to join"), price-change notice.
- [ ] Trial rules if trials are ever offered (none planned).

**Privacy and data protection**

- [ ] Lawful bases per data category; consent mechanism for optional analytics/ads; records of processing; data-processing agreements with providers; international transfer mechanism; breach-notification procedure; data-subject request process and timelines.

**Payments**

- [ ] Provider terms; PCI scope confirmation (hosted checkout → minimal scope); strong-customer-authentication handling by provider; chargeback process; sanctions/restricted-territory screening.

**Tax**

- [ ] Digital-services VAT/GST/sales-tax registration and collection obligations per region, or use of a merchant of record.
- [ ] Invoice/receipt content requirements; record retention periods.
- [ ] Revenue recognition for season passes and subscriptions (accounting advice).

**Advertising (only if activated)**

- [ ] Ad-network policy compliance for rewarded placements and browser games; consent-framework requirements; category blocklist; disclosure that rewarded content is advertising.

**Intellectual property**

- [ ] Title, logo and key proper nouns trademark clearance (the title is a working name); licences for all art/audio; contributor agreements.

**Platform policies**

- [ ] If distributed through any web-game portal or store in future: their payment, ad and revenue-share rules may override parts of this plan.

## 16. Phased activation plan

Each gate is go/no-go, decided by the owner, recorded in `PROJECT_STATUS.md`. Failing a gate stops activation; it does not stop the game.

| Stage | When | What turns on | Go/no-go gates |
|---|---|---|---|
| **M0 — Design constraints** | Phases 1–6 | Nothing. Cosmetic slots, entitlement reads and Wick ledger are *designed for*; cosmetic schema has no stat fields. | Charter (§2) approved. |
| **M1 — Earned cosmetics** | Phase 6–7 | Wicks, earnable cosmetic shelf, wardrobe UI. No money. | Inventory/currency ledger tests green; no dupe findings in security testing. |
| **M2 — Commerce in sandbox** | Phase 7 | Store UI, hosted checkout in provider **test mode**, webhooks, entitlements, refunds, reconciliation, purchase history. | End-to-end purchase/refund/chargeback tests automated; webhook forgery and replay tests pass; idempotency proven under duplicate delivery. |
| **M3 — Legal readiness** | Before any real charge | — | §15 reviewed by counsel; ToS/Privacy/Refund policies published; tax set-up or merchant-of-record in place; support process staffed. |
| **M4 — Limited live store** | Public beta or after | Small evergreen catalogue, real payments, one or two regions. | Security review complete; D7/D30 retention at a level the owner judges healthy; crash/disconnect rates within targets; rollback tested. |
| **M5 — Free-track season** | First season | Season progression, free track only. | Live-ops pipeline (manifests, flags, rollback) exercised on staging; team capacity confirmed. |
| **M6 — Premium pass** | Second season at earliest | Premium track + Archive rules. | Free season pacing validated (completion distribution acceptable); refund rate and support load from M4 acceptable. |
| **M7 — Supporter membership** | After M6 stable | Recurring billing. | Subscription lifecycle tests (renew, fail, grace, cancel, expire) automated; cancellation UX reviewed against §15. |
| **M8 — Content packages** | Expansion 1 or later | Side-story packs, supporter editions. | Continuity sign-off that no main-story fact is paywalled; party-join rule implemented. |
| **M9 — Advertising (optional)** | Last, possibly never | Rewarded placements via a real provider. | Owner approval; provider policy and consent compliance tested; server-side reward validation proven; player communication published in advance; measurable harm check (retention, sentiment) after a limited trial with a pre-agreed rollback threshold. |

**Standing kill switches:** store, each product category, pass sales, subscriptions (stop new sign-ups) and every ad placement are independently disableable by server-side feature flag without a client release.

## 17. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Cosmetic-only revenue is insufficient to cover costs | Project unsustainable | Keep fixed costs low; measure cost per MAU early; supporter membership and editions for goodwill revenue; do **not** respond by breaking the charter — respond by scoping cadence down. |
| Charter erosion under revenue pressure | Loss of trust, hard to recover | Charter changes require ADR + advance public notice; structural enforcement (no stat fields on cosmetics; validator). |
| Pixel-art cosmetics are costly per unit (each look × each class × all animations) | Thin catalogue or art bottleneck | Palette-swap and layered-sprite pipeline planned in the art standards; prefer weapon/effect/profile cosmetics with lower animation cost; price catalogue size into the season plan. |
| Cosmetics harm combat readability | Gameplay quality, co-op frustration | Clarity budget, combat-design sign-off, per-player "simplified ally effects". |
| Payment fraud / chargebacks | Fees, provider account risk | Provider risk tools, velocity limits, reconciliation, manual review. |
| Webhook forgery, replay or entitlement duplication | Free goods, corrupted ledger | P3–P5, P13; automated security tests at M2. |
| Regional pricing arbitrage | Revenue leakage | Billing-country checks, region-change limits. |
| Regulatory change (virtual goods, minors, subscriptions, ads) | Forced redesign | No paid randomness; direct pricing; counsel review at each gate; feature flags per region. |
| Ads damage perception of a dark-fantasy premium-feeling game | Reputation | Ads last, optional, Wick-only, trial with rollback threshold; acceptable outcome is "never ship ads". |
| Season cadence unsustainable for team size | Burnout, broken promises | Cadence is a target; seasons can lengthen; never pre-sell future seasons. |
| Store spoilers leak story reveals | Narrative damage | Spoiler rule in §5.2 and continuity sign-off on every SKU. |
| Spend concentration in few players | Ethical and reputational | Price ceiling, finite catalogue, spend-limit tool, concentration tracked as a guardrail metric. |
| Title/trademark conflict discovered late | Rebrand cost across store assets | Title kept configurable; clearance before any commercial launch. |

## 18. Open decisions (owner)

1. Payment provider and own-merchant vs merchant-of-record.
2. Launch regions and currencies.
3. Whether supporter membership includes the current premium pass.
4. Archive delay for past premium tracks (assumed two seasons).
5. Whether advertising is ever activated; if so, whether payers see none by default.
6. Minimum age and age-assurance approach.
7. Player trading (default: none), which affects several safeguards above.
