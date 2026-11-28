import { parseContent, type Definitions, type RawContent } from '@tw/game-definitions';

// Content is authored as JSON under /content and bundled at build time. Nothing here names a specific entity.
const files = import.meta.glob('../../../content/**/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

function load(): Definitions {
  const raw: RawContent = { abilities: [], statuses: [], zones: [], enemies: [], classes: [], rooms: [], encounters: [], dungeons: [], strings: [] };
  for (const [path, data] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
    const kind = path.split('/content/')[1]!.split('/')[0] as keyof RawContent;
    if (!(kind in raw)) continue;
    if (Array.isArray(data) && kind !== 'strings') raw[kind].push(...data); else raw[kind].push(data);
  }
  const { defs, issues } = parseContent(raw);
  if (issues.length) throw new Error('Invalid content: ' + issues.map((i) => `${i.where}: ${i.message}`).join('; '));
  return defs;
}

export const defs = load();

/** Look up display text by string id; falls back to the id so missing text is visible, not silent. */
export function t(id: string, ...args: string[]): string {
  let s = defs.strings[id] ?? id;
  args.forEach((a, i) => { s = s.replace(`{${i}}`, a); });
  return s;
}

/** Which class, dungeon and intro the prototype launches. Configuration, not code. */
export const PROTOTYPE = { classId: 'class.warden', dungeonId: 'dungeon.tithe_road_catacombs', intro: ['intro.warden.1', 'intro.warden.2', 'intro.warden.3', 'intro.warden.4'], headboard: 'headboard.warden', headboardReaction: 'headboard.warden.reaction',
  chapter: { kicker: 'chapter.a1.01.kicker', title: 'chapter.a1.01.title', sub: 'location.tithe_road.sub' },
  bossTitles: { 'boss.sexton': 'boss.sexton.title' } as Record<string, string>,
  objective: { title: 'objective.title', descend: 'objective.descend', boss: 'objective.boss', read: 'objective.read' } };
