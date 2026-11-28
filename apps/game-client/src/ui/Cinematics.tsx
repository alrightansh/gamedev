import { useSyncExternalStore } from 'react';
import { t } from '../content';
import { activeInput } from '../game/GameScene';
import { cine, hud } from '../store';
import { C } from './theme';

/** Letterbox, title and name cards, narration, fades, subtitles and the death veil. Drawn above the game canvas. */
export function CinematicLayer({ touch = false }: { touch?: boolean }): JSX.Element {
  const c = useSyncExternalStore(cine.subscribe, cine.get);
  const subtitle = useSyncExternalStore(hud.subscribe, () => hud.get().subtitle);
  const dead = useSyncExternalStore(hud.subscribe, () => hud.get().dead);
  return (
    <div className="tw-root" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: c.fade }} />
      <div className="tw-letterbox" style={{ top: 0, transform: c.bars ? 'none' : 'translateY(-100%)' }} />
      <div className="tw-letterbox" style={{ bottom: 0, transform: c.bars ? 'none' : 'translateY(100%)' }} />
      {c.narration && (
        <div key={c.narration} className="tw-fadein" data-testid="narration" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 14vw', textAlign: 'center', fontFamily: 'Georgia, serif', fontSize: 'clamp(17px, 2.1vw, 26px)', lineHeight: 1.7, textShadow: '0 2px 8px #000', zIndex: 6 }}>{c.narration}</div>
      )}
      {c.card && (
        <div key={c.card.title} data-testid="card" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: c.card.upper ? 'flex-start' : 'center', paddingTop: c.card.upper ? '16vh' : 0, textAlign: 'center', zIndex: 6, textShadow: '0 3px 14px #000, 0 0 3px #000' }}>
          {c.card.kicker && <div className="tw-caps tw-fadein" style={{ fontSize: 'clamp(11px, 1.1vw, 15px)', color: C.goldHi }}>{c.card.kicker}</div>}
          <div className="tw-rule tw-fadein" />
          <div className="tw-caps tw-rise" style={{ fontSize: 'clamp(26px, 4vw, 54px)', letterSpacing: '0.16em' }}>{c.card.title}</div>
          <div className="tw-rule tw-fadein" />
          {c.card.sub && <div className="tw-fadein" style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 'clamp(12px, 1.2vw, 16px)', color: C.dim, animationDelay: '500ms' }}>{c.card.sub}</div>}
        </div>
      )}
      {subtitle && (
        <div key={subtitle.text} className="tw-fadein" style={{ position: 'absolute', left: touch ? '6%' : '14%', right: touch ? '6%' : '14%', ...(c.bars ? { bottom: '14vh' } : touch ? { top: window.innerHeight > window.innerWidth ? 214 : 96 } : { bottom: 176 }), textAlign: 'center', zIndex: 7, fontFamily: 'Georgia, serif', fontSize: touch ? 13 : 'clamp(14px, 1.35vw, 19px)', lineHeight: 1.5, textShadow: '0 2px 5px #000, 0 0 2px #000', whiteSpace: 'pre-line' }}>
          {subtitle.speaker && <div className="tw-caps" style={{ fontSize: 11, color: C.goldHi, marginBottom: 4 }}>{subtitle.speaker}</div>}
          <span style={{ background: 'rgba(0,0,0,0.5)', padding: '3px 10px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', fontStyle: subtitle.speaker ? 'normal' : 'italic' }}>{subtitle.text}</span>
        </div>
      )}
      {dead && (
        <div className="tw-fadein" data-testid="returned" style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(20,5,7,0.55) 0%, rgba(0,0,0,0.9) 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 8 }}>
          <div className="tw-caps tw-rise" style={{ fontSize: 'clamp(28px, 4.4vw, 60px)', color: C.blood, textShadow: '0 0 30px rgba(163,40,45,0.6)' }}>{t('ui.returned.title')}</div>
          <div className="tw-rule" />
          <div className="tw-fadein" style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', color: C.dim, animationDelay: '700ms' }}>{t('ui.died')}</div>
        </div>
      )}
      {c.skippable && (
        <div className="tw-caps" data-testid="skip" onPointerDown={(e) => { e.preventDefault(); activeInput?.press('Escape'); }}
          style={{ position: 'absolute', right: 14, bottom: '2.5vh', fontSize: 11, color: C.dim, zIndex: 9, pointerEvents: 'auto', padding: '10px 14px', cursor: 'pointer' }}>{t(touch ? 'cine.skip.touch' : 'cine.skip')}</div>
      )}
    </div>
  );
}
