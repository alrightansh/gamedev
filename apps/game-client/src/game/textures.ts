import type Phaser from 'phaser';
import { DIRS, FRAMES_PER_DIR, SKINS, renderSheet } from './rig';

/**
 * Placeholder art, drawn procedurally so the prototype ships with no external or unlicensed assets.
 * Every key here is a slot the real atlas will fill (docs/technical/TECHNICAL_ARCHITECTURE.md §10).
 */
type Ctx = CanvasRenderingContext2D;

function lcg(seed: number): () => number { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }

function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h)!;
  const c = tex.getContext();
  c.imageSmoothingEnabled = false;
  draw(c);
  tex.refresh();
}

function diamond(c: Ctx, cx: number, cy: number, fill: string): void {
  c.fillStyle = fill; c.beginPath(); c.moveTo(cx, cy - 16); c.lineTo(cx + 32, cy); c.lineTo(cx, cy + 16); c.lineTo(cx - 32, cy); c.closePath(); c.fill();
}

function speckle(c: Ctx, cx: number, cy: number, rnd: () => number, colours: string[], n: number): void {
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, v = rnd() * 2 - 1;
    if (Math.abs(u) + Math.abs(v) > 0.92) continue;
    c.fillStyle = colours[Math.floor(rnd() * colours.length)]!;
    c.fillRect(Math.round(cx + u * 32), Math.round(cy + v * 16), rnd() < 0.3 ? 2 : 1, 1);
  }
}

function column(c: Ctx, height: number, top: string, left: string, right: string, rnd: () => number, detail: string[]): void {
  const baseY = 64 - 16; // centre of the ground diamond inside a 64×80 canvas is (32, 64)
  const cy = baseY + 16;
  c.fillStyle = left; c.beginPath(); c.moveTo(0, cy); c.lineTo(32, cy + 16); c.lineTo(32, cy + 16 - height); c.lineTo(0, cy - height); c.closePath(); c.fill();
  c.fillStyle = right; c.beginPath(); c.moveTo(64, cy); c.lineTo(32, cy + 16); c.lineTo(32, cy + 16 - height); c.lineTo(64, cy - height); c.closePath(); c.fill();
  diamond(c, 32, cy - height, top);
  for (let i = 0; i < height * 1.5; i++) {
    const x = Math.floor(rnd() * 62) + 1, yEdge = cy + 16 - Math.abs(x - 32) / 2;
    const y = Math.floor(yEdge - rnd() * height);
    c.fillStyle = detail[Math.floor(rnd() * detail.length)]!; c.fillRect(x, y, rnd() < 0.4 ? 3 : 1, 1);
  }
}

/** A blocky figure built from rectangles: [x, y, w, h, colour], drawn from a bottom-centre origin. */
type Part = [number, number, number, number, string];
function figure(scene: Phaser.Scene, key: string, w: number, h: number, parts: Part[]): void {
  make(scene, key, w, h, (c) => { for (const [x, y, pw, ph, col] of parts) { c.fillStyle = col; c.fillRect(Math.round(w / 2 + x), h - y - ph, pw, ph); } });
}

export function buildTextures(scene: Phaser.Scene): void {
  const stone = ['#3a3540', '#403a44', '#35313a', '#46404a'];
  for (let v = 0; v < 4; v++) make(scene, `floor${v}`, 64, 32, (c) => {
    const rnd = lcg(11 + v * 97);
    diamond(c, 32, 16, stone[v]!);
    speckle(c, 32, 16, rnd, ['#2c2830', '#4d4651', '#55503f', '#2a2a33'], 90);
    c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(32, 31.5); c.lineTo(63.5, 16); c.moveTo(32, 31.5); c.lineTo(0.5, 16); c.stroke();
  });
  make(scene, 'floor_door', 64, 32, (c) => { diamond(c, 32, 16, '#4a3f38'); speckle(c, 32, 16, lcg(5), ['#5c4c3e', '#33291f'], 70); });
  make(scene, 'wall', 64, 80, (c) => column(c, 28, '#5a5360', '#2b2730', '#3b3641', lcg(3), ['#201d24', '#48424e', '#4f5a3a']));
  make(scene, 'wall_low', 64, 80, (c) => column(c, 7, '#4c4652', '#2b2730', '#37323c', lcg(4), ['#201d24']));
  make(scene, 'wall_cracked', 64, 80, (c) => {
    column(c, 28, '#5a5360', '#2b2730', '#3b3641', lcg(8), ['#201d24', '#48424e']);
    c.strokeStyle = '#0c0a0e'; c.lineWidth = 1; c.beginPath(); c.moveTo(14, 48); c.lineTo(20, 56); c.lineTo(16, 64); c.lineTo(24, 72); c.moveTo(44, 46); c.lineTo(40, 54); c.lineTo(48, 62); c.lineTo(42, 70); c.stroke();
    c.fillStyle = '#c9a23a'; c.fillRect(19, 55, 1, 1); c.fillRect(41, 53, 1, 1);
  });
  make(scene, 'door_briar', 64, 80, (c) => {
    column(c, 30, '#5b1f24', '#2a0f14', '#3d151b', lcg(21), ['#8c2b2f', '#1a090c', '#3f6a2d', '#d9b24a']);
    c.fillStyle = '#d9b24a'; for (const [x, y] of [[10, 44], [30, 38], [50, 46], [22, 58], [42, 60]] as const) c.fillRect(x, y, 2, 2);
  });
  make(scene, 'shadow', 32, 16, (c) => { c.fillStyle = 'rgba(0,0,0,0.38)'; c.beginPath(); c.ellipse(16, 8, 14, 6, 0, 0, Math.PI * 2); c.fill(); });
  make(scene, 'pixel', 2, 2, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2); });

  // Characters: procedural 8-direction rig sheets, one frame per (direction, animation frame).
  for (const skin of SKINS) {
    if (scene.textures.exists(skin.key)) continue;
    const [cw, ch] = skin.cell;
    const tex = scene.textures.addCanvas(skin.key, renderSheet(skin))!;
    for (let d = 0; d < DIRS; d++) for (let f = 0; f < FRAMES_PER_DIR; f++) tex.add(`${d}_${f}`, 0, f * cw, d * ch, cw, ch);
  }

  const icon = (key: string, parts: Part[]) => figure(scene, key, 24, 28, parts);
  icon('it_lore', [[-7, 0, 14, 18, '#6f6a78'], [-5, 3, 10, 12, '#8d8796'], [-3, 6, 6, 1, '#2a2730'], [-3, 9, 6, 1, '#2a2730'], [-3, 12, 4, 1, '#2a2730']]);
  icon('it_treasure', [[-9, 0, 18, 10, '#6b4a2b'], [-9, 8, 18, 4, '#8a6238'], [-9, 4, 18, 2, '#c9a23a'], [-1, 5, 2, 4, '#f0d070']]);
  icon('it_waystone', [[-2, 0, 4, 18, '#55505c'], [-5, 18, 10, 8, '#3a3540'], [-3, 19, 6, 6, '#ffd97a'], [-1, 21, 2, 3, '#fff6d0']]);
  icon('it_headboard', [[-1, 0, 3, 16, '#5a4630'], [-7, 12, 14, 9, '#7a6244'], [-5, 14, 10, 1, '#2a2119'], [-5, 17, 7, 1, '#2a2119'], [5, 8, 4, 5, '#d8cfc0']]);
  icon('it_exit', [[-10, 0, 20, 3, '#55505c'], [-7, 3, 14, 3, '#6a6472'], [-4, 6, 8, 3, '#7f7987'], [-1, 9, 2, 14, '#d8cfc0']]);
}
