# ADR-0001: Monorepo with pnpm workspaces and Turborepo

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0
- **Deciders:** Project owner, engineering lead
- **Related:** `technical/TECHNICAL_ARCHITECTURE.md` §4; ADR-0003, ADR-0008

## Context

The product consists of several deployables (game client, two portals, game server, platform API) that must share types, content schemas and — critically — the combat simulation. The team is very small. Shared code must change atomically with its consumers, and CI must stay fast as the repository grows.

## Decision

Use a single Git repository organised as **pnpm workspaces** (`apps/*`, `packages/*`, `tools/*`) with **Turborepo** for task orchestration and caching. TypeScript `strict` everywhere, with shared presets in `packages/config`. Internal packages are consumed via `workspace:*` and built with project references (or consumed as source by Vite/tsx where that is simpler). Node 22 LTS and the pnpm version are pinned (`engines`, `packageManager`). Dependency direction rules (architecture §4.1) are enforced by lint in CI.

## Alternatives considered

- **Multiple repositories** — clean isolation, but every change to shared types or the combat engine becomes a multi-repo release dance. Unacceptable overhead for a small team.
- **npm or Yarn workspaces** — workable; pnpm's strict `node_modules` prevents phantom dependencies and is faster and smaller on disk.
- **Nx** — more capable (generators, graph tooling) but heavier than needed; Turborepo covers caching and affected-task execution with less configuration.
- **No task runner** — simple at first, slow CI later.

## Consequences

- Atomic cross-package changes; one lockfile; one CI.
- Requires discipline on package boundaries — hence lint enforcement.
- Docker builds need pruned contexts (`turbo prune`) to stay small.
- Large binary sources (art, audio) need Git LFS to keep clones manageable.

## Verification

- CI fails on a non-frozen lockfile, on dependency-rule violations and on packages that import apps.
- `pnpm install && pnpm dev` works from a clean clone.

## Revisit when

A second team needs independent release cadences, or CI time on main exceeds ~15 minutes despite caching.
