# ADR-0002: Phaser 3 for the world, React for all interface

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0
- **Deciders:** Project owner, engineering lead
- **Related:** `technical/TECHNICAL_ARCHITECTURE.md` §5; ADR-0003

## Context

The brief fixes Phaser 3, TypeScript and Vite for the game and React for out-of-game interfaces. An RPG is menu-heavy (inventory, skill trees, journal, store, settings), and those screens need accessibility, text rendering, responsive layout and forms — all weak points of canvas UI. The portals are React anyway, so components and design tokens can be shared.

## Decision

- **Phaser renders the world only:** tiles, actors, projectiles, telegraphs, particles, camera, world-space numbers.
- **React renders every interface**, including the in-combat HUD, as DOM layered over the canvas.
- Exactly one `Phaser.Game` instance, mounted by a React `<GameCanvas>` component; the React router owns top-level navigation.
- Communication is through a **typed event bus and a small external store (Zustand)**. The game publishes HUD-relevant state at ≤ 10 Hz; React never holds references to Phaser objects; React-originated actions enter the game as input intents.
- The Phaser + engine code is a lazy-loaded chunk so the title screen is interactive before it downloads.
- Phaser is a *view and input host*: no game rules live in scenes (see ADR-0003).

## Alternatives considered

- **All UI in Phaser** — single rendering context, but poor text, no accessibility tree, slow iteration on complex menus, and no reuse with the portals.
- **React-based renderer for the world (e.g. react-pixi)** — unifies paradigms but adds reconciliation overhead to the hot path and discards Phaser's scene, camera, input and tilemap tooling.
- **Separate pages for menus and game** — breaks continuity (party state, sockets) between hub menus and gameplay.

## Consequences

- Best tool for each job; shared `ui-components` across client and portals.
- DOM over canvas costs compositing time on mobile: HUD updates must be throttled and animate with transforms/opacity only.
- Two rendering systems must agree on scaling: HUD uses CSS scaled to the integer game scale and safe areas.
- Pixel-art consistency in DOM UI requires a pixel font pipeline and `image-rendering: pixelated`.

## Verification

- Lint: `apps/game-client/src/game/**` may not import `react`; `src/ui/**` may not import `phaser`.
- Performance test: HUD updates do not exceed the frame budget in the heaviest scene.

## Revisit when

Profiling shows DOM HUD compositing is the dominant frame cost on Mobile-mid after optimisation.
