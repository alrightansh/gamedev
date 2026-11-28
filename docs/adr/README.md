# Architecture Decision Records

One file per significant architectural decision. ADRs are short, dated by phase, and immutable once accepted: to change a decision, write a new ADR that **supersedes** the old one and update the old one's status line only.

## When to write one

- Choosing or replacing a framework, protocol, datastore or hosting model.
- Changing a module boundary, trust boundary or data ownership.
- Any deviation from the technical baseline in `CLAUDE.md`.
- Resolving an "open technical question" from `technical/TECHNICAL_ARCHITECTURE.md` §17.

## Process

1. Copy the template to `NNNN-short-title.md` (next number, zero-padded).
2. Status starts as *Proposed*; it becomes *Accepted* when the project owner approves (Phase 0 ADRs are accepted with Phase 0 approval).
3. Add it to the index below and reference it from `PROJECT_STATUS.md` and the affected architecture document.

## Template

```markdown
# ADR-NNNN: <decision title>

- **Status:** Proposed | Accepted | Superseded by ADR-XXXX | Rejected
- **Phase:** <phase in which it was decided>
- **Deciders:** <roles>
- **Related:** <ADRs, documents>

## Context
What problem or force requires a decision? Constraints that matter.

## Decision
What we will do, stated in one or two paragraphs, precisely enough to verify.

## Alternatives considered
Each alternative with the reason it was not chosen.

## Consequences
Positive, negative, and what this makes harder later.

## Verification
How we will know the decision is being followed (lint rule, test, review item).

## Revisit when
The concrete trigger that should reopen this decision.
```

## Index

| ADR | Title | Status |
|---|---|---|
| [0001](0001-monorepo-pnpm-turborepo.md) | Monorepo with pnpm workspaces and Turborepo | Proposed (Phase 0) |
| [0002](0002-phaser-react-split.md) | Phaser 3 for the world, React for all interface | Proposed (Phase 0) |
| [0003](0003-shared-deterministic-combat-engine.md) | One deterministic combat engine shared by client and server | Proposed (Phase 0) |
| [0004](0004-colyseus-server-authority.md) | Colyseus with server-authoritative rooms | Proposed (Phase 0) |
| [0005](0005-modular-monolith-platform-api.md) | Platform API as a modular monolith | Proposed (Phase 0) |
| [0006](0006-keycloak-bff-identity.md) | Keycloak identity with a backend-for-frontend | Proposed (Phase 0) |
| [0007](0007-postgresql-drizzle-schema-per-module.md) | PostgreSQL 16, Drizzle migrations, schema and role per module | Proposed (Phase 0) |
| [0008](0008-data-driven-content-zod.md) | Data-driven content validated with Zod | Proposed (Phase 0) |
| [0009](0009-phase-1-implementation-deviations.md) | Phase 1 implementation deviations | Accepted |
