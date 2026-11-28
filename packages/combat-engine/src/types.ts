import type { DungeonLayout } from '@tw/game-definitions';
import type { RngState } from './rng';

/** Button bitmask carried by an intent frame. */
export const BTN = { ATTACK: 1, DODGE: 2, A1: 4, A2: 8, A3: 16, A4: 32, INTERACT: 64 } as const;

/** One tick of player intent. The only thing a client ever sends to the simulation. */
export interface Intent {
  /** Movement direction, any integer magnitude; normalised by the sim. */
  mx: number; my: number;
  /** Aim direction, any integer magnitude; (0,0) keeps the current facing. */
  ax: number; ay: number;
  buttons: number;
}
export const NO_INTENT: Intent = { mx: 0, my: 0, ax: 0, ay: 0, buttons: 0 };

export interface SimInit {
  seed: number;
  layout: DungeonLayout;
  players: { classId: string }[];
}

export interface StatusInst { id: string; until: number; stacks: number; nextTick: number; dot: number; src: number }

export interface Cast {
  ability: string; castId: number; start: number;
  dx: number; dy: number; tx: number; ty: number; target: number;
  fired: number; windupBp: number; followed: boolean;
}

export interface BossState {
  phase: number; poise: number; lastHit: number; staggerUntil: number; transitionUntil: number;
  approachSince: number; fightStart: number; nextBark: number; rowToggle: number; dyingUntil: number;
}

export interface Actor {
  id: number; kind: 'player' | 'enemy'; def: string; team: 0 | 1;
  x: number; y: number; fx: number; fy: number; r: number;
  hp: number; maxHp: number; armour: number; speed: number; dmgBp: number;
  invulnUntil: number; untargetableUntil: number; spawnUntil: number;
  kbx: number; kby: number; kbTicks: number;
  dash: { dx: number; dy: number; ticks: number } | null;
  mvx: number; mvy: number;
  cast: Cast | null; cd: Record<string, number>; statuses: StatusInst[];
  resource: number;
  // player
  slot: number; buffer: { btn: number; until: number } | null; prevButtons: number;
  combo: { ability: string; until: number } | null; guardSince: number;
  respawnAt: number; cx: number; cy: number;
  // enemy
  room: number; elite: boolean; target: number; aiWait: number; lastAttacks: string[];
  boss: BossState | null;
  dead: boolean;
}

export interface Pending {
  id: number; owner: number; castId: number; team: 0 | 1;
  kind: 'circle' | 'cone' | 'rect'; a: number; b: number;
  x: number; y: number; dx: number; dy: number;
  show: number; lock: number; fire: number; track: number; origin: 'self' | 'target' | 'tracked';
  ability: string; effect: number;
  /** Inline payload for scripted hitboxes (ability === ''). */
  damage: number; teleport: boolean;
}

export interface Zone { id: number; def: string; owner: number; team: 0 | 1; x: number; y: number; until: number; nextTick: number; entered: number[]; room: number }
export interface Projectile { id: number; owner: number; team: 0 | 1; x: number; y: number; vx: number; vy: number; until: number; r: number; ability: string; effect: number }

export interface SimState {
  tick: number; nextId: number;
  rng: { combat: RngState; ai: RngState; spawn: RngState; loot: RngState };
  actors: Actor[]; pendings: Pending[]; zones: Zone[]; projectiles: Projectile[];
  /** 0 idle, 1 active, 2 cleared. */
  rooms: number[]; visited: number[];
  broken: number[]; used: string[];
  bossDead: boolean; bossAttempts: number;
}

export type SimEvent =
  | { t: 'hit'; src: number; tgt: number; amount: number; crit: boolean; x: number; y: number; blocked: boolean; killed: boolean }
  | { t: 'parry'; by: number; src: number }
  | { t: 'perfectDodge'; by: number }
  | { t: 'cast'; actor: number; ability: string }
  | { t: 'dodge'; actor: number }
  | { t: 'death'; actor: number; def: string; x: number; y: number; kind: 'player' | 'enemy' }
  | { t: 'spawn'; actor: number; def: string }
  | { t: 'status'; actor: number; status: string }
  | { t: 'zone'; zone: string; x: number; y: number }
  | { t: 'roomEnter'; room: number }
  | { t: 'roomSealed'; room: number }
  | { t: 'roomCleared'; room: number }
  | { t: 'wallBroken'; tile: number }
  | { t: 'bossPhase'; actor: number; phase: number }
  | { t: 'bossStagger'; actor: number }
  | { t: 'bossDefeated'; actor: number; def: string }
  | { t: 'dialogue'; speaker: string; text: string }
  | { t: 'interact'; id: string; kind: string; ref: string }
  | { t: 'respawn'; actor: number }
  | { t: 'noResource'; actor: number }
  | { t: 'cue'; id: string };

export type { DungeonLayout };
