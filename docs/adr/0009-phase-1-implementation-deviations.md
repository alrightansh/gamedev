# ADR-0009: Phase 1 implementation deviations from the Phase 0 design

**Status:** Accepted (Phase 1) · **Date:** 2026-11-28

## Context

Building the Phase 1 prototype surfaced places where the Phase 0 documents were more elaborate than the prototype needed, or assumed tools that were not available. Each deviation below is deliberate and reversible.

## Decisions

1. **Entities are plain structs in id-ordered arrays**, not typed component stores. Systems still run in a fixed order and iterate in ascending id. Revisit only if profiling in Phase 3 shows a need.
2. **Rooms are authored as ASCII grids in JSON** (`content/rooms/*.json`, legend in `docs/technical/ROOM_AUTHORING.md`), not Tiled exports. They validate with the same schema pipeline as all other content and diff cleanly. A Tiled importer can be added later without changing the room schema.
3. **Base view is 640×360, integer-scaled**, not 480×270. At 64×32 tiles the smaller view showed about 7.5 tiles across, too few to read a 4-tile telegraph and dodge it.
4. **State snapshot is JSON** and the state hash is FNV-1a over that JSON. Simple, exact, and fast enough at prototype scale.
5. **Cone half-angles are converted with `Math.cos` once at load**, then stored as integers. No trigonometry runs per tick. Node/Chromium parity is covered by an automated test.
6. **Simulation runs at 30 Hz** (architecture), so the boss bible's "20 Hz server ticks" note is superseded; all boss timings are authored in milliseconds and unaffected.
7. **Packages not yet created:** `shared-types`, `config`, `narrative-engine`, `ui-components`. They are introduced by the phase that first needs them, so no empty packages exist.
8. **Art and sound are procedural placeholders** generated at runtime (`apps/game-client/src/game/textures.ts`, `audio.ts`). No external or licensed assets are in the repository yet.
9. **Warden resource is `oath`** in data; the character bible's prose calls it Resolve. The data id avoids a collision with the `resolve` attribute.
10. **Combat numbers were tuned from the boss bible's table:** the Warden has 130 health and lighter basic hits than first drafted so that a non-dodging player dies before the first gate and the fight lasts minutes, not seconds. Final balance needs human playtesting.

## Consequences

`TECHNICAL_ARCHITECTURE.md` remains the target design; where this ADR differs, the ADR describes what is built.
