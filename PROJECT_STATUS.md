# THORNWAKE — Project Status

**Last updated:** 2026-11-28
**Current phase:** Phase 0 — Creative & Technical Foundation
**Phase state:** Drafted (Canon v0.1). **Awaiting owner approval.** Phase 1 has not started and must not start before approval.

## Phase 0 report

### Work completed

All sixteen Phase 0 documents exist as first complete drafts (about 13,000 lines), plus a spoiler-complete canon core, eight ADRs and the project reference.

| Document | Location | Lines |
|---|---|---|
| Master Design Document | `docs/MASTER_DESIGN_DOCUMENT.md` | 183 |
| Canon Core (source of truth) | `docs/creative/CANON_CORE.md` | 199 |
| World Bible | `docs/creative/WORLD_BIBLE.md` | 960 |
| Cosmology | `docs/creative/COSMOLOGY.md` | 666 |
| Historical Timeline | `docs/creative/HISTORICAL_TIMELINE.md` | 426 |
| Factions and Religions | `docs/creative/FACTIONS_AND_RELIGIONS.md` | 866 |
| Character Bible | `docs/creative/CHARACTER_BIBLE.md` | 1,112 |
| Boss Bible | `docs/creative/BOSS_BIBLE.md` | 1,761 |
| Quest Architecture | `docs/creative/QUEST_ARCHITECTURE.md` | 1,320 |
| Narrative Continuity | `docs/creative/NARRATIVE_CONTINUITY.md` | 569 |
| Technical Architecture | `docs/technical/TECHNICAL_ARCHITECTURE.md` | 940 |
| Security Architecture | `docs/technical/SECURITY_ARCHITECTURE.md` | 516 |
| Account Architecture | `docs/technical/ACCOUNT_ARCHITECTURE.md` | 653 |
| Database Design | `docs/technical/DATABASE_DESIGN.md` | 1,329 |
| Monetization Strategy | `docs/business/MONETIZATION_STRATEGY.md` | 511 |
| Live Operations Plan | `docs/business/LIVE_OPERATIONS_PLAN.md` | 539 |
| Development Roadmap | `docs/DEVELOPMENT_ROADMAP.md` | 343 |
| ADRs 0001–0008 | `docs/adr/` | — |

Content totals: 5 historical ages (121 dated events), 7 living + 2 lost civilizations, 10 belief systems, 13 factions with a relationship matrix, 4 full protagonist dossiers, 6 regional bosses, 12 secondary bosses, 20 elites, 5 story antagonists, 1 overarching antagonist, 34 Age I main quests, 37 side quests.

### Architecture changes

None in code (none exists). Decisions recorded as ADRs 0001–0008, all "Proposed" until Phase 0 is approved.

### Files created or modified

Everything under `docs/`, plus `CLAUDE.md`, `README.md` and this file. The original one-line `README.md` was replaced.

### Tests executed and results

None — there is no code. Cross-document consistency was checked by hand for the items listed under "Reconciled" below; no automated lore validation exists yet (planned: `packages/content-validation`).

### Security implications

No runtime surface yet. Security posture is design-only (`SECURITY_ARCHITECTURE.md`). No credentials, keys or third-party integrations exist in the repository.

### Reconciled during the continuity pass

- Dregan's mother is **Ysra Vosk** in all documents.
- Aldric IV crowned **1,159 YC**.
- Attributes are **Might, Grace, Resolve, Insight**; the Warden's resource is **Oath**.
- Difficulty tiers are **Wake, Thorned, Overgrown, Quieted, Unrecorded**.
- `flag.a1.tobren_fate` = `freed | rooted | given_to_wood | mercy` (quest architecture owns the values).
- Content id prefixes `loc.`, `enc.`, `jrn.`, `rt.` accepted into the canon core.

### Known issues

1. **Not yet fully cross-checked.** The documents were drafted in parallel against the canon core. The specific conflicts above were fixed, but a line-by-line read of every document against every other has not been done. Expect small disagreements in minor names, ages and dates.
2. The boss bible introduces 18 `flag.*` ids and several boss ids (`boss.crayle`, `boss.marr`, `boss.seraphine`, `boss.abbot_of_no_name`, `boss.remembered.<class>`, `boss.kernel`) that are not yet in the quest decision register or the continuity noun registry. Boss-bible flags lack the `a1.` namespace used by the quest document.
3. Each lore document ends with a "Names introduced" list; these have not been merged into the single registry in `NARRATIVE_CONTINUITY.md`.
4. The year-one season sketch in the live-ops plan names seasonal bosses that have not gone through the continuity process.
5. Timeline and factions documents came in slightly under their target length; they are complete but tabular.
6. `AUDIO_DIRECTION.md` and detailed art asset standards are summarised inside the technical architecture and scheduled as Phase 1 deliverables, not written as standalone documents.
7. Legal items (minimum age, data retention, tax, trademark clearance of the title) are flagged in the documents and are undecided.

### Remaining work before Phase 1

- Owner review of `CANON_CORE.md` and the five open decisions in the master design document (§12).
- Full continuity read-through; merge name lists and flags into the continuity ledger; bump to Canon v0.2.
- Accept or amend ADRs 0001–0008.

### Infrastructure costs and dependencies

Current cost: none. Planned tiers are estimated in `TECHNICAL_ARCHITECTURE.md` (rough estimates only: local development about $0–15/month, rising with each stage). No external services are provisioned.

## Next phase

**Phase 1 — Gameplay Prototype** (after approval): Warden (Maelis), the Briar-dead enemy family, the Tithe Road Catacombs, boss Brother-Sexton Hollin Marsh; single-player, built on the shared deterministic combat engine. Milestones M1.1–M1.11 are in `docs/DEVELOPMENT_ROADMAP.md`.

## Phase log

| Date | Phase | Event |
|---|---|---|
| 2026-11-28 | 0 | Repository audited (empty apart from README). Canon v0.1 and all Phase 0 documents drafted. |
