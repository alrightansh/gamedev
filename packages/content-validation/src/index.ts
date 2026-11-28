import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseContent, type ContentIssue, type Definitions, type RawContent } from '@tw/game-definitions';

export const CONTENT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'content');

const DIRS: Record<keyof RawContent, string> = {
  abilities: 'abilities', statuses: 'statuses', zones: 'zones', enemies: 'enemies', classes: 'classes',
  rooms: 'rooms', encounters: 'encounters', dungeons: 'dungeons', strings: 'strings',
};

/** Read every JSON file under the content root. A file may hold one definition or an array of them. */
export function readRawContent(root = CONTENT_ROOT): RawContent {
  const raw = { abilities: [], statuses: [], zones: [], enemies: [], classes: [], rooms: [], encounters: [], dungeons: [], strings: [] } as RawContent;
  for (const [kind, dir] of Object.entries(DIRS) as [keyof RawContent, string][]) {
    const path = join(root, dir);
    if (!existsSync(path)) continue;
    for (const file of readdirSync(path).filter((f) => f.endsWith('.json')).sort()) {
      const data: unknown = JSON.parse(readFileSync(join(path, file), 'utf8'));
      if (Array.isArray(data) && kind !== 'strings') raw[kind].push(...data); else raw[kind].push(data);
    }
  }
  return raw;
}

export function loadContentFromDisk(root = CONTENT_ROOT): { defs: Definitions; issues: ContentIssue[] } {
  return parseContent(readRawContent(root));
}

/** Load content and throw if anything is invalid. For tests and tools. */
export function loadValidContent(root = CONTENT_ROOT): Definitions {
  const { defs, issues } = loadContentFromDisk(root);
  if (issues.length) throw new Error('Invalid content:\n' + issues.map((i) => `  ${i.where}: ${i.message}`).join('\n'));
  return defs;
}
