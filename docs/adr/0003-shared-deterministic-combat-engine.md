# ADR-0003: One deterministic combat engine shared by client and server

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0
- **Deciders:** Project owner, engineering lead
- **Related:** `technical/TECHNICAL_ARCHITECTURE.md` §6, §8.5, §12; ADR-0004

## Context

Phase 1 is a single-player, client-side prototype; Phase 3 makes the server authoritative. If combat rules are written inside Phaser scenes they must be rewritten for the server, and the two implementations will diverge. Client-side prediction also needs the client to run the same movement and dodge rules as the server. Finally, the brief demands deterministic tests for combat, bosses and loot.

## Decision

All gameplay rules live in **`packages/combat-engine`**, a framework-free TypeScript library with:

- a **fixed 30 Hz timestep**, advanced only by `sim.step(inputs)`;
- **no ambient time or randomness** — tick counter instead of clocks; a seeded PRNG with named substreams (`combat`, `loot`, `ai`, `spawn`);
- **integer / fixed-point state** and table-based direction math so results are identical across JavaScript engines;
- deterministic iteration order (ascending entity id);
- `snapshot`, `restore` and `hash` for replay tests and reconciliation;
- behaviour selected by validated content data (ADR-0008).

Hosts are thin adapters: `LocalSimHost` (browser, Phase 1), `NetSimHost` (browser, predicts the local player) and the Colyseus `DungeonRoom` (server). The engine package may not import Phaser, React, Colyseus, DOM or Node APIs.

Determinism is used for **testing and prediction**, not for lockstep networking: the server remains the only authority and sends state.

## Alternatives considered

- **Rules in Phaser (Arcade physics) now, port later** — fastest start, guaranteed rewrite, no deterministic tests.
- **Server-only simulation, dumb client** — no duplication, but no responsive movement under latency and nothing playable in Phase 1 without a server.
- **Deterministic lockstep** — minimal bandwidth, but trusts clients with full state, stalls on the slowest peer and exposes hidden information; unsuitable for an anti-cheat-sensitive loot game.
- **Floating-point simulation with tolerance** — simpler math, but cross-engine drift makes golden replays flaky.

## Consequences

- Phase 1 work is not thrown away; the server adopts the same package.
- Golden-replay and parity tests become cheap and precise.
- Fixed-point math and banned APIs raise the authoring bar for engine code; helpers and lint rules are required.
- Visual smoothness depends on render interpolation between 30 Hz states.

## Verification

- Lint bans `Math.random`, `Date`, `performance`, timers and framework imports in the package.
- CI: golden replays with stored hashes; the same replay under Node and headless Chromium must match.

## Revisit when

Profiling shows fixed-point math is a material CPU cost on the server, or 30 Hz proves insufficient for combat feel in playtests.
