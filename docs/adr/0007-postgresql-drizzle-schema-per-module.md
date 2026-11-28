# ADR-0007: PostgreSQL 16, Drizzle migrations, schema and role per module

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0 (implemented from Phase 2)
- **Deciders:** Project owner, engineering lead
- **Related:** `technical/DATABASE_DESIGN.md` (authoritative detail); ADR-0005

## Context

Player progression, inventory, currency and entitlements require strong consistency and auditable history. The brief mandates a normalized, versioned PostgreSQL schema with migrations, transactional reward operations, separation of static definitions from player-owned instances, and no "whole game state in one JSON column". The modular monolith (ADR-0005) needs its boundaries reflected in the database.

## Decision

- **PostgreSQL 16** is the single system of record for platform data. Keycloak uses a separate database.
- **One schema per module** (`account`, `player`, `game` for characters/inventory/narrative as defined in the database design, `commerce`, `content`, `liveops`, `audit`, …) and **one database role per module** with least-privilege grants; cross-schema access is granted explicitly and narrowly. A separate migration role owns DDL; application roles cannot alter schema.
- **Drizzle ORM** for typed queries and **drizzle-kit generated SQL migrations**, committed to `infrastructure/database`, reviewed as code, applied by a dedicated migration step in CI/CD. Hand-written SQL is used where Drizzle cannot express a feature (roles, grants, triggers, partial indexes).
- **UUIDv7** primary keys (time-ordered, index-friendly, non-guessable sequence).
- **Append-only ledgers** for currency, item grants and audit events; balances and current state are derivable or maintained transactionally alongside ledger rows. Idempotency keys on every externally triggered write (run results, webhooks, admin grants).
- **Static definitions vs instances:** content definitions live in versioned content bundles (ADR-0008), referenced by immutable ids; the database stores player-owned instances (id + rolled values). JSONB is allowed only for versioned, schema-validated flexible payloads.
- Zero-downtime changes follow **expand → migrate → contract** across releases.

## Alternatives considered

- **Prisma** — excellent DX, but heavier runtime, less control over generated SQL and multi-schema/role nuances.
- **Kysely or raw SQL with a migration tool** — maximal control, more boilerplate; Drizzle gives typed queries while keeping migrations as plain SQL.
- **Document database** — flexible, but weak fit for ledgers, relational integrity and transactions across inventory and currency.
- **Single schema, single role** — simpler, but no enforced module boundaries or least privilege.

## Consequences

- Database-enforced module boundaries and a clear audit story.
- More roles and grants to manage; they must be migrations too.
- Cross-module reads need explicit grants or module APIs — intended friction.
- Drizzle's evolving tooling requires version pinning and review of generated SQL.

## Verification

- CI applies all migrations to an empty database and to a seeded previous-release snapshot.
- Integration tests assert each role's denied operations.
- Review rule: no migration both drops a column and ships the code that stops using it.

## Revisit when

Write volume or data size exceeds what a single vertically scaled primary handles comfortably (consider partitioning ledgers, read replicas, then module extraction).
