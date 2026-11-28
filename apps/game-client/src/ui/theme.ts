/** Shared look for all out-of-game and HUD interface. Original to this project. */
export const FONT = `'Cinzel', 'Trajan Pro', 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif`;
export const C = { bone: '#d8cfc0', dim: '#8f8577', gold: '#c9a23a', goldHi: '#f0d070', blood: '#a3282d', bloodDeep: '#4d0f14', iron: '#2a2529', ironHi: '#5a5058', ink: '#0b0a0d', hush: '#9db8ff' };

export const GLOBAL_CSS = `
.tw-root { font-family: ${FONT}; color: ${C.bone}; }
.tw-caps { text-transform: uppercase; letter-spacing: 0.22em; }
.tw-plate { background: linear-gradient(180deg, #2f292d 0%, #1b171a 55%, #110e10 100%); border: 1px solid #000; box-shadow: inset 0 1px 0 rgba(255,255,255,0.09), inset 0 0 0 1px rgba(201,162,58,0.22), 0 4px 18px rgba(0,0,0,0.75); }
.tw-slot { position: relative; width: 54px; height: 54px; background: radial-gradient(circle at 50% 35%, #2b2428 0%, #141113 70%); border: 1px solid #000; box-shadow: inset 0 0 0 1px rgba(201,162,58,0.35), inset 0 0 10px rgba(0,0,0,0.9); }
.tw-slot.small { width: 44px; height: 44px; }
.tw-slot svg { position: absolute; inset: 7px; width: calc(100% - 14px); height: calc(100% - 14px); }
.tw-slot .key { position: absolute; left: 50%; bottom: -9px; transform: translateX(-50%); font: 600 9px/1 ${FONT}; letter-spacing: 0.08em; padding: 2px 5px; background: #0b0a0d; border: 1px solid rgba(201,162,58,0.5); color: ${C.goldHi}; white-space: nowrap; }
.tw-slot .cost { position: absolute; right: 3px; top: 2px; font: 600 10px/1 Georgia, serif; color: ${C.goldHi}; text-shadow: 0 1px 2px #000; }
.tw-slot .cd { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font: 700 17px/1 Georgia, serif; color: #fff; text-shadow: 0 1px 3px #000; }
.tw-slot.locked svg { opacity: 0.3; filter: grayscale(1); }
.tw-orb { position: relative; width: 118px; height: 118px; border-radius: 50%; background: radial-gradient(circle at 50% 40%, #1b1518 0%, #060506 75%); box-shadow: 0 0 0 2px #000, 0 0 0 5px #3a3136, 0 0 0 6px rgba(201,162,58,0.55), 0 0 0 8px #000, 0 8px 24px rgba(0,0,0,0.8); overflow: hidden; }
.tw-orb .fill { position: absolute; left: 0; right: 0; bottom: 0; transition: height 160ms linear; }
.tw-orb .fill::before { content: ''; position: absolute; left: -10%; right: -10%; top: -5px; height: 10px; border-radius: 50%; background: rgba(255,255,255,0.22); animation: tw-slosh 3.2s ease-in-out infinite; }
.tw-orb .glass { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 32% 24%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.05) 22%, rgba(0,0,0,0) 45%), radial-gradient(circle at 50% 110%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 55%); box-shadow: inset 0 0 18px rgba(0,0,0,0.85); }
.tw-orb .num { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; font: 600 15px/1.1 Georgia, serif; text-shadow: 0 1px 3px #000, 0 0 6px #000; }
.tw-orb .num small { font: 600 9px/1 ${FONT}; letter-spacing: 0.2em; text-transform: uppercase; opacity: 0.8; margin-top: 3px; }
.tw-bar { position: relative; height: 16px; background: #0a0809; border: 1px solid #000; box-shadow: inset 0 0 0 1px rgba(201,162,58,0.4), 0 2px 10px rgba(0,0,0,0.8); }
.tw-bar > i { position: absolute; left: 0; top: 0; bottom: 0; display: block; transition: width 140ms linear; }
.tw-diamond { width: 9px; height: 9px; transform: rotate(45deg); border: 1px solid ${C.gold}; background: #0b0a0d; }
.tw-diamond.on { background: ${C.blood}; box-shadow: 0 0 6px ${C.blood}; }
.tw-btn { margin-top: 30px; padding: 12px 46px; font: 600 16px/1 ${FONT}; letter-spacing: 0.3em; text-transform: uppercase; color: ${C.bone}; background: linear-gradient(180deg, #2a1d1f, #120c0d); border: 1px solid #000; box-shadow: inset 0 0 0 1px rgba(201,162,58,0.45), 0 6px 24px rgba(0,0,0,0.8); cursor: pointer; transition: all 160ms; }
.tw-btn:hover { color: #fff; box-shadow: inset 0 0 0 1px ${C.goldHi}, 0 0 26px rgba(163,40,45,0.55); }
.tw-fadein { animation: tw-fade 900ms ease both; }
.tw-rise { animation: tw-rise 1100ms cubic-bezier(.2,.7,.2,1) both; }
.tw-rule { height: 1px; width: 260px; margin: 12px auto; background: linear-gradient(90deg, transparent, ${C.gold}, transparent); }
.tw-letterbox { position: absolute; left: 0; right: 0; height: 12vh; background: #000; transition: transform 700ms cubic-bezier(.6,0,.2,1); z-index: 5; }
.tw-vignette { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.62) 100%); }
.tw-carve > span { display: block; opacity: 0; animation: tw-fade 1200ms ease forwards; }
@keyframes tw-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes tw-rise { from { opacity: 0; transform: translateY(14px); letter-spacing: 0.5em; } to { opacity: 1; transform: none; } }
@keyframes tw-slosh { 0%,100% { transform: translateX(-3%) scaleY(1); } 50% { transform: translateX(3%) scaleY(0.6); } }
@keyframes tw-embers { from { background-position: 0 0, 0 0; } to { background-position: 0 -600px, 0 -900px; } }
@keyframes tw-pulse { 0%,100% { opacity: 0.55; } 50% { opacity: 1; } }
`;
