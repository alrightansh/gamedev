import { useEffect, useMemo, useRef, useState } from 'react';
import { ANIM_ORDER, ANIMS, DIRS, SKINS, frameIndex, renderSheet, type Anim } from '../game/rig';
import { C, GLOBAL_CSS } from './theme';

// Screen-space names for the eight facings (row 0 faces world east, which is down-right on screen).
const DIR_LABELS = ['SE', 'S', 'SW', 'W', 'NW', 'N', 'NE', 'E'];
const SPEED: Record<Anim, number> = { idle: 220, battle: 200, run: 80, attack: 90 };
const SCALE = 3;

/** Animation sheet viewer (`?rig`): every skin, eight directions, each animation — for judging the rig. */
export function RigViewer(): JSX.Element {
  const [anim, setAnim] = useState<Anim>('run');
  const sheets = useMemo(() => SKINS.map((s) => ({ skin: s, sheet: renderSheet(s) })), []);
  const refs = useRef<(HTMLCanvasElement | null)[]>([]);
  useEffect(() => {
    let raf = 0;
    const draw = (time: number): void => {
      sheets.forEach(({ skin, sheet }, row) => {
        const cv = refs.current[row];
        const ctx = cv?.getContext('2d');
        if (!cv || !ctx) return;
        const [cw, ch] = skin.cell;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, cv.width, cv.height);
        const f = frameIndex(anim, Math.floor(time / SPEED[anim]) % ANIMS[anim]);
        for (let d = 0; d < DIRS; d++) {
          const x = d * cw + cw / 2, y = ch - 7;
          ctx.fillStyle = '#5f8f7a'; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 18, y); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y, 9, 4, 0, 0, 6.3); ctx.fill();
          ctx.drawImage(sheet, f * cw, d * ch, cw, ch, d * cw, 0, cw, ch);
        }
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [anim, sheets]);
  return (
    <div className="tw-root" style={{ position: 'absolute', inset: 0, overflow: 'auto', background: '#3b3f52', padding: 16, userSelect: 'none', touchAction: 'pan-x pan-y' }}>
      <style>{GLOBAL_CSS}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <div className="tw-caps" style={{ fontSize: 14, color: C.goldHi, marginRight: 'auto' }}>8-direction isometric rig</div>
        {ANIM_ORDER.map((a) => (
          <button key={a} data-testid={`anim-${a}`} onClick={() => setAnim(a)} className="tw-caps" style={{ font: 'inherit', fontSize: 11, padding: '6px 12px', cursor: 'pointer', color: a === anim ? '#111' : C.bone, background: a === anim ? C.goldHi : '#2a2d3a', border: '1px solid #111' }}>{a}</button>
        ))}
      </div>
      {sheets.map(({ skin }, row) => (
        <div key={skin.key} style={{ marginBottom: 10 }}>
          <div className="tw-caps" style={{ fontSize: 10, color: C.bone, opacity: 0.8 }}>{skin.key.replace('_', ' ')}</div>
          <canvas ref={(el) => { refs.current[row] = el; }} data-testid={`rig-${skin.key}`} width={skin.cell[0] * DIRS} height={skin.cell[1]}
            style={{ width: skin.cell[0] * DIRS * SCALE, height: skin.cell[1] * SCALE, imageRendering: 'pixelated', background: '#454a5c', display: 'block' }} />
          {row === 0 && <div style={{ display: 'flex', width: skin.cell[0] * DIRS * SCALE }}>{DIR_LABELS.map((l) => <div key={l} className="tw-caps" style={{ flex: 1, textAlign: 'center', fontSize: 9, opacity: 0.6 }}>{l}</div>)}</div>}
        </div>
      ))}
    </div>
  );
}
