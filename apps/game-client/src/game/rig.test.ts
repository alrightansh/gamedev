import { describe, expect, it } from 'vitest';
import { ANIMS, ANIM_ORDER, FRAMES_PER_DIR, SKINS, dirIndex, frameIndex } from './rig';

describe('character rig', () => {
  it('maps world facing to eight direction rows, clockwise from east', () => {
    expect(dirIndex(256, 0)).toBe(0);
    expect(dirIndex(181, 181)).toBe(1);
    expect(dirIndex(0, 256)).toBe(2);
    expect(dirIndex(-256, 0)).toBe(4);
    expect(dirIndex(0, -256)).toBe(6);
    expect(dirIndex(181, -181)).toBe(7);
  });
  it('lays animations out contiguously and wraps frame numbers', () => {
    const seen = new Set<number>();
    for (const a of ANIM_ORDER) for (let i = 0; i < ANIMS[a]; i++) seen.add(frameIndex(a, i));
    expect(seen.size).toBe(FRAMES_PER_DIR);
    expect(frameIndex('run', ANIMS.run)).toBe(frameIndex('run', 0));
    expect(frameIndex('idle', -1)).toBe(frameIndex('idle', ANIMS.idle - 1));
  });
  it('has a skin for every sprite key used by content', async () => {
    const { loadValidContent } = await import('../../../../packages/content-validation/src/index');
    const defs = loadValidContent();
    const keys = new Set(SKINS.map((s) => s.key));
    for (const d of [...Object.values(defs.classes), ...Object.values(defs.enemies)]) expect(keys.has(d.sprite), d.id).toBe(true);
  });
});
