/**
 * Procedural 8-direction isometric character rig.
 *
 * A small 3D skeleton (forward / right / up, in pixels) is posed per animation frame, rotated to one of
 * eight facings, projected with the game's 2:1 dimetric camera and rasterised with a depth buffer, then
 * outlined. A "skin" supplies proportions, colours and props, so one rig drives every character.
 * Output is a plain canvas sprite sheet (rows = directions, columns = frames); no engine dependency.
 */

export const DIRS = 8;
export const ANIMS = { idle: 4, battle: 4, run: 8, attack: 6 } as const;
export type Anim = keyof typeof ANIMS;
export const ANIM_ORDER: Anim[] = ['idle', 'battle', 'run', 'attack'];
export const FRAMES_PER_DIR = ANIM_ORDER.reduce((n, a) => n + ANIMS[a], 0);

export interface Skin {
  key: string; cell: [number, number];
  body: 'biped' | 'quadruped';
  leg: number; torso: number; shoulder: number; hip: number; arm: number; head: number; limb: number; chest: number;
  hunch?: number; robe?: boolean; stride?: number;
  colours: { skin: string; torso: string; trim: string; arm: string; leg: string; head: string; eye: string; weapon: string; prop: string; accent: string };
  weapon?: 'sword' | 'spade' | 'censer' | 'claws'; weaponLen?: number; shield?: boolean; crest?: boolean; thorns?: number; hood?: boolean;
}

type V = [number, number, number]; // forward, right, up
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

function shade(hex: string, k: number): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number): number => Math.max(0, Math.min(255, Math.round(v * k)));
  return [f(n >> 16), f((n >> 8) & 255), f(n & 255)];
}

class Raster {
  readonly rgba: Uint8ClampedArray; readonly depth: Float32Array;
  constructor(readonly w: number, readonly h: number, private readonly ox: number, private readonly oy: number, private readonly cos: number, private readonly sin: number) {
    this.rgba = new Uint8ClampedArray(w * h * 4); this.depth = new Float32Array(w * h).fill(-1e9);
  }
  /** Local rig space → screen pixel + depth (larger = nearer the camera). */
  project(p: V): [number, number, number] {
    const X = p[0] * this.cos - p[1] * this.sin, Y = p[0] * this.sin + p[1] * this.cos;
    return [this.ox + (X - Y) * 0.72, this.oy + (X + Y) * 0.36 - p[2], X + Y + p[2] * 0.01];
  }
  /** A shaded ball: lit from the upper left, as in classic 16-bit sprites. */
  ball(p: V, r: number, colour: string, bias = 0): void {
    const [cx, cy, d] = this.project(p);
    const lit = shade(colour, 1.22), mid = shade(colour, 1), dark = shade(colour, 0.68);
    const R = Math.max(0.5, r);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dx * dx + dy * dy > R * R || x < 0 || y < 0 || x >= this.w || y >= this.h) continue;
      const i = y * this.w + x;
      if (d + bias < this.depth[i]!) continue;
      this.depth[i] = d + bias;
      const t = (dx + dy * 1.3) / R;
      const c = t < -0.45 ? lit : t > 0.5 ? dark : mid;
      this.rgba[i * 4] = c[0]; this.rgba[i * 4 + 1] = c[1]; this.rgba[i * 4 + 2] = c[2]; this.rgba[i * 4 + 3] = 255;
    }
  }
  limb(a: V, b: V, r0: number, r1: number, colour: string, bias = 0): void {
    const steps = Math.max(2, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1.6));
    for (let i = 0; i <= steps; i++) this.ball(mix(a, b, i / steps), r0 + (r1 - r0) * (i / steps), colour, bias);
  }
  dot(p: V, colour: string, bias: number): void {
    const [cx, cy, d] = this.project(p);
    const x = Math.round(cx - 0.5), y = Math.round(cy - 0.5);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    if (this.rgba[i * 4 + 3] === 0 || d + bias < this.depth[i]!) return;
    const c = shade(colour, 1);
    this.depth[i] = d + bias; this.rgba[i * 4] = c[0]; this.rgba[i * 4 + 1] = c[1]; this.rgba[i * 4 + 2] = c[2];
  }
  outline(): void {
    const src = this.rgba.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = (y * this.w + x) * 4;
      if (src[i + 3]) continue;
      const near = (x > 0 && src[i - 1]) || (x < this.w - 1 && src[i + 7]) || (y > 0 && src[i - this.w * 4 + 3]) || (y < this.h - 1 && src[i + this.w * 4 + 3]);
      if (near) { this.rgba[i] = 14; this.rgba[i + 1] = 11; this.rgba[i + 2] = 16; this.rgba[i + 3] = 255; }
    }
  }
}

const ease = (t: number): number => t * t * (3 - 2 * t);

/** Pose and draw one frame. `t` is the phase of the animation in [0, 1). */
function drawBiped(g: Raster, s: Skin, anim: Anim, t: number): void {
  const c = s.colours;
  const cyc = t * Math.PI * 2;
  const running = anim === 'run';
  const stride = running ? s.stride ?? s.leg * 0.62 : 0;
  const bob = running ? Math.abs(Math.sin(cyc)) * 1.4 : anim === 'idle' ? Math.sin(cyc) * 0.5 : 0;
  // Attack timeline: 0–0.33 wind up, 0.33–0.66 strike, 0.66–1 recover.
  const wind = anim === 'attack' ? ease(Math.min(1, t / 0.33)) * (t < 0.33 ? 1 : Math.max(0, 1 - (t - 0.33) / 0.12)) : 0;
  const strike = anim === 'attack' ? (t < 0.33 ? 0 : t < 0.6 ? ease((t - 0.33) / 0.27) : 1 - ease((t - 0.6) / 0.4)) : 0;
  const crouch = anim === 'battle' ? 1.2 + Math.sin(cyc) * 0.3 : strike * 1.5;
  const lean = (running ? 1.6 : 0) + (s.hunch ?? 0) + strike * 3 - wind * 1.5 + (anim === 'battle' ? 1 : 0);

  const hipC: V = [0, 0, s.leg + bob - crouch];
  const neck: V = [lean, 0, hipC[2] + s.torso];
  const headC: V = [lean + (s.hunch ?? 0) * 0.6 + strike, 0, neck[2] + s.head * 0.85];

  // Legs
  for (const side of [-1, 1] as const) {
    const ph = cyc + (side < 0 ? 0 : Math.PI);
    const hip: V = [0, side * s.hip, hipC[2]];
    const stance = anim === 'battle' || anim === 'attack' ? side * -2.2 : 0;
    const foot: V = [Math.sin(ph) * stride + stance + (anim === 'attack' && side > 0 ? strike * 3 : 0), side * (s.hip + 0.6), running ? Math.max(0, Math.cos(ph)) * s.leg * 0.3 : 0];
    const knee: V = add(mix(hip, foot, 0.5), [1.6 + crouch * 0.8, 0, 0]);
    if (!s.robe) { g.limb(hip, knee, s.limb, s.limb * 0.9, c.leg); g.limb(knee, foot, s.limb * 0.9, s.limb * 0.8, c.leg); }
    g.limb(foot, add(foot, [1.8, 0, 0]), s.limb * 0.9, s.limb * 0.8, c.trim);
  }
  // Torso (or robe)
  if (s.robe) g.limb([0, 0, 2 + bob * 0.3], hipC, s.chest * 1.25, s.chest * 0.95, c.torso);
  g.limb(hipC, neck, s.chest * 0.9, s.chest, c.torso);
  g.limb(add(hipC, [0, 0, 1]), add(hipC, [0, 0, 1.5]), s.chest * 0.95, s.chest * 0.95, c.trim, 0.02);
  for (let i = 0; i < (s.thorns ?? 0); i++) {
    const a = i * 2.4 + 0.7;
    const base: V = [lean * 0.6 - 1.5 + Math.cos(a) * 2, Math.sin(a) * s.shoulder, hipC[2] + s.torso * (0.55 + 0.4 * ((i * 37) % 10) / 10)];
    g.limb(base, add(base, [-2.2 + Math.cos(a), Math.sin(a) * 2.4, 3.2]), 0.9, 0.4, i % 3 === 2 ? c.prop : c.accent);
  }

  // Arms: left carries the shield, right the weapon.
  const swing = running ? Math.sin(cyc) * s.arm * 0.45 : 0;
  const shL: V = [lean, -s.shoulder, neck[2] - 1], shR: V = [lean, s.shoulder, neck[2] - 1];
  let handL: V = [lean - swing, -s.shoulder - 1, neck[2] - s.arm];
  let handR: V = [lean + swing, s.shoulder + 1, neck[2] - s.arm];
  if (s.shield) handL = running ? [lean + 3 - swing * 0.4, -s.shoulder - 1.5, neck[2] - s.arm * 0.6] : [lean + 4 + (anim === 'battle' ? 2.5 : 0), -s.shoulder - (anim === 'battle' ? -1 : 1), neck[2] - s.arm * (anim === 'battle' ? 0.35 : 0.6)];
  if (anim === 'battle' && !s.shield) { handL = [lean + 4, -s.shoulder, neck[2] - s.arm * 0.5]; handR = [lean + 3, s.shoulder + 1, neck[2] - s.arm * 0.6]; }
  if (anim === 'battle' && s.shield) handR = [lean - 2, s.shoulder + 2, neck[2] - s.arm * 0.7];
  if (anim === 'attack') {
    const rest: V = handR, back: V = [lean - 5, s.shoulder + 4, neck[2] + 5], through: V = [lean + s.arm * 1.15, -1, neck[2] - 3];
    handR = mix(mix(rest, back, wind), through, strike);
  }
  const elbow = (sh: V, hand: V): V => add(mix(sh, hand, 0.5), [-1.4, 0, -0.6]);
  g.limb(shL, elbow(shL, handL), s.limb, s.limb * 0.9, c.arm); g.limb(elbow(shL, handL), handL, s.limb * 0.9, s.limb * 0.8, c.arm);
  g.limb(shR, elbow(shR, handR), s.limb, s.limb * 0.9, c.arm); g.limb(elbow(shR, handR), handR, s.limb * 0.9, s.limb * 0.8, c.arm);
  g.ball(handL, s.limb * 0.85, c.skin); g.ball(handR, s.limb * 0.85, c.skin);
  g.ball(shL, s.limb * 1.25, c.trim); g.ball(shR, s.limb * 1.25, c.trim);

  if (s.shield) {
    const centre: V = add(handL, [1.2, -1.2, 0.5]);
    for (let a = 0; a < 12; a++) g.ball(add(centre, [0, Math.cos(a * 0.524) * 3.2, Math.sin(a * 0.524) * 4]), 1.6, c.prop, 0.4);
    g.ball(centre, 3.4, c.prop, 0.4); g.ball(add(centre, [0.6, 0, 0]), 1.2, c.accent, 0.8);
  }
  const len = s.weaponLen ?? 0;
  if (s.weapon === 'sword' || s.weapon === 'spade') {
    const rest: V = running ? [-0.35, 0.1, 0.93] : anim === 'battle' ? [0.5, 0.05, 0.86] : [0.25, 0.1, 0.96];
    const dirBack: V = [-0.55, 0.25, 0.8], dirThrough: V = [0.9, -0.4, 0.1];
    const d = anim === 'attack' ? mix(mix(rest, dirBack, wind), dirThrough, strike) : rest;
    const n = Math.hypot(d[0], d[1], d[2]) || 1;
    const tip: V = add(handR, [(d[0] / n) * len, (d[1] / n) * len, (d[2] / n) * len]);
    if (s.weapon === 'sword') {
      g.limb(handR, tip, 0.9, 0.6, c.weapon, 0.3);
      g.limb(add(handR, [0, -1.6, 0.6]), add(handR, [0, 1.6, 0.6]), 0.8, 0.8, c.accent, 0.3);
    } else {
      g.limb(add(handR, [-(d[0] / n) * 4, -(d[1] / n) * 4, -(d[2] / n) * 4]), tip, 0.9, 0.9, c.prop, 0.3);
      g.limb(tip, add(tip, [(d[0] / n) * 5, (d[1] / n) * 5, (d[2] / n) * 5]), 2.6, 2.0, c.weapon, 0.3);
    }
  } else if (s.weapon === 'censer') {
    const hang: V = add(handR, [Math.sin(cyc) * 1.5 + strike * 5, 0, -6 + strike * 4]);
    g.limb(handR, hang, 0.4, 0.4, c.trim, 0.3); g.ball(hang, 2.3, c.weapon, 0.3); g.ball(add(hang, [0, 0, 0.5]), 1.1, c.eye, 0.9);
  } else if (s.weapon === 'claws') {
    for (const h of [handL, handR]) for (const k of [-1, 0, 1]) g.limb(h, add(h, [2.4, k * 0.9, -1.2]), 0.5, 0.3, c.weapon, 0.3);
  }

  // Head, with a face that the depth buffer hides when the character looks away.
  g.ball(headC, s.head, c.head);
  if (s.hood) g.limb(add(headC, [-1.4, 0, -s.head * 0.4]), add(headC, [-1, 0, s.head * 0.7]), s.head * 0.95, s.head * 0.7, c.torso);
  const face: V = add(headC, [s.head * 0.72, 0, -s.head * 0.12]);
  g.ball(face, s.head * 0.62, c.skin, 0.2);
  g.dot(add(face, [s.head * 0.5, -s.head * 0.36, s.head * 0.12]), c.eye, 2);
  g.dot(add(face, [s.head * 0.5, s.head * 0.36, s.head * 0.12]), c.eye, 2);
  if (s.crest) { g.limb(add(headC, [-s.head * 0.8, 0, s.head * 0.5]), add(headC, [s.head * 0.5, 0, s.head * 0.95]), 1.1, 0.9, c.accent, 0.1); g.limb(add(face, [0.4, -s.head * 0.6, s.head * 0.45]), add(face, [0.4, s.head * 0.6, s.head * 0.45]), 0.7, 0.7, c.trim, 0.6); }
}

function drawQuadruped(g: Raster, s: Skin, anim: Anim, t: number): void {
  const c = s.colours;
  const cyc = t * Math.PI * 2;
  const running = anim === 'run';
  const strike = anim === 'attack' ? Math.sin(Math.min(1, Math.max(0, (t - 0.25) / 0.5)) * Math.PI) : 0;
  const crouch = anim === 'attack' ? Math.max(0, 1 - t / 0.25) * 2 : anim === 'battle' ? 1.5 : 0;
  const bob = running ? Math.sin(cyc * 2) * 1.1 : anim === 'idle' ? Math.sin(cyc) * 0.4 : 0;
  const h = s.leg + bob - crouch;
  const rump: V = [-s.torso * 0.5 + strike * 3, 0, h + (running ? Math.sin(cyc) : 0)];
  const chest: V = [s.torso * 0.5 + strike * 5, 0, h + (running ? -Math.sin(cyc) : 0) + strike];
  const stride = running ? s.stride ?? 4 : 0;
  ([[rump, -1, 0], [rump, 1, 0.5], [chest, -1, Math.PI * 0.9], [chest, 1, Math.PI * 1.4]] as [V, number, number][]).forEach(([at, side, off], i) => {
    const hip: V = [at[0], side * s.hip, at[2] - 1];
    const foot: V = [at[0] + Math.sin(cyc + off) * stride + (i >= 2 ? 1 + strike * 2 : -1), side * (s.hip + 0.5), running ? Math.max(0, Math.cos(cyc + off)) * 2.5 : 0];
    const knee: V = add(mix(hip, foot, 0.5), [i >= 2 ? 1.2 : -1.6, 0, 0.5]);
    g.limb(hip, knee, s.limb, s.limb * 0.85, c.leg); g.limb(knee, foot, s.limb * 0.85, s.limb * 0.7, c.leg);
  });
  g.limb(rump, chest, s.chest * 0.85, s.chest, c.torso);
  g.limb(rump, add(rump, [-4, 0, 2 + Math.sin(cyc) * 1.2]), 1.1, 0.5, c.torso);
  const neck: V = add(chest, [2.5, 0, 2.5 - crouch * 0.5]);
  const headC: V = add(neck, [s.head * 0.9 + strike * 2, 0, 1 - strike * 1.5]);
  g.limb(chest, neck, s.chest * 0.8, s.head * 0.8, c.torso);
  g.ball(headC, s.head, c.head);
  const snout: V = add(headC, [s.head * 1.1, 0, -s.head * 0.35]);
  g.limb(headC, snout, s.head * 0.7, s.head * 0.45, c.skin, 0.1);
  if (strike > 0.3) g.limb(snout, add(snout, [0.4, 0, -1.8]), 0.5, 0.4, c.weapon, 0.4);
  g.dot(add(headC, [s.head * 0.6, -s.head * 0.6, s.head * 0.3]), c.eye, 2); g.dot(add(headC, [s.head * 0.6, s.head * 0.6, s.head * 0.3]), c.eye, 2);
  for (const side of [-1, 1]) g.limb(add(headC, [-0.5, side * s.head * 0.6, s.head * 0.7]), add(headC, [-1.4, side * s.head * 0.8, s.head * 1.6]), 0.8, 0.4, c.torso);
  for (let i = 0; i < (s.thorns ?? 0); i++) { const k = (i + 0.5) / (s.thorns ?? 1); const base = add(mix(rump, chest, k), [0, (i % 2 ? 1 : -1) * 0.8, s.chest * 0.7]); g.limb(base, add(base, [-1.2, 0, 3]), 0.8, 0.3, i % 2 ? c.accent : c.prop); }
}

/** Frame index within a direction row. */
export function frameIndex(anim: Anim, i: number): number {
  let n = 0;
  for (const a of ANIM_ORDER) { if (a === anim) break; n += ANIMS[a]; }
  return n + (((i % ANIMS[anim]) + ANIMS[anim]) % ANIMS[anim]);
}

/** World-space facing vector (x east, y south) → direction row 0..7 (0 = east, clockwise). */
export function dirIndex(fx: number, fy: number): number {
  return ((Math.round(Math.atan2(fy, fx) / (Math.PI / 4)) % DIRS) + DIRS) % DIRS;
}

/** Feet anchor inside a cell, as a fraction of the cell (for sprite origins). */
export const anchorOf = (s: Skin): { x: number; y: number } => ({ x: 0.5, y: (s.cell[1] - 7) / s.cell[1] });

/** Render the complete sheet for a skin: rows are directions, columns are frames. */
export function renderSheet(s: Skin, make: (w: number, h: number) => HTMLCanvasElement = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })): HTMLCanvasElement {
  const [cw, ch] = s.cell;
  const canvas = make(cw * FRAMES_PER_DIR, ch * DIRS);
  const ctx = canvas.getContext('2d')!;
  for (let dir = 0; dir < DIRS; dir++) {
    const ang = (dir * Math.PI) / 4;
    for (const anim of ANIM_ORDER) for (let i = 0; i < ANIMS[anim]; i++) {
      const g = new Raster(cw, ch, cw / 2, ch - 7, Math.cos(ang), Math.sin(ang));
      (s.body === 'quadruped' ? drawQuadruped : drawBiped)(g, s, anim, i / ANIMS[anim]);
      g.outline();
      const img = ctx.createImageData(cw, ch);
      img.data.set(g.rgba);
      ctx.putImageData(img, frameIndex(anim, i) * cw, dir * ch);
    }
  }
  return canvas;
}

// ---------------------------------------------------------------------------------- skins

const base = { body: 'biped' as const, leg: 9, torso: 8, shoulder: 3.6, hip: 1.9, arm: 8, head: 3.6, limb: 1.6, chest: 3.3 };

/** Skins are keyed by the `sprite` field of class and enemy definitions. Colours are placeholders for final art. */
export const SKINS: Skin[] = [
  { ...base, key: 'warden', cell: [44, 48], weapon: 'sword', weaponLen: 11, shield: true, crest: true,
    colours: { skin: '#d9b08c', torso: '#5d6f8f', trim: '#3b4660', arm: '#8a93a6', leg: '#2f3342', head: '#9aa3b5', eye: '#16181f', weapon: '#e2e7f0', prop: '#7a5632', accent: '#c9a23a' } },
  { ...base, key: 'prickling', cell: [34, 34], leg: 5, torso: 5, shoulder: 2.8, hip: 1.5, arm: 6, head: 3.1, limb: 1.25, chest: 2.6, hunch: 2.2, weapon: 'claws', thorns: 4, stride: 3.6,
    colours: { skin: '#7a6248', torso: '#55402f', trim: '#3a2a22', arm: '#5f4a37', leg: '#3a2a22', head: '#6b5a45', eye: '#f0c24f', weapon: '#d9d0c0', prop: '#4c7a35', accent: '#a3282d' } },
  { ...base, key: 'thornhusk', cell: [52, 54], leg: 9, torso: 10, shoulder: 5.6, hip: 2.8, arm: 10, head: 3.8, limb: 2.4, chest: 5.2, hunch: 1.4, weapon: 'claws', thorns: 7, stride: 4.4,
    colours: { skin: '#5b4433', torso: '#4a3526', trim: '#2f2219', arm: '#3d2b1f', leg: '#2f2219', head: '#5b4433', eye: '#f0c24f', weapon: '#c9b89a', prop: '#4c7a35', accent: '#a3282d' } },
  { ...base, key: 'tithe_bearer', cell: [44, 50], leg: 9, torso: 9, robe: true, hood: true, weapon: 'censer', chest: 3.4, stride: 3,
    colours: { skin: '#c9b89a', torso: '#4b2f3a', trim: '#2f1c24', arm: '#5a3946', leg: '#2a1820', head: '#3a2430', eye: '#ffe08a', weapon: '#b08a2e', prop: '#4c7a35', accent: '#6b1f26' } },
  { ...base, key: 'sexton', cell: [72, 78], leg: 14, torso: 15, shoulder: 7.2, hip: 3.4, arm: 14, head: 5.2, limb: 2.9, chest: 6.6, robe: true, hunch: 1.5, weapon: 'spade', weaponLen: 17, thorns: 6, stride: 5,
    colours: { skin: '#c9b59a', torso: '#5a4630', trim: '#c9b89a', arm: '#75603f', leg: '#2a2119', head: '#8a775c', eye: '#e9c458', weapon: '#aeb5bd', prop: '#6b4a2b', accent: '#a3282d' } },
  { ...base, key: 'briar_hound', cell: [48, 36], body: 'quadruped', leg: 6.5, torso: 11, hip: 2.3, head: 2.9, limb: 1.4, chest: 3.2, thorns: 5, stride: 4.6,
    colours: { skin: '#6f5540', torso: '#4f3a2a', trim: '#30231b', arm: '#4f3a2a', leg: '#30231b', head: '#5f4835', eye: '#f0c24f', weapon: '#d9d0c0', prop: '#4c7a35', accent: '#a3282d' } },
];
export const SKIN_BY_KEY: Record<string, Skin> = Object.fromEntries(SKINS.map((s) => [s.key, s]));
