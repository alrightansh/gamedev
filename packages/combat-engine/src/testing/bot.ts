import { FP, dist, norm, toFp } from '../fixed';
import type { Sim } from '../sim';
import { BTN, type Intent } from '../types';

export interface BotOptions { evade: boolean; attack: boolean; abilities?: boolean }

/** A scripted player. With `evade` it reads telegraphs the way a careful human would; without, it only attacks. */
export function botIntent(sim: Sim, opts: BotOptions, slot = 0): Intent {
  const me = sim.player(slot);
  const s = sim.state;
  const out: Intent = { mx: 0, my: 0, ax: 0, ay: 0, buttons: 0 };
  if (!me || me.respawnAt) return out;
  const t = s.tick;
  const foes = s.actors.filter((a) => a.kind === 'enemy' && !a.dead && a.hp > 0 && t >= a.untargetableUntil);
  const adds = foes.filter((a) => !a.boss);
  const pool = adds.length ? adds : foes;
  let target = pool[0];
  for (const f of pool) if (dist(f.x - me.x, f.y - me.y) < dist(target!.x - me.x, target!.y - me.y)) target = f;

  let steerX = 0, steerY = 0;
  if (opts.evade) {
    let ex = 0, ey = 0, soonest = Infinity, bossSoonest = Infinity;
    const bossCasting = s.pendings.some((p) => p.team !== me.team && sim.actor(p.owner)?.boss);
    for (const p of s.pendings) {
      if (p.team === me.team || t < p.show) continue;
      if (!sim.inShape(p, me.x, me.y, me.r + toFp(0.45))) continue;
      soonest = Math.min(soonest, p.fire - t);
      if (sim.actor(p.owner)?.boss) bossSoonest = Math.min(bossSoonest, p.fire - t);
      if (p.kind === 'rect') {
        const side = (me.x - p.x) * p.dy - (me.y - p.y) * p.dx >= 0 ? 1 : -1;
        ex += p.dy * side; ey += -p.dx * side;
      } else {
        const [ax, ay] = norm(me.x - p.x, me.y - p.y);
        ex += ax || p.dx; ey += ay || p.dy;
      }
    }
    for (const pr of s.projectiles) {
      if (pr.team === me.team || dist(me.x - pr.x, me.y - pr.y) > toFp(3)) continue;
      ex += pr.vy; ey += -pr.vx; soonest = Math.min(soonest, 10);
    }
    for (const z of s.zones) {
      if (z.team === me.team) continue;
      const d = dist(me.x - z.x, me.y - z.y);
      const [ax, ay] = norm(me.x - z.x, me.y - z.y);
      if (d < toFp(1.0) + me.r) { ex += ax * 2; ey += ay * 2; soonest = Math.min(soonest, 14); }
      else if (d < toFp(2.2)) { steerX += ax; steerY += ay; }
    }
    // Keep attacking while there is time; step out late; spend the dodge on what cannot be walked out of.
    if ((ex || ey) && soonest <= 14) {
      // Stop committing to swings well before impact, then step out.
      if (soonest <= 14) { out.mx = ex; out.my = ey; }
      if (target) { out.ax = target.x - me.x; out.ay = target.y - me.y; }
      if ((bossSoonest <= 4 || (soonest <= 2 && !bossCasting)) && !me.dash && t % 2 === 0) out.buttons |= BTN.DODGE;
      return out;
    }
  }
  if (!target) return out;
  const dx = target.x - me.x, dy = target.y - me.y;
  const d = dist(dx, dy);
  out.ax = dx; out.ay = dy;
  if (d > me.r + target.r + toFp(0.9)) { const [nx, ny] = norm(dx, dy); out.mx = nx + steerX; out.my = ny + steerY; }
  else if (opts.attack && t % 2 === 0) {
    out.buttons |= BTN.ATTACK;
    if (opts.abilities && t % 4 === 0) out.buttons |= BTN.A2;
  }
  return out;
}

export const tilesBetween = (ax: number, ay: number, bx: number, by: number): number => dist(bx - ax, by - ay) / FP;
