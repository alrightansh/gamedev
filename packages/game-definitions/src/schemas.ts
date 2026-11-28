import { z } from 'zod';

/** All content is authored in tiles, milliseconds and whole numbers; the engine converts at load. */

const id = z.string().regex(/^[a-z0-9_]+(\.[a-z0-9_]+)+$/, 'ids are lowercase dotted snake_case');
const ms = z.number().int().nonnegative();
const bp = z.number().int(); // basis points: 10000 = 100%

export const ShapeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('circle'), radius: z.number().positive() }),
  z.object({ kind: z.literal('cone'), range: z.number().positive(), angleDeg: z.number().positive().max(360) }),
  z.object({ kind: z.literal('rect'), length: z.number().positive(), width: z.number().positive() }),
]);
export type Shape = z.infer<typeof ShapeSchema>;

export const DamageTypeSchema = z.enum(['physical', 'thorn', 'hush', 'tide', 'ember', 'grain']);

const ApplyStatus = z.object({ status: id, durationMs: ms });

const HitPayload = {
  damage: z.number().int().nonnegative(),
  damageType: DamageTypeSchema.default('physical'),
  poise: z.number().int().nonnegative().default(0),
  knockback: z.number().nonnegative().default(0),
  apply: z.array(ApplyStatus).default([]),
  resourceOnHit: z.number().int().default(0),
};

export const EffectSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('hitbox'), atMs: ms, shape: ShapeSchema,
    /** self: at the caster, along the cast direction. target: at the point targeted when the cast began.
     *  tracked: follows the target until lockMs, then stays. */
    origin: z.enum(['self', 'target', 'tracked']).default('self'),
    showFromMs: ms.optional(), lockMs: ms.optional(),
    /** Leave a zone at this distance along the cast direction when the hitbox fires. */
    zoneAtEnd: z.object({ zone: id, distance: z.number() }).optional(),
    ...HitPayload,
  }),
  z.object({
    type: z.literal('projectile'), atMs: ms, speed: z.number().positive(), radius: z.number().positive(),
    lifetimeMs: ms, ...HitPayload,
  }),
  z.object({ type: z.literal('dash'), atMs: ms, distance: z.number().positive(), durationMs: ms, iframesMs: ms.default(0) }),
  z.object({ type: z.literal('applyStatus'), atMs: ms, status: id, durationMs: ms }),
  z.object({ type: z.literal('spawnZone'), atMs: ms, zone: id, origin: z.enum(['self', 'target']).default('self') }),
  z.object({ type: z.literal('summon'), atMs: ms, enemy: id, count: z.number().int().positive(), perExtraPlayer: z.number().int().default(0), marker: z.string(), cap: z.number().int().positive() }),
  z.object({ type: z.literal('teleport'), atMs: ms }),
  z.object({ type: z.literal('script'), atMs: ms, script: z.string(), params: z.record(z.string(), z.number()).default({}) }),
  z.object({ type: z.literal('modifyResource'), atMs: ms, amount: z.number().int() }),
]);
export type Effect = z.infer<typeof EffectSchema>;

export const AbilitySchema = z.object({
  id, name: z.string(),
  /** HUD icon key (client maps keys to artwork). */
  icon: z.string().optional(),
  cooldownMs: ms.default(0),
  cost: z.number().int().nonnegative().default(0),
  cast: z.object({ windupMs: ms, activeMs: ms, recoveryMs: ms, moveBp: bp.default(0) }),
  /** Show ground telegraphs for this ability's hitboxes during the windup. Mandatory for enemy attacks. */
  telegraph: z.boolean().default(false),
  /** Held stance (e.g. guard): active while the button is held, no cast timeline. */
  hold: z.object({ status: id, parryMs: ms.default(0) }).optional(),
  untargetable: z.object({ fromMs: ms, toMs: ms }).optional(),
  combo: z.object({ next: id, windowMs: ms }).optional(),
  followUp: z.object({ ability: id, chanceBp: bp, minPhase: z.number().int().default(0), rotate16: z.number().int() }).optional(),
  effects: z.array(EffectSchema).default([]),
  tags: z.array(z.string()).default([]),
});
export type AbilityDef = z.infer<typeof AbilitySchema>;

export const StatusSchema = z.object({
  id, name: z.string(),
  kind: z.enum(['buff', 'debuff', 'control', 'dot']),
  stacking: z.enum(['refresh', 'stack']).default('refresh'),
  maxStacks: z.number().int().positive().default(1),
  tickEveryMs: ms.optional(),
  dotDamage: z.number().int().nonnegative().default(0),
  damageType: DamageTypeSchema.default('physical'),
  speedBp: bp.default(10000),
  damageTakenBp: bp.default(10000),
  rooted: z.boolean().default(false),
  stunned: z.boolean().default(false),
  /** Damage multiplier applied to hits arriving from the front. */
  frontalBlockBp: bp.optional(),
  resourcePerSecond: z.number().int().default(0),
});
export type StatusDef = z.infer<typeof StatusSchema>;

export const ZoneSchema = z.object({
  id, name: z.string(),
  radius: z.number().positive(),
  durationMs: ms, // 0 = permanent
  affects: z.enum(['players', 'enemies', 'allies', 'all']),
  onEnter: z.array(ApplyStatus).default([]),
  whileInside: z.array(ApplyStatus).default([]),
  tick: z.object({ everyMs: ms, damage: z.number().int(), damageType: DamageTypeSchema.default('physical') }).optional(),
  maxPerOwner: z.number().int().positive().optional(),
  onExpire: z.object({ summon: id, requiresOwnerPhase: z.number().int().default(0), cap: z.number().int().positive() }).optional(),
});
export type ZoneDef = z.infer<typeof ZoneSchema>;

const EnemyAbilityUse = z.object({
  ability: id, minRange: z.number().default(0), maxRange: z.number(),
  weight: z.number().int().positive(), priority: z.boolean().default(false),
  firstUseMs: ms.default(0), phases: z.array(z.number().int()).optional(),
});

export const BossPhaseSchema = z.object({
  id: z.string(),
  /** The phase ends when health falls to this percentage (0 for the last phase). */
  untilHpPct: z.number().int().min(0).max(100),
  windupBp: bp.default(10000),
  speed: z.number().positive().optional(),
  cooldownMs: z.record(z.string(), ms).default({}),
  dialogue: z.string().optional(),
  flags: z.array(z.string()).default([]),
});

export const EnemySchema = z.object({
  id, name: z.string(),
  hp: z.number().int().positive(),
  speed: z.number().positive(),
  radius: z.number().positive(),
  armour: z.number().int().nonnegative().default(0),
  archetype: z.enum(['melee', 'flanker', 'caster', 'boss']),
  preferredRange: z.number().default(0),
  abilities: z.array(EnemyAbilityUse).min(1),
  spawnMs: ms.default(600),
  onDeathZone: id.optional(),
  boss: z.object({
    poiseMax: z.number().int().positive(), poiseDecayPerSecond: z.number().int(), poiseDecayDelayMs: ms,
    staggerMs: ms, staggerDamageTakenBp: bp, transitionMs: ms, reselectMs: ms,
    introDialogue: z.string().optional(), retryDialogue: z.string().optional(), deathDialogue: z.string().optional(),
    barks: z.array(z.string()).default([]), barkEveryMs: ms.default(12000),
    phases: z.array(BossPhaseSchema).min(1),
  }).optional(),
  sprite: z.string(),
});
export type EnemyDef = z.infer<typeof EnemySchema>;

export const ClassSchema = z.object({
  id, name: z.string(), characterName: z.string(),
  hp: z.number().int().positive(), speed: z.number().positive(), radius: z.number().positive(),
  armour: z.number().int().nonnegative(),
  critChanceBp: bp, critMultBp: bp,
  resource: z.object({ id: z.string(), name: z.string(), max: z.number().int().positive(), start: z.number().int().nonnegative(), onHit: z.number().int().default(0), onBlock: z.number().int().default(0), onParry: z.number().int().default(0) }),
  basic: id, dodge: id,
  slots: z.array(id).length(4),
  sprite: z.string(),
});
export type ClassDef = z.infer<typeof ClassSchema>;

export const RoomTypeSchema = z.enum(['entry', 'combat', 'elite', 'treasure', 'secret', 'lore', 'hazard', 'rest', 'boss']);
export type RoomType = z.infer<typeof RoomTypeSchema>;

export const RoomSchema = z.object({
  id, type: RoomTypeSchema,
  /** ASCII grid; legend in docs/technical/ROOM_AUTHORING.md. All rows equal length. */
  grid: z.array(z.string()).min(5),
  /** Door positions: offset (in tiles) of the first of two door tiles along each side, or omitted if no door on that side. */
  doors: z.object({ N: z.number().int().optional(), S: z.number().int().optional(), E: z.number().int().optional(), W: z.number().int().optional() }),
  weight: z.number().int().positive().default(10),
  lore: z.string().optional(),
});
export type RoomDef = z.infer<typeof RoomSchema>;

export const EncounterTableSchema = z.object({
  id,
  enemies: z.array(z.object({ enemy: id, cost: z.number().int().positive(), weight: z.number().int().positive(), minDepth: z.number().int().default(0) })).min(1),
  budgets: z.partialRecord(RoomTypeSchema, z.object({ base: z.number().int(), perDepth: z.number().int() })),
  elites: z.array(id).default([]),
});
export type EncounterTableDef = z.infer<typeof EncounterTableSchema>;

export const DungeonSchema = z.object({
  id, name: z.string(),
  rooms: z.array(id).min(1),
  entryRoom: id, bossRoom: id, boss: id,
  mainPath: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }),
  branches: z.object({ treasure: z.number().int(), secret: z.number().int(), lore: z.number().int(), elite: z.number().int() }),
  encounterTable: id,
  eliteAffixStatus: id.optional(),
});
export type DungeonDef = z.infer<typeof DungeonSchema>;

export const StringsSchema = z.record(z.string(), z.string());
