# Room Authoring

How to write room definitions for `packages/dungeon-gen`. Rooms are content: JSON files under `content/rooms/`, validated by `RoomSchema` in `packages/game-definitions`. Tiled is not used yet; rooms are ASCII grids so they diff and review well.

## File shape

```json
{
  "id": "room.tithe_road.combat_pillars",
  "type": "combat",
  "grid": ["###############", "#.............#", "..."],
  "doors": { "N": 6, "S": 6, "E": 5, "W": 5 },
  "weight": 10,
  "lore": "lore.tithe_road.clauses"
}
```

| Field | Meaning |
|---|---|
| `id` | `room.<dungeon>.<name>`; never renamed or reused after ship. |
| `type` | `entry`, `combat`, `elite`, `treasure`, `secret`, `lore`, `hazard`, `rest`, `boss`. |
| `grid` | Rows of equal length, north at the top, west at the left. Walls are part of the grid. |
| `doors` | Per side, the offset of the **first of two** door tiles along that side (x for `N`/`S`, y for `E`/`W`, counted from the room's top-left corner). Omit a side that can never have a door. |
| `weight` | Relative chance among rooms of the same type (default 10). A room already used in the layout is avoided while unused ones remain. |
| `lore` | String id given to every `l` object in the room as its `ref`. |

## Grid legend

| Symbol | Result |
|---|---|
| `#` | Wall |
| `.` | Floor |
| space | Void (outside the room; becomes wall if it touches floor) |
| `p` | Player spawn (entry room only; first one wins) |
| `e` | Enemy spawn candidate |
| `E` | Elite spawn candidate (used by elite rooms; plain floor otherwise) |
| `B` | Boss spawn |
| `t` | Treasure interactable |
| `l` | Lore interactable (`ref` = the room's `lore` string id) |
| `w` | Waystone interactable |
| `x` | Exit interactable |
| `h` | Headboard interactable (a player grave) |
| `g` | Zone `zone.open_grave` |
| `b` | Zone `zone.briar_patch` |
| `o` | Marker `plot` |
| `r` | Marker `row` (west end of a grave-row) |
| `k` | Marker `bell` |

Every symbol except `#` and space is a floor tile. An unknown symbol is an error. All positions in the generated layout are tile centres (`x + 0.5`, `y + 0.5`) in world tiles. Interactable ids are `r<roomId>.<kind>.<n>`, unique within a layout.

## Rules

1. **Size.** At most 22 × 22 including walls (a layout cell is 28 tiles and keeps a 3-tile margin for corridors). Ordinary rooms should stay between 9 × 9 and 20 × 16.
2. **Door sockets.** A socket is two adjacent tiles in the outer wall line, clear of the corners. The two tiles behind each door tile, going into the room, must be walkable. Only sockets that the layout actually connects are opened; the rest stay wall, so draw them as `#`.
3. **Four sockets.** Every room except a boss arena must offer `N`, `S`, `E` and `W`, because the generator may approach it from any side. A boss arena has a single `W` door: the main path always enters it heading east.
4. **Connectivity.** All floor in a room must be one connected area (4-neighbour).
5. **Spawn candidates.** Give combat, hazard and elite rooms about 8–12 `e` tiles spread out, none within two tiles of a door. Elite rooms need at least one `E`. The generator stops adding enemies when candidates run out.
6. **No spawns** in entry, rest, treasure, lore or secret rooms.
7. **Secret rooms** are reached by breaking a cracked wall. The generator handles that; author the room like any other.

These rules are checked by `packages/dungeon-gen/src/generate.test.ts` for every room in the dungeon's pool.

## How rooms become a dungeon

1. **Graph.** Main path: entry → a mix of combat / hazard / elite rooms (the first is always combat; at most one elite; at least one hazard when there is room) → rest → boss. Its length, counting entry, rest and boss, is drawn from the dungeon's `mainPath` range. Branch rooms (`branches`: treasure, secret, lore, elite) each hang off one main-path room other than the boss. `depth` is graph distance from the entry.
2. **Cells.** The graph is laid on a grid of 28-tile cells by a self-avoiding walk (retried on dead ends), inside a 5 × 4 cell box, so a map is at most 140 × 112 tiles. Each room is centred in its cell.
3. **Corridors.** Connected rooms in adjacent cells are joined by a corridor two tiles wide. It leaves each door straight, and jogs along the two tile lines either side of the shared cell boundary when the doors do not line up. Corridors never pass through a room.
4. **Walls.** Every void tile touching floor (including diagonally) becomes wall.
5. **Encounters.** For combat, hazard and elite rooms the budget is `base + perDepth × depth` from the dungeon's encounter table; enemies are drawn by weight among those affordable and allowed at that depth, onto shuffled `e` tiles. Elite rooms also get one enemy from `elites` on an `E` tile, flagged `elite`. The boss room gets exactly the dungeon's boss on `B`.

Generation is deterministic: the same content and seed always give the same layout.

## Tile codes

`0` void · `1` floor · `2` wall · `3` cracked wall (breakable; the mouth of a secret corridor, placed in the wall line of the room next to the secret room). Cracked tiles are not listed in any room's `doors`.

## Checking your work

```
pnpm --filter @tw/dungeon-gen test
```

The suite checks every room definition, then generates 5,000 layouts and runs `validateLayout` on each (reachability, placement on floor, no overlaps, secret room sealed, boss deepest).
