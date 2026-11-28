import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { defs, PROTOTYPE, t } from '../content';
import { activeInput } from '../game/GameScene';
import { DEFAULT_BINDINGS, type Action } from '../game/input';
import { hud } from '../store';
import { Icon } from './icons';
import { C } from './theme';

const KEYS = ['Q', 'E', 'R', 'F'];

function Orb({ value, max, label, colours, testId }: { value: number; max: number; label: string; colours: [string, string]; testId?: string }): JSX.Element {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="tw-orb" data-testid={testId} data-value={value}>
      <div className="fill" style={{ height: `${pct}%`, background: `linear-gradient(180deg, ${colours[0]} 0%, ${colours[1]} 100%)` }} />
      <div className="glass" />
      <div className="num"><span>{value}</span><small>{label}</small></div>
    </div>
  );
}

function Slot({ abilityId, keyLabel, frac, secs, affordable = true, small = false }: { abilityId: string; keyLabel: string; frac: number; secs: number; affordable?: boolean; small?: boolean }): JSX.Element {
  const a = defs.abilities[abilityId]!;
  const cooling = frac > 0.001;
  return (
    <div className={`tw-slot${small ? ' small' : ''}${!affordable || cooling ? ' locked' : ''}`} title={t(a.name)}>
      <Icon name={a.icon} />
      {cooling && <div style={{ position: 'absolute', inset: 0, background: `conic-gradient(rgba(0,0,0,0.78) ${frac * 360}deg, rgba(0,0,0,0) 0deg)` }} />}
      {cooling && secs >= 1 && <div className="cd">{Math.ceil(secs)}</div>}
      {a.cost > 0 && <div className="cost">{a.cost}</div>}
      <div className="key">{keyLabel}</div>
    </div>
  );
}

function Minimap({ compact, bare }: { compact: boolean; bare: boolean }): JSX.Element {
  const m = useSyncExternalStore(hud.subscribe, () => hud.get().minimap);
  const location = useSyncExternalStore(hud.subscribe, () => hud.get().location);
  const objective = useSyncExternalStore(hud.subscribe, () => hud.get().objective);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c || !m) return;
    const size = 168, s = (size - 16) / Math.max(m.w, m.h);
    const ox = (size - m.w * s) / 2, oy = (size - m.h * s) / 2;
    c.clearRect(0, 0, size, size);
    for (const r of m.rooms) {
      c.fillStyle = r.type === 'boss' ? 'rgba(163,40,45,0.85)' : r.state === 1 ? 'rgba(201,162,58,0.85)' : r.type === 'rest' ? 'rgba(125,150,200,0.8)' : 'rgba(170,160,150,0.55)';
      c.fillRect(ox + r.x * s, oy + r.y * s, r.w * s, r.h * s);
      c.strokeStyle = 'rgba(0,0,0,0.7)'; c.strokeRect(ox + r.x * s + 0.5, oy + r.y * s + 0.5, r.w * s, r.h * s);
    }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ox + m.px * s, oy + m.py * s, 2.6, 0, 6.3); c.fill();
    c.strokeStyle = C.goldHi; c.stroke();
  }, [m]);
  return (
    <div style={{ position: 'absolute', top: compact ? 8 : 14, right: compact ? 8 : 14, width: 184, textAlign: 'right', transform: compact ? 'scale(0.62)' : undefined, transformOrigin: 'top right' }}>
      <div className="tw-plate" style={{ padding: 7, transform: 'rotate(0deg)' }}>
        <canvas ref={ref} width={168} height={168} style={{ display: 'block', background: 'radial-gradient(circle, #1a1518 0%, #070607 100%)', transform: 'rotate(45deg) scale(0.68)', borderRadius: 2 }} />
      </div>
      {!bare && (<>
      <div className="tw-caps" style={{ fontSize: 11, marginTop: 8, color: C.goldHi, textShadow: '0 1px 3px #000' }}>{location}</div>
      <div style={{ marginTop: 10, borderRight: `2px solid ${C.blood}`, paddingRight: 9, textShadow: '0 1px 3px #000' }}>
        <div className="tw-caps" style={{ fontSize: 10, color: C.gold }}>{t(PROTOTYPE.objective.title)}</div>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: 13, marginTop: 3 }}>◆ {objective}</div>
      </div>
      </>)}
    </div>
  );
}

function BossBar({ top, wide, small }: { top: number; wide: boolean; small: boolean }): JSX.Element | null {
  const boss = useSyncExternalStore(hud.subscribe, () => hud.get().boss);
  if (!boss) return null;
  return (
    <div className="tw-fadein" style={{ position: 'absolute', left: '50%', top, width: wide ? '86vw' : 'min(680px, 52vw)', transform: 'translateX(-50%)', textAlign: 'center' }}>
      <div className="tw-caps" style={{ fontSize: small ? 10 : 15, textShadow: '0 2px 4px #000', marginBottom: small ? 3 : 6, whiteSpace: 'nowrap' }}>{boss.name}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className="tw-diamond on" />
        <div className="tw-bar" style={{ flex: 1 }}>
          <i data-testid="boss-hp" style={{ width: `${(boss.hp / boss.maxHp) * 100}%`, background: `linear-gradient(180deg, #c8363c 0%, ${C.blood} 45%, ${C.bloodDeep} 100%)` }} />
          {[60, 25].map((g) => <span key={g} style={{ position: 'absolute', left: `${g}%`, top: -3, bottom: -3, width: 1, background: C.goldHi, opacity: 0.8 }} />)}
        </div>
        <div className="tw-diamond on" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 6 }}>
        {[0, 1, 2].map((i) => <div key={i} className={`tw-diamond${i >= boss.phase ? ' on' : ''}`} />)}
        <div className="tw-bar" style={{ width: 180, height: 5 }}><i style={{ width: `${boss.staggered ? 100 : boss.poise * 100}%`, background: boss.staggered ? C.hush : '#9a9288', animation: boss.staggered ? 'tw-pulse 500ms infinite' : undefined }} /></div>
      </div>
    </div>
  );
}

function TouchControls(): JSX.Element {
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const press = (a: Action) => (e: React.PointerEvent) => { e.preventDefault(); if (activeInput) { activeInput.usingTouch = true; activeInput.press(DEFAULT_BINDINGS[a][0]!); } };
  const release = (a: Action) => () => activeInput?.release(DEFAULT_BINDINGS[a][0]!);
  const cls = defs.classes[PROTOTYPE.classId]!;
  const btn = (a: Action, abilityId: string | null, right: number, bottom: number, size = 58) => (
    <div key={a} className="tw-slot" onPointerDown={press(a)} onPointerUp={release(a)} onPointerCancel={release(a)} onPointerLeave={release(a)}
      style={{ position: 'absolute', right, bottom, width: size, height: size, borderRadius: '50%', pointerEvents: 'auto' }}>
      {abilityId ? <Icon name={defs.abilities[abilityId]!.icon} /> : <div className="cd" style={{ fontSize: 13 }}>G</div>}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 0, bottom: 0, width: '45%', height: '70%', pointerEvents: 'auto', touchAction: 'none' }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; setKnob({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); if (activeInput) activeInput.usingTouch = true; }}
        onPointerMove={(e) => { const s = stick.current; if (s && s.id === e.pointerId && activeInput) { const x = Math.max(-1, Math.min(1, (e.clientX - s.x) / 50)), y = Math.max(-1, Math.min(1, (e.clientY - s.y) / 50)); activeInput.stick = { x, y }; setKnob({ x: s.x, y: s.y, dx: x * 40, dy: y * 40 }); } }}
        onPointerUp={() => { stick.current = null; setKnob(null); if (activeInput) activeInput.stick = null; }}
        onPointerCancel={() => { stick.current = null; setKnob(null); if (activeInput) activeInput.stick = null; }} />
      {knob ? (
        <>
          <div style={{ position: 'fixed', left: knob.x - 52, top: knob.y - 52, width: 104, height: 104, borderRadius: '50%', border: `1px solid ${C.gold}`, background: 'rgba(0,0,0,0.35)' }} />
          <div style={{ position: 'fixed', left: knob.x + knob.dx - 24, top: knob.y + knob.dy - 24, width: 48, height: 48, borderRadius: '50%', background: 'rgba(216,207,192,0.5)', border: '1px solid #000' }} />
        </>
      ) : <div style={{ position: 'absolute', left: 46, bottom: 46, width: 104, height: 104, borderRadius: '50%', border: `1px dashed rgba(201,162,58,0.45)`, background: 'rgba(0,0,0,0.2)' }} />}
      {btn('attack', cls.basic, 22, 26, 78)}{btn('dodge', cls.dodge, 112, 18)}{btn('a1', cls.slots[0]!, 26, 116)}{btn('a2', cls.slots[1]!, 94, 92)}{btn('a3', cls.slots[2]!, 160, 66)}{btn('a4', cls.slots[3]!, 182, 6)}{btn('interact', null, 30, 186, 44)}
    </>
  );
}

export function Hud({ touch }: { touch: boolean }): JSX.Element {
  const s = useSyncExternalStore(hud.subscribe, hud.get);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => { const f = (): void => setSize({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const cls = defs.classes[PROTOTYPE.classId]!;
  const low = s.hp / s.maxHp < 0.3;
  const compact = touch || size.w < 900 || size.h < 520;
  const portrait = size.h > size.w;
  const orbs = (scale: number): JSX.Element => (
    <div style={{ display: 'flex', alignItems: 'flex-end', transform: `scale(${scale})`, transformOrigin: touch ? 'top left' : 'bottom center' }}>
      <div style={{ marginRight: touch ? 10 : -14, zIndex: 2 }}><Orb value={s.hp} max={s.maxHp} label={t('ui.life')} colours={['#d2404a', '#5a0e14']} testId="hp" /></div>
      {!touch && (
        <div className="tw-plate" style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '12px 30px 18px', marginBottom: 6 }}>
          <Slot abilityId={cls.basic} keyLabel={t('ui.lmb')} frac={0} secs={0} />
          <div style={{ width: 1, alignSelf: 'stretch', background: `linear-gradient(180deg, transparent, ${C.gold}, transparent)`, margin: '0 3px' }} />
          {cls.slots.map((id, i) => <Slot key={id} abilityId={id} keyLabel={KEYS[i]!} frac={s.cooldowns[i] ?? 0} secs={s.cooldownSecs[i] ?? 0} affordable={s.affordable[i]} />)}
          <div style={{ width: 1, alignSelf: 'stretch', background: `linear-gradient(180deg, transparent, ${C.gold}, transparent)`, margin: '0 3px' }} />
          <Slot abilityId={cls.dodge} keyLabel={t('ui.space')} frac={s.cooldowns[4] ?? 0} secs={s.cooldownSecs[4] ?? 0} />
        </div>
      )}
      <div style={{ marginLeft: touch ? 0 : -14, zIndex: 2 }}><Orb value={s.resource} max={s.resourceMax} label={t(cls.resource.name)} colours={['#f3d26a', '#6b4a12']} /></div>
    </div>
  );
  return (
    <div className="tw-root" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div className="tw-vignette" style={{ boxShadow: low ? `inset 0 0 140px rgba(163,40,45,0.55)` : undefined, transition: 'box-shadow 400ms' }} />
      {!touch && (
        <div style={{ position: 'absolute', left: 16, top: 14, textShadow: '0 1px 3px #000' }}>
          <div className="tw-caps" style={{ fontSize: 13 }}>{t(cls.characterName)}</div>
          <div className="tw-caps" style={{ fontSize: 9, color: C.gold, marginTop: 2 }}>{t(cls.name)}</div>
        </div>
      )}
      <Minimap compact={compact} bare={touch} />
      <BossBar top={touch && portrait ? 142 : compact ? 8 : 18} wide={touch && portrait} small={compact} />
      {s.toast && <div className="tw-caps tw-fadein" style={{ position: 'absolute', left: 0, right: 0, top: '30%', textAlign: 'center', fontSize: compact ? 12 : 15, textShadow: '0 2px 6px #000' }}>{s.toast}</div>}
      {s.prompt && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: touch ? '52%' : 168, textAlign: 'center' }}>
          <span className="tw-plate tw-caps" style={{ padding: '7px 16px', fontSize: 11, color: C.goldHi }}>{touch ? s.prompt.replace(/^G\s*—\s*/, '') : s.prompt}</span>
        </div>
      )}
      {s.statuses.length > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, ...(touch ? { top: portrait ? 196 : 78 } : { bottom: 132 }), display: 'flex', justifyContent: 'center', gap: 6 }}>
          {s.statuses.map((name, i) => <span key={i} className="tw-caps" style={{ fontSize: 9, padding: '3px 8px', background: 'rgba(0,0,0,0.7)', border: `1px solid ${C.ironHi}` }}>{name}</span>)}
        </div>
      )}
      {touch
        ? <div style={{ position: 'absolute', left: 8, top: 8 }}>{orbs(0.56)}</div>
        : <div style={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)' }}>{orbs(size.w < 900 ? Math.max(0.55, size.w / 900) : 1)}</div>}
      {touch && <TouchControls />}
      <div style={{ position: 'absolute', left: touch ? undefined : 14, right: touch ? 8 : undefined, bottom: 4, font: '9px Georgia, serif', opacity: 0.35 }}>{s.fps} fps</div>
    </div>
  );
}
