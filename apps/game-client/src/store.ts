/** Minimal external store bridging the Phaser scene and the React shell. */
export interface HudState {
  hp: number; maxHp: number; resource: number; resourceMax: number;
  /** Per slot: remaining cooldown fraction 0..1 (0 = ready). Index 4 is dodge. */
  cooldowns: number[]; affordable: boolean[];
  statuses: string[];
  boss: { name: string; hp: number; maxHp: number; phase: number; poise: number; staggered: boolean } | null;
  subtitle: { speaker: string; text: string } | null;
  toast: string | null; prompt: string | null; dead: boolean;
  minimap: { rooms: { x: number; y: number; w: number; h: number; type: string; state: number }[]; px: number; py: number; w: number; h: number } | null;
  fps: number;
}

export const initialHud: HudState = { hp: 1, maxHp: 1, resource: 0, resourceMax: 1, cooldowns: [0, 0, 0, 0, 0], affordable: [true, true, true, true], statuses: [], boss: null, subtitle: null, toast: null, prompt: null, dead: false, minimap: null, fps: 0 };

let state = initialHud;
const listeners = new Set<() => void>();
export const hud = {
  get: (): HudState => state,
  set: (patch: Partial<HudState>): void => { state = { ...state, ...patch }; for (const l of listeners) l(); },
  reset: (): void => { state = initialHud; for (const l of listeners) l(); },
  subscribe: (l: () => void): (() => void) => { listeners.add(l); return () => listeners.delete(l); },
};

export type GameSignal = { type: 'headboard' } | { type: 'exit' };
const signalListeners = new Set<(s: GameSignal) => void>();
export const signals = {
  emit: (s: GameSignal): void => { for (const l of signalListeners) l(s); },
  on: (l: (s: GameSignal) => void): (() => void) => { signalListeners.add(l); return () => signalListeners.delete(l); },
};
