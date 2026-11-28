# ADR-0005: Platform API as a modular monolith

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0 (implemented from Phase 2)
- **Deciders:** Project owner, engineering lead
- **Related:** `technical/TECHNICAL_ARCHITECTURE.md` §3–4; `technical/SECURITY_ARCHITECTURE.md`; `technical/ACCOUNT_ARCHITECTURE.md`; ADR-0007

## Context

The brief requires explicit separation between identity, account management, player profile, game sessions, character persistence, inventory, payments/entitlements and administration, while warning against unnecessary microservices and premature infrastructure cost. The team is very small.

## Decision

Build **one deployable, `apps/platform-api` (Fastify, TypeScript)**, internally divided into modules: `bff`, `account`, `player`, `character`, `inventory`, `narrative`, `commerce`, `liveops`, `analytics`, `admin`.

Each module:

- owns its **own PostgreSQL schema and database role** (ADR-0007) and is the only writer of its tables;
- exposes a typed **public interface** (`modules/<name>/index.ts`); other modules may import only that, never internals or another module's tables;
- registers its own routes, with authorization declared per route;
- communicates cross-module side effects through in-process calls for synchronous needs and a **transactional outbox** for asynchronous ones.

The identity provider (Keycloak) and the game server are separate processes because they have different runtime and trust profiles. A `worker` entrypoint of the same image runs outbox dispatch and scheduled jobs. The admin API surface is mounted on a separate listener/origin with stricter network and auth policy, even though it shares the process.

Any module can later be extracted into its own service by replacing its in-process interface with a network client; the outbox already provides the event contract.

## Alternatives considered

- **Microservices from the start** — matches the brief's list literally, but multiplies deployment, observability and consistency problems (distributed transactions for loot + currency + quest state) with no current benefit.
- **Unstructured monolith** — fastest initially; boundaries would be impossible to recover later and least-privilege data access would be lost.
- **Serverless functions** — attractive idle cost, but cold starts, connection management with PostgreSQL and local development parity are worse for this workload.

## Consequences

- Cross-module operations (e.g. committing a run result) can be single ACID transactions when the design calls for it, using explicitly granted cross-schema permissions.
- One deployment unit means one blast radius; mitigated by per-module DB roles and the separate admin listener.
- Boundary erosion is the main risk and needs automated enforcement.

## Verification

- Lint/dependency rules forbid deep imports between modules.
- Integration tests connect with each module's DB role and assert it cannot touch other schemas beyond explicit grants.

## Revisit when

A module needs independent scaling or deployment cadence, a compliance boundary (e.g. commerce) demands process isolation, or the team grows past a size where one codebase causes contention.
