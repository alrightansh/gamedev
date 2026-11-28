import { BTN, type Intent } from '@tw/combat-engine';
import { screenDirToWorld } from './iso';

export type Action = 'up' | 'down' | 'left' | 'right' | 'attack' | 'dodge' | 'a1' | 'a2' | 'a3' | 'a4' | 'interact';
export type Bindings = Record<Action, string[]>;

export const DEFAULT_BINDINGS: Bindings = {
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  attack: ['Mouse0', 'KeyJ'], dodge: ['Space', 'ShiftLeft'], a1: ['KeyQ', 'Mouse2'], a2: ['KeyE'], a3: ['KeyR'], a4: ['KeyF'], interact: ['KeyG', 'Enter'],
};

const STORAGE_KEY = 'tw.bindings.v1';

export function loadBindings(): Bindings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Bindings> | null;
    return { ...DEFAULT_BINDINGS, ...(saved ?? {}) };
  } catch { return { ...DEFAULT_BINDINGS }; }
}
export function saveBindings(b: Bindings): void { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(b)); } catch { /* storage unavailable */ } }

const BUTTON_OF: Partial<Record<Action, number>> = { attack: BTN.ATTACK, dodge: BTN.DODGE, a1: BTN.A1, a2: BTN.A2, a3: BTN.A3, a4: BTN.A4, interact: BTN.INTERACT };

export interface RawInput {
  /** Codes currently held (keyboard codes, or Mouse0/Mouse2). */
  held: ReadonlySet<string>;
  /** Codes pressed since the last simulation tick (so a quick tap between ticks is not lost). */
  tapped: ReadonlySet<string>;
  /** Aim direction in screen space relative to the player, or null to keep facing. */
  aim: { x: number; y: number } | null;
  /** Virtual stick in screen space (-1..1), or null if unused. */
  stick: { x: number; y: number } | null;
}

/** Pure mapping from device state to one intent frame. */
export function toIntent(raw: RawInput, bindings: Bindings): Intent {
  const on = (a: Action): boolean => bindings[a].some((c) => raw.held.has(c) || raw.tapped.has(c));
  let sx = (on('right') ? 1 : 0) - (on('left') ? 1 : 0);
  let sy = (on('down') ? 1 : 0) - (on('up') ? 1 : 0);
  if (raw.stick && (Math.abs(raw.stick.x) > 0.2 || Math.abs(raw.stick.y) > 0.2)) { sx = raw.stick.x; sy = raw.stick.y; }
  const move = screenDirToWorld(sx, sy * 2); // screen y is foreshortened 2:1
  let ax = 0, ay = 0;
  if (raw.aim) { const a = screenDirToWorld(raw.aim.x, raw.aim.y * 2); ax = a.x; ay = a.y; }
  else if (sx || sy) { ax = move.x; ay = move.y; }
  let buttons = 0;
  for (const [action, bit] of Object.entries(BUTTON_OF) as [Action, number][]) if (on(action)) buttons |= bit;
  return { mx: Math.round(move.x * 100), my: Math.round(move.y * 100), ax: Math.round(ax * 100), ay: Math.round(ay * 100), buttons };
}

/** Collects keyboard, mouse and touch-button state for the scene. */
export class InputCollector {
  readonly held = new Set<string>();
  readonly tapped = new Set<string>();
  stick: { x: number; y: number } | null = null;
  usingTouch = false;
  private readonly off: (() => void)[] = [];

  constructor(target: HTMLElement) {
    const on = <K extends keyof WindowEventMap>(el: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void) => {
      el.addEventListener(type, fn as EventListener);
      this.off.push(() => el.removeEventListener(type, fn as EventListener));
    };
    on(window, 'keydown', (e) => { if (!e.repeat) this.press(e.code); if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); });
    on(window, 'keyup', (e) => this.release(e.code));
    // Touch browsers also emit emulated mouse events; ignore them so a tap on the playfield is not an attack.
    this.usingTouch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    on(target, 'mousedown', (e) => { if (!this.usingTouch) this.press(`Mouse${e.button}`); });
    on(window, 'mouseup', (e) => this.release(`Mouse${e.button}`));
    on(target, 'contextmenu', (e) => e.preventDefault());
    on(window, 'blur', () => this.held.clear());
  }
  press(code: string): void { this.held.add(code); this.tapped.add(code); }
  release(code: string): void { this.held.delete(code); }
  endTick(): void { this.tapped.clear(); }
  destroy(): void { for (const f of this.off) f(); }
}
