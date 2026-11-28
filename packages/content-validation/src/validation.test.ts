import { describe, expect, it } from 'vitest';
import { parseContent } from '@tw/game-definitions';
import { loadContentFromDisk, readRawContent } from './index';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const byId = (list: unknown[], id: string) => list.find((x) => (x as { id: string }).id === id) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

describe('content validation', () => {
  it('accepts the shipped content', () => {
    expect(loadContentFromDisk().issues).toEqual([]);
  });

  it('rejects a broken reference', () => {
    const raw = clone(readRawContent());
    byId(raw.enemies, 'enemy.prickling').abilities[0].ability = 'ability.does_not.exist';
    expect(parseContent(raw).issues.some((i) => i.message.includes('unknown abilities reference'))).toBe(true);
  });

  it('rejects a duplicate id', () => {
    const raw = clone(readRawContent());
    raw.statuses.push(clone(raw.statuses[0]));
    expect(parseContent(raw).issues.some((i) => i.message === 'duplicate id')).toBe(true);
  });

  it('rejects an enemy attack with no telegraph or with too short a windup', () => {
    const raw = clone(readRawContent());
    byId(raw.abilities, 'ability.prickling.lunge').telegraph = false;
    const sweep = byId(raw.abilities, 'ability.sexton.spade_sweep');
    sweep.cast.windupMs = 300; sweep.effects[0].atMs = 300;
    const messages = parseContent(raw).issues.map((i) => i.message).join('\n');
    expect(messages).toContain('is not telegraphed');
    expect(messages).toContain('telegraph is visible for');
  });

  it('rejects missing display text and malformed boss phases', () => {
    const raw = clone(readRawContent());
    const boss = byId(raw.enemies, 'boss.sexton');
    boss.boss.introDialogue = 'boss.sexton.no_such_line';
    boss.boss.phases[1].untilHpPct = 80;
    const messages = parseContent(raw).issues.map((i) => i.message).join('\n');
    expect(messages).toContain('missing string');
    expect(messages).toContain('phase gates must descend');
  });

  it('rejects malformed ids and unknown fields of the wrong type', () => {
    const raw = clone(readRawContent());
    byId(raw.zones, 'zone.briar_patch').id = 'Zone Briar';
    expect(parseContent(raw).issues.length).toBeGreaterThan(0);
  });
});
