import { useEffect, useRef, useSyncExternalStore } from 'react';
import { defs, PROTOTYPE, t } from '../content';
import { activeInput } from '../game/GameScene';
import { DEFAULT_BINDINGS, type Action } from '../game/input';
import { hud } from '../store';

const bar = (pct: number, colour: string, h = 10): React.CSSProperties => ({ width: `${Math.max(0, Math.min(100, pct))}%`, height: h, background: colour, transition: 'width 120ms linear' });
const frame: React.CSSProperties = { background: 'rgba(0,0,0,0.6)', border: '1px solid #4a4038', padding: 1 };
const KEYS = ['Q', 'E', 'R', 'F'];

function Minimap(): JSX.Element | null {
  const m = useSyncExternalStore(hud.subscribe, () => hud.get().minimap);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c || !m) return;
    const s = 132 / Math.max(m.w, m.h);
    c.clearRect(0, 0, 140, 140);
    for (const r of m.rooms) {
      c.fillStyle = r.type === 'boss' ? '#7a2227' : r.state === 1 ? '#8a6a2a' : r.type === 'rest' ? '#4a5a7a' : '#5a5360';
      c.fillRect(4 + r.x * s, 4 + r.y * s, r.w * s, r.h * s);
    }
    c.fillStyle = '#fff'; c.fillRect(4 + m.px * s - 1.5, 4 + m.py * s - 1.5, 3, 3);
  }, [m]);
  return <canvas ref={ref} width={140} height={140} style={{ position: 'absolute', top: 10, right: 10, ...frame, opacity: 0.85 }} />;
}

function TouchControls(): JSX.Element {
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const press = (a: Action) => (e: React.PointerEvent) => { e.preventDefault(); if (activeInput) { activeInput.usingTouch = true; activeInput.press(DEFAULT_BINDINGS[a][0]!); } };
  const release = (a: Action) => () => activeInput?.release(DEFAULT_BINDINGS[a][0]!);
  const btn = (a: Action, label: string, right: number, bottom: number, size = 54) => (
    <div key={a} onPointerDown={press(a)} onPointerUp={release(a)} onPointerCancel={release(a)} onPointerLeave={release(a)}
      style={{ position: 'absolute', right, bottom, width: size, height: size, borderRadius: size, ...frame, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, pointerEvents: 'auto' }}>{label}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 0, bottom: 0, width: '40%', height: '55%', pointerEvents: 'auto' }}
        onPointerDown={(e) => { stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (activeInput) activeInput.usingTouch = true; }}
        onPointerMove={(e) => { const s = stick.current; if (s && s.id === e.pointerId && activeInput) activeInput.stick = { x: Math.max(-1, Math.min(1, (e.clientX - s.x) / 50)), y: Math.max(-1, Math.min(1, (e.clientY - s.y) / 50)) }; }}
        onPointerUp={() => { stick.current = null; if (activeInput) activeInput.stick = null; }}
        onPointerCancel={() => { stick.current = null; if (activeInput) activeInput.stick = null; }} />
      {btn('attack', '⚔', 20, 24, 70)}{btn('dodge', '↯', 100, 16)}{btn('a1', KEYS[0]!, 24, 104)}{btn('a2', KEYS[1]!, 86, 84)}{btn('a3', KEYS[2]!, 148, 64)}{btn('a4', KEYS[3]!, 164, 8)}{btn('interact', 'G', 24, 168, 44)}
    </>
  );
}

export function Hud({ touch }: { touch: boolean }): JSX.Element {
  const s = useSyncExternalStore(hud.subscribe, hud.get);
  const cls = defs.classes[PROTOTYPE.classId]!;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', fontSize: 14 }}>
      <div style={{ position: 'absolute', left: 12, top: 10, width: 240 }}>
        <div style={{ marginBottom: 3, textShadow: '0 1px 2px #000' }}>{t(cls.characterName)}</div>
        <div style={frame}><div data-testid="hp" data-hp={s.hp} style={bar((s.hp / s.maxHp) * 100, '#a3282d')} /></div>
        <div style={{ ...frame, marginTop: 3 }}><div style={bar((s.resource / s.resourceMax) * 100, '#c9a23a', 6)} /></div>
        <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>{t(cls.resource.name)} {s.resource} · {s.statuses.join(' · ')}</div>
      </div>
      <Minimap />
      {s.boss && (
        <div style={{ position: 'absolute', left: '20%', right: '20%', top: 14, textAlign: 'center' }}>
          <div style={{ textShadow: '0 1px 3px #000', marginBottom: 3, letterSpacing: 1 }}>{s.boss.name}</div>
          <div style={frame}><div data-testid="boss-hp" style={bar((s.boss.hp / s.boss.maxHp) * 100, '#7a2227', 12)} /></div>
          <div style={{ ...frame, marginTop: 2, width: '40%', marginLeft: '30%' }}><div style={bar(s.boss.staggered ? 100 : s.boss.poise * 100, s.boss.staggered ? '#9db8ff' : '#8d949c', 3)} /></div>
        </div>
      )}
      {s.subtitle && (
        <div style={{ position: 'absolute', left: '12%', right: '12%', bottom: 118, textAlign: 'center', background: 'rgba(0,0,0,0.66)', padding: '8px 14px', lineHeight: 1.4, whiteSpace: 'pre-line' }}>
          {s.subtitle.speaker && <div style={{ color: '#c9a23a', fontSize: 12, marginBottom: 2 }}>{s.subtitle.speaker}</div>}
          <span style={{ fontStyle: s.subtitle.speaker ? 'normal' : 'italic' }}>{s.subtitle.text}</span>
        </div>
      )}
      {s.toast && <div style={{ position: 'absolute', left: 0, right: 0, top: '22%', textAlign: 'center', textShadow: '0 1px 3px #000', letterSpacing: 1 }}>{s.toast}</div>}
      {s.prompt && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 86, textAlign: 'center', color: '#f0d070', textShadow: '0 1px 3px #000' }}>{s.prompt}</div>}
      {!touch && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, display: 'flex', justifyContent: 'center', gap: 8 }}>
          {cls.slots.map((id, i) => (
            <div key={id} title={t(defs.abilities[id]!.name)} style={{ ...frame, width: 132, padding: '4px 6px', opacity: s.affordable[i] ? 1 : 0.45, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(s.cooldowns[i] ?? 0) * 100}%`, background: 'rgba(160,160,180,0.35)' }} />
              <span style={{ color: '#f0d070', marginRight: 6 }}>{KEYS[i]}</span><span style={{ fontSize: 12 }}>{t(defs.abilities[id]!.name)}</span>
              {defs.abilities[id]!.cost > 0 && <span style={{ float: 'right', fontSize: 11, color: '#c9a23a' }}>{defs.abilities[id]!.cost}</span>}
            </div>
          ))}
          <div style={{ ...frame, width: 70, padding: '4px 6px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(s.cooldowns[4] ?? 0) * 100}%`, background: 'rgba(160,160,180,0.35)' }} />
            <span style={{ color: '#f0d070', marginRight: 6 }}>␣</span><span style={{ fontSize: 12 }}>{t(defs.abilities[cls.dodge]!.name)}</span>
          </div>
        </div>
      )}
      {touch && <TouchControls />}
      <div style={{ position: 'absolute', left: 12, bottom: 4, fontSize: 10, opacity: 0.5 }}>{t('ui.prototype')} · {s.fps} fps</div>
    </div>
  );
}
