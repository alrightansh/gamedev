import Phaser from 'phaser';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sextonArena } from '@tw/combat-engine/testing';
import { generateDungeon } from '@tw/dungeon-gen';
import { defs, PROTOTYPE, t } from './content';
import { GameScene, type SceneInit } from './game/GameScene';
import { signals } from './store';
import { Hud } from './ui/Hud';

type Screen = 'title' | 'intro' | 'game' | 'headboard' | 'end';
const params = new URLSearchParams(location.search);
const centre: React.CSSProperties = { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 };
const button: React.CSSProperties = { marginTop: 28, padding: '10px 34px', fontFamily: 'inherit', fontSize: 18, color: '#d8cfc0', background: '#1c171a', border: '1px solid #7a2227', cursor: 'pointer', letterSpacing: 2 };

function GameView({ seed }: { seed: number }): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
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
  return <div ref={ref} style={{ position: 'absolute', inset: 0 }} />;
}

export function App(): JSX.Element {
  const [screen, setScreen] = useState<Screen>(params.has('skip') ? 'game' : 'title');
  const [line, setLine] = useState(0);
  const [run, setRun] = useState(0);
  const seed = useMemo(() => Number(params.get('seed')) || (Math.floor(Math.random() * 1e9) ^ run) >>> 0, [run]);
  const touch = useMemo(() => 'ontouchstart' in window && matchMedia('(pointer: coarse)').matches, []);
  useEffect(() => { document.title = t('game.title'); }, []);
  useEffect(() => signals.on((s) => setScreen(s.type === 'headboard' ? 'headboard' : 'end')), []);

  const playing = screen === 'game' || screen === 'headboard';
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {playing && <GameView seed={seed} key={run} />}
      {screen === 'game' && <Hud touch={touch} />}
      {screen === 'title' && (
        <div style={centre}>
          <h1 data-testid="title" style={{ fontSize: 64, letterSpacing: 12, margin: 0, color: '#c9b89a', fontWeight: 400 }}>{t('game.title')}</h1>
          <div style={{ letterSpacing: 5, color: '#7a2227', marginTop: 6 }}>{t('game.subtitle')}</div>
          <button data-testid="start" style={button} onClick={() => { setLine(0); setScreen('intro'); }}>{t('ui.start')}</button>
          <div style={{ marginTop: 34, fontSize: 13, opacity: 0.7, maxWidth: 640, lineHeight: 1.6 }}>{t(touch ? 'ui.controls.touch' : 'ui.controls')}</div>
          <div style={{ marginTop: 10, fontSize: 11, opacity: 0.45 }}>{t('ui.prototype')}</div>
        </div>
      )}
      {screen === 'intro' && (
        <div style={{ ...centre, cursor: 'pointer' }} data-testid="intro" onClick={() => (line + 1 < PROTOTYPE.intro.length ? setLine(line + 1) : setScreen('game'))}>
          <div style={{ maxWidth: 620, fontSize: 21, lineHeight: 1.7 }}>{t(PROTOTYPE.intro[line]!)}</div>
          <div style={{ marginTop: 30, fontSize: 12, opacity: 0.5 }}>{t('ui.continue')}</div>
        </div>
      )}
      {screen === 'headboard' && (
        <div style={{ ...centre, background: 'rgba(5,4,6,0.86)', cursor: 'pointer' }} data-testid="headboard" onClick={() => setScreen('end')}>
          <div style={{ border: '1px solid #6b4a2b', background: '#1a1410', padding: '26px 44px', whiteSpace: 'pre-line', fontSize: 20, lineHeight: 1.8, letterSpacing: 2 }}>{t(PROTOTYPE.headboard)}</div>
          <div style={{ marginTop: 26, maxWidth: 560, fontStyle: 'italic', lineHeight: 1.6 }}>{t(PROTOTYPE.headboardReaction)}</div>
          <div style={{ marginTop: 26, fontSize: 12, opacity: 0.5 }}>{t('ui.continue')}</div>
        </div>
      )}
      {screen === 'end' && (
        <div style={centre} data-testid="end">
          <div style={{ letterSpacing: 4, color: '#7a2227', fontSize: 13 }}>{t('game.title')}</div>
          <h2 style={{ fontSize: 38, fontWeight: 400, letterSpacing: 4, margin: '10px 0' }}>{t('ui.end.title')}</h2>
          <div style={{ opacity: 0.75 }}>{t('ui.end.body')}</div>
          <div style={{ marginTop: 8, fontSize: 11, opacity: 0.45 }}>{t('ui.seed')} {seed}</div>
          <button style={button} onClick={() => { setRun(run + 1); setScreen('title'); }}>{t('ui.end.again')}</button>
        </div>
      )}
    </div>
  );
}
