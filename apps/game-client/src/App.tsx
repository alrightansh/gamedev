import Phaser from 'phaser';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { sextonArena } from '@tw/combat-engine/testing';
import { generateDungeon } from '@tw/dungeon-gen';
import { defs, PROTOTYPE, t } from './content';
import { GameScene, type SceneInit } from './game/GameScene';
import { cine, hud, signals } from './store';
import { CinematicLayer } from './ui/Cinematics';
import { Hud } from './ui/Hud';
import { C, GLOBAL_CSS } from './ui/theme';

const screen_ = window.screen;
type Screen = 'title' | 'game' | 'headboard' | 'end';
const params = new URLSearchParams(location.search);
const full: React.CSSProperties = { position: 'absolute', inset: 0 };
const centre: React.CSSProperties = { ...full, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 };
const backdrop: React.CSSProperties = {
  ...full,
  background: `radial-gradient(ellipse at 50% 120%, rgba(163,40,45,0.42) 0%, rgba(40,12,16,0.5) 30%, ${C.ink} 68%)`,
};
const embers: React.CSSProperties = {
  ...full, opacity: 0.55, animation: 'tw-embers 60s linear infinite',
  backgroundImage: 'radial-gradient(1.5px 1.5px at 20px 80px, #f0d070 50%, transparent 51%), radial-gradient(1px 1px at 140px 220px, #d9b24a 50%, transparent 51%)',
  backgroundSize: '260px 600px, 340px 900px',
};

function GameView({ seed, dimmed }: { seed: number; dimmed: boolean }): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const dead = useSyncExternalStore(hud.subscribe, () => hud.get().dead);
  useEffect(() => {
    // ?arena=boss starts in the boss arena (development and automated tests).
    const layout = params.get('arena') === 'boss' ? sextonArena() : generateDungeon(defs, PROTOTYPE.dungeonId, seed);
    const init: SceneInit = { layout, seed, classId: PROTOTYPE.classId };
    const game = new Phaser.Game({
      type: Phaser.AUTO, parent: ref.current!, backgroundColor: '#0b0a0d', pixelArt: true, roundPixels: true,
      scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
      audio: { noAudio: true }, banner: false,
    });
    game.scene.add('game', GameScene, true, init);
    return () => game.destroy(true);
  }, [seed]);
  return <div ref={ref} style={{ ...full, filter: dead ? 'grayscale(1) brightness(0.6)' : dimmed ? 'brightness(0.35) blur(2px)' : 'none', transition: 'filter 900ms' }} />;
}

function Title({ onStart, touch }: { onStart: () => void; touch: boolean }): JSX.Element {
  return (
    <div style={full}>
      <div style={backdrop} /><div style={embers} /><div className="tw-vignette" />
      <div style={centre}>
        <div className="tw-caps tw-fadein" style={{ fontSize: 12, color: C.gold, letterSpacing: '0.5em' }}>{t('game.subtitle')}</div>
        <div className="tw-rule tw-fadein" style={{ width: 380 }} />
        <h1 data-testid="title" className="tw-rise" style={{ fontSize: 'clamp(46px, 9vw, 118px)', letterSpacing: '0.2em', margin: 0, fontWeight: 400, color: '#e6dccb', textShadow: '0 0 40px rgba(163,40,45,0.55), 0 4px 0 #000' }}>{t('game.title')}</h1>
        <div className="tw-rule tw-fadein" style={{ width: 380 }} />
        <button data-testid="start" className="tw-btn tw-fadein" style={{ animationDelay: '600ms' }} onClick={onStart}>{t('ui.start')}</button>
        <div className="tw-fadein" style={{ marginTop: 40, fontFamily: 'Georgia, serif', fontSize: 13, color: C.dim, maxWidth: 720, lineHeight: 1.7, animationDelay: '900ms' }}>{t(touch ? 'ui.controls.touch' : 'ui.controls')}</div>
        <div style={{ position: 'absolute', bottom: 14, font: '11px Georgia, serif', opacity: 0.4 }}>{t('ui.prototype')}</div>
      </div>
    </div>
  );
}

export function App(): JSX.Element {
  const [screen, setScreen] = useState<Screen>(params.has('skip') ? 'game' : 'title');
  const [run, setRun] = useState(0);
  const seed = useMemo(() => Number(params.get('seed')) || (Math.floor(Math.random() * 1e9) ^ run) >>> 0, [run]);
  const touch = useMemo(() => params.has('touch') || matchMedia('(pointer: coarse)').matches, []);
  const bars = useSyncExternalStore(cine.subscribe, () => cine.get().bars);
  useEffect(() => { document.title = t('game.title'); }, []);
  useEffect(() => signals.on((s) => setScreen(s.type === 'headboard' ? 'headboard' : 'end')), []);

  const playing = screen === 'game' || screen === 'headboard';
  const lines = t(PROTOTYPE.headboard).split('\n');
  return (
    <div className="tw-root" style={full}>
      <style>{GLOBAL_CSS}</style>
      {playing && <GameView seed={seed} key={run} dimmed={screen === 'headboard'} />}
      {screen === 'game' && <div style={{ ...full, opacity: bars ? 0 : 1, transition: 'opacity 500ms', pointerEvents: 'none' }}><Hud touch={touch} /></div>}
      {screen === 'game' && <CinematicLayer touch={touch} />}
      {screen === 'title' && <Title touch={touch} onStart={() => {
        // On phones, go fullscreen and prefer landscape where the browser allows it. Both are best-effort.
        if (touch) {
          try { void document.documentElement.requestFullscreen?.().then(() => (screen_ as unknown as { orientation?: { lock?: (o: string) => Promise<void> } }).orientation?.lock?.('landscape')).catch(() => undefined); } catch { /* not supported */ }
        }
        setScreen('game');
      }} />}
      {screen === 'headboard' && (
        <div style={{ ...centre, cursor: 'pointer' }} data-testid="headboard" onClick={() => setScreen('end')}>
          <div className="tw-letterbox" style={{ top: 0 }} /><div className="tw-letterbox" style={{ bottom: 0 }} />
          <div className="tw-plate tw-fadein" style={{ padding: '34px 60px', background: 'linear-gradient(180deg, #2a2019, #120d0a)' }}>
            <div className="tw-carve">
              {lines.map((l, i) => <span key={i} className={i < 2 ? 'tw-caps' : undefined} style={{ animationDelay: `${600 + i * 1300}ms`, fontSize: i === 0 ? 26 : i === 2 ? 19 : 15, fontStyle: i === 2 ? 'italic' : 'normal', fontFamily: i >= 2 ? 'Georgia, serif' : undefined, color: i === 2 ? C.goldHi : C.bone, margin: '10px 0' }}>{l}</span>)}
            </div>
          </div>
          <div className="tw-fadein" style={{ marginTop: 30, maxWidth: 600, fontFamily: 'Georgia, serif', fontStyle: 'italic', lineHeight: 1.7, animationDelay: `${900 + lines.length * 1300}ms` }}>{t(PROTOTYPE.headboardReaction)}</div>
          <div className="tw-caps tw-fadein" style={{ marginTop: 28, fontSize: 10, color: C.dim, animationDelay: `${2200 + lines.length * 1300}ms` }}>{t('ui.headboard.hint')}</div>
        </div>
      )}
      {screen === 'end' && (
        <div style={full} data-testid="end">
          <div style={backdrop} /><div style={embers} /><div className="tw-vignette" />
          <div style={centre}>
            <div className="tw-caps tw-fadein" style={{ fontSize: 12, color: C.gold }}>{t(PROTOTYPE.chapter.kicker)}</div>
            <div className="tw-rule" />
            <h2 className="tw-caps tw-rise" style={{ fontSize: 'clamp(26px, 4.4vw, 56px)', fontWeight: 400, margin: 0 }}>{t('ui.end.title')}</h2>
            <div className="tw-rule" />
            <div className="tw-fadein" style={{ fontFamily: 'Georgia, serif', color: C.dim, animationDelay: '800ms' }}>{t('ui.end.body')}</div>
            <div style={{ marginTop: 8, font: '11px Georgia, serif', opacity: 0.4 }}>{t('ui.seed')} {seed}</div>
            <button className="tw-btn" onClick={() => { setRun(run + 1); setScreen('title'); }}>{t('ui.end.again')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
