# ADR-0004: Colyseus with server-authoritative rooms

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0 (implemented in Phase 3)
- **Deciders:** Project owner, engineering lead
- **Related:** `technical/TECHNICAL_ARCHITECTURE.md` §8; ADR-0003, ADR-0005, ADR-0006

## Context

Co-op for 1–4 players with persistent loot requires that no client can decide damage, rewards or positions beyond its own inputs. The brief fixes Node.js, TypeScript and Colyseus. Instances are small and short-lived, which matches a room-per-instance model.

## Decision

- **Colyseus** hosts three room types: `LobbyRoom`, `PartyRoom`, and one **`DungeonRoom` per dungeon run**.
- The `DungeonRoom` runs the shared combat engine at 30 Hz and is the **sole authority**. Clients send **input frames only**; the server broadcasts schema state patches at 20 Hz plus event messages.
- Clients predict only their own movement and dodge and reconcile against server state; a bounded lag-compensation window applies to dodge i-frames only.
- Joining requires a **short-lived, single-use session ticket** issued by platform-api and redeemed server-to-server; the game server never handles OIDC tokens.
- Dungeon layouts and loot are generated and rolled on the server. Rewards are committed by platform-api from an **idempotent run result** (`runId`, `checkpointSeq`), re-validated against content.
- All inbound messages are schema-validated, size-capped and rate-limited.
- Transport is WebSocket (TLS). Single process per node initially; Redis presence/driver only when more than one node is required.

## Alternatives considered

- **Peer-to-peer / host-authoritative** — cheapest to run, but the host can cheat and persistent loot becomes untrustworthy.
- **Custom WebSocket server** — full control, but re-implements rooms, matchmaking, state sync and reconnection.
- **Managed realtime platforms / dedicated-server orchestration (e.g. Agones)** — premature cost and operational weight for 4-player rooms.
- **Game server writes to the database directly** — fewer hops, but spreads transactional logic and DB credentials into the most exposed process.

## Consequences

- Hosting cost scales with concurrent rooms; mitigated by small sims and interest management.
- Responsiveness depends on prediction quality and server proximity.
- Deployments must drain rooms rather than kill them.
- The platform API becomes a hard dependency at run boundaries; a durable retry queue covers outages.

## Verification

- Forged-client tests (altered damage, loot, speed), replayed/expired tickets, duplicate run results.
- Two-browser Playwright suite and headless bot load tests.

## Revisit when

Measured input latency over WebSocket is unacceptable (evaluate WebTransport), or room density per vCPU is far below the planning figure.
