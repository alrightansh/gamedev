import type Phaser from 'phaser';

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

  figure(scene, 'warden', 28, 40, [
    [-6, 0, 5, 12, '#2a2d3a'], [1, 0, 5, 12, '#2a2d3a'], [-7, 12, 14, 13, '#5d6f8f'], [-7, 12, 14, 3, '#3b4660'], [-2, 14, 4, 9, '#c9b26a'],
    [-5, 25, 10, 9, '#9aa3b5'], [-5, 29, 10, 2, '#1b1d26'], [-3, 34, 6, 3, '#7b8496'],
    [-13, 9, 7, 15, '#6b4a2b'], [-12, 11, 5, 11, '#8a6238'], [-10, 15, 2, 3, '#c9b26a'], [8, 10, 2, 22, '#d5dbe6'], [7, 20, 4, 2, '#8a6238'],
  ]);
  figure(scene, 'prickling', 18, 20, [
    [-5, 0, 3, 6, '#3a2a22'], [2, 0, 3, 6, '#3a2a22'], [-6, 6, 12, 8, '#55402f'], [-4, 13, 8, 5, '#6b5a45'], [-3, 15, 2, 2, '#e0b84a'], [1, 15, 2, 2, '#e0b84a'],
    [-8, 9, 2, 4, '#a3282d'], [6, 10, 2, 5, '#a3282d'], [-2, 18, 2, 2, '#a3282d'], [2, 17, 2, 3, '#4c7a35'],
  ]);
  figure(scene, 'thornhusk', 32, 42, [
    [-9, 0, 7, 12, '#2f2219'], [2, 0, 7, 12, '#2f2219'], [-12, 12, 24, 18, '#4a3526'], [-10, 14, 20, 3, '#33241a'], [-7, 30, 14, 8, '#5b4433'],
    [-4, 33, 3, 2, '#f0c24f'], [2, 33, 3, 2, '#f0c24f'], [-15, 14, 4, 14, '#3d2b1f'], [11, 14, 4, 14, '#3d2b1f'],
    [-14, 28, 3, 6, '#a3282d'], [12, 27, 3, 7, '#a3282d'], [-3, 38, 3, 4, '#a3282d'], [4, 37, 2, 4, '#4c7a35'], [-8, 20, 3, 3, '#4c7a35'],
  ]);
  figure(scene, 'briar_hound', 34, 20, [
    [-12, 0, 3, 7, '#30231b'], [-6, 0, 3, 7, '#30231b'], [5, 0, 3, 7, '#30231b'], [10, 0, 3, 7, '#30231b'],
    [-13, 7, 26, 7, '#4f3a2a'], [9, 10, 8, 7, '#5f4835'], [14, 12, 2, 2, '#f0c24f'], [15, 8, 3, 2, '#d9d0c0'],
    [-8, 14, 2, 4, '#a3282d'], [-2, 14, 2, 5, '#a3282d'], [4, 14, 2, 3, '#a3282d'], [-16, 9, 4, 2, '#4f3a2a'],
  ]);
  figure(scene, 'tithe_bearer', 24, 40, [
    [-7, 0, 14, 24, '#4b2f3a'], [-8, 0, 16, 4, '#38212a'], [-6, 24, 12, 6, '#5a3946'], [-5, 30, 10, 7, '#2a1820'], [-3, 32, 6, 3, '#c9b89a'],
    [8, 14, 2, 14, '#7a6a4a'], [6, 8, 6, 6, '#b08a2e'], [7, 9, 4, 4, '#ffe08a'], [-10, 12, 3, 10, '#4b2f3a'], [-2, 10, 4, 10, '#6b1f26'],
  ]);
  figure(scene, 'sexton', 44, 60, [
    [-10, 0, 8, 14, '#2a2119'], [2, 0, 8, 14, '#2a2119'], [-14, 14, 28, 24, '#5a4630'], [-14, 14, 28, 4, '#3d2f20'], [-3, 16, 6, 18, '#7a6a4a'],
    [-9, 38, 18, 10, '#6a553c'], [-7, 48, 14, 9, '#b9a58a'], [-7, 53, 14, 4, '#4a3a28'], [-4, 50, 3, 2, '#e9c458'], [2, 50, 3, 2, '#e9c458'],
    [-19, 16, 5, 20, '#4a3a28'], [14, 16, 5, 20, '#4a3a28'], [17, 4, 3, 44, '#6b4a2b'], [14, 44, 9, 12, '#8d949c'], [15, 54, 7, 3, '#aeb5bd'],
    [-18, 36, 6, 5, '#a3282d'], [12, 38, 5, 4, '#a3282d'], [-12, 44, 4, 5, '#4c7a35'], [8, 46, 3, 5, '#4c7a35'], [-20, 22, 4, 6, '#b08a2e'],
  ]);

  const icon = (key: string, parts: Part[]) => figure(scene, key, 24, 28, parts);
  icon('it_lore', [[-7, 0, 14, 18, '#6f6a78'], [-5, 3, 10, 12, '#8d8796'], [-3, 6, 6, 1, '#2a2730'], [-3, 9, 6, 1, '#2a2730'], [-3, 12, 4, 1, '#2a2730']]);
  icon('it_treasure', [[-9, 0, 18, 10, '#6b4a2b'], [-9, 8, 18, 4, '#8a6238'], [-9, 4, 18, 2, '#c9a23a'], [-1, 5, 2, 4, '#f0d070']]);
  icon('it_waystone', [[-2, 0, 4, 18, '#55505c'], [-5, 18, 10, 8, '#3a3540'], [-3, 19, 6, 6, '#ffd97a'], [-1, 21, 2, 3, '#fff6d0']]);
  icon('it_headboard', [[-1, 0, 3, 16, '#5a4630'], [-7, 12, 14, 9, '#7a6244'], [-5, 14, 10, 1, '#2a2119'], [-5, 17, 7, 1, '#2a2119'], [5, 8, 4, 5, '#d8cfc0']]);
  icon('it_exit', [[-10, 0, 20, 3, '#55505c'], [-7, 3, 14, 3, '#6a6472'], [-4, 6, 8, 3, '#7f7987'], [-1, 9, 2, 14, '#d8cfc0']]);
}
