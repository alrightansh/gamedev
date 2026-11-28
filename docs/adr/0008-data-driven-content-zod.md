# ADR-0008: Data-driven content validated with Zod

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0 (implemented from Phase 1)
- **Deciders:** Project owner, engineering lead, narrative lead
- **Related:** `technical/TECHNICAL_ARCHITECTURE.md` §6, §7, §9; `creative/CANON_CORE.md` §13; `creative/NARRATIVE_CONTINUITY.md`; ADR-0003

## Context

THORNWAKE is intended to receive years of content: quests, dialogue, enemies, bosses, loot, events and seasons. The brief requires that this content not be hardcoded, that it be versioned and backward-compatible where feasible, activatable and reversible from the server, and checked by a validation tool for broken references, unreachable quest states, missing dialogue and contradictory lore. Writers and designers must be able to add content without engine changes.

## Decision

- All game content is **data** under `content/` (JSON for mechanical data, YAML for quests/dialogue, per-locale string files for prose), one definition per file, with globally unique immutable ids following the canon id conventions.
- **Zod schemas in `packages/game-definitions`** are the single source of truth for validation and TypeScript types (`z.infer`). Network message schemas use the same approach in `shared-types`.
- Code implements a **closed vocabulary of mechanics** (ability effect types, status kinds, quest objective types, condition operators, boss phase actions). Content composes them. Content can reference registered engine routines by id but can never contain executable code.
- **`packages/content-validation`** provides a CLI, mandatory in CI, performing schema, cross-reference, graph (prerequisites, reachability), reward, lore-fact consistency, open-mystery, class-gating, balance-sanity, dungeon seed-sweep and backward-compatibility checks.
- A packer builds immutable, hashed **content bundles** (separate client and server parts so hidden data never ships to browsers) and a **versioned manifest**. The active version per environment is a server-side setting; rooms pin the version they started with; **rollback** is re-activating the previous version.
- Ids are never renamed or reused; removal is by `deprecatedIn` with retained tombstones so player-owned instances always resolve.
- Feature flags and scheduled events are data evaluated on the server.

## Alternatives considered

- **Content in code (TypeScript modules)** — type-safe and quick, but every content change is a code deploy, writers need engineers, and server-controlled activation is lost.
- **Database-backed CMS as the authoring source** — good for non-technical editors, but loses Git review, branching, diffing and CI validation; may be added later as an editor that *exports to* the repository.
- **JSON Schema (Ajv) instead of Zod** — language-neutral and fast, but duplicates type definitions; Zod keeps one definition for types and validation. JSON Schema can be generated from Zod for editor tooling.
- **Embedded scripting language for quests/bosses** — maximal flexibility, but hard to validate, test and secure.

## Consequences

- New quests, enemies, loot and events ship without engine changes when they fit the vocabulary; new mechanics still require code plus tests.
- The schema becomes a compatibility contract and needs versioning discipline.
- The validator is a substantial product in its own right and must be maintained alongside the schemas.
- Runtime validation cost is paid at pack/load time, not per frame; loaded definitions are frozen lookup tables.

## Verification

- CI fails on any validator error; warning count may not increase without approval.
- Test that the client bundle contains no server-only fields (loot weights, gated lore text, boss scripts).
- Staging drill: activate and roll back a content version with runs in flight.

## Revisit when

Authoring volume or non-technical contributors make file-based editing the bottleneck (add an editing tool that exports to this format), or a needed mechanic repeatedly cannot be expressed in the vocabulary.
