import { describe, expect, it } from 'vitest';
import { BTN } from '@tw/combat-engine';
import { DEFAULT_BINDINGS, toIntent } from './input';

const raw = (held: string[], tapped: string[] = [], aim: { x: number; y: number } | null = null) => ({ held: new Set(held), tapped: new Set(tapped), aim, stick: null });

describe('input mapping', () => {
  it('maps screen-up to world north-west and aims where it moves when there is no pointer', () => {
    const i = toIntent(raw(['KeyW']), DEFAULT_BINDINGS);
    expect(Math.sign(i.mx)).toBe(-1); expect(Math.sign(i.my)).toBe(-1);
    expect([Math.sign(i.ax), Math.sign(i.ay)]).toEqual([-1, -1]);
  });
  it('moves straight along a world axis for a screen diagonal', () => {
    const i = toIntent(raw(['KeyD', 'KeyS']), DEFAULT_BINDINGS); // screen down-right = world +x
    expect(i.mx).toBeGreaterThan(0);
    expect(Math.abs(i.my)).toBeLessThan(Math.abs(i.mx));
  });
  it('registers a tap that was released before the tick', () => {
    expect(toIntent(raw([], ['Space']), DEFAULT_BINDINGS).buttons & BTN.DODGE).toBeTruthy();
  });
  it('combines buttons and prefers pointer aim', () => {
    const i = toIntent(raw(['Mouse0', 'KeyQ', 'KeyA'], [], { x: 10, y: 0 }), DEFAULT_BINDINGS);
    expect(i.buttons).toBe(BTN.ATTACK | BTN.A1);
    expect(i.ax).toBeGreaterThan(0); expect(i.ay).toBeLessThan(0);
  });
  it('respects rebinding', () => {
    const i = toIntent(raw(['KeyK']), { ...DEFAULT_BINDINGS, dodge: ['KeyK'] });
    expect(i.buttons).toBe(BTN.DODGE);
  });
});
