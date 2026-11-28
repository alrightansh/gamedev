/** Original glyphs for the skill bar, keyed by the `icon` field of an ability definition. */
const stroke = { fill: 'none', stroke: '#e9dcc0', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const gold = { ...stroke, stroke: '#f0d070' };

const GLYPHS: Record<string, JSX.Element> = {
  sword: (<><path {...stroke} d="M30 6 L33 9 L16 26 L12 28 L14 24 Z" /><path {...gold} d="M10 22 L18 30 M9 31 L13 27" /></>),
  shield: (<><path {...stroke} d="M20 5 L32 9 V20 C32 28 26 33 20 36 C14 33 8 28 8 20 V9 Z" /><path {...gold} d="M20 11 V30 M13 18 H27" /></>),
  reproach: (<><path {...stroke} d="M8 12 L17 9 V24 C17 28 13 31 8 33" /><path {...gold} d="M20 20 H34 M28 13 L35 20 L28 27" /><path {...stroke} d="M22 9 L25 12 M22 31 L25 28" /></>),
  ward: (<><ellipse {...gold} cx="20" cy="27" rx="15" ry="6" /><path {...stroke} d="M20 27 V10 M20 10 C14 10 11 14 11 18 M20 10 C26 10 29 14 29 18 M20 16 C16 16 14 18 14 21 M20 16 C24 16 26 18 26 21" /></>),
  clause: (<><circle {...gold} cx="20" cy="20" r="14" /><path {...stroke} d="M11 14 H29 M11 20 H29 M11 26 H22" /><path {...stroke} d="M27 24 L32 31" /></>),
  dash: (<><path {...stroke} d="M14 8 L28 20 L14 32" /><path {...gold} d="M6 14 H14 M4 20 H16 M6 26 H14" /></>),
};

export function Icon({ name }: { name: string | undefined }): JSX.Element {
  return <svg viewBox="0 0 40 40" aria-hidden>{GLYPHS[name ?? ''] ?? <circle {...stroke} cx="20" cy="20" r="10" />}</svg>;
}
