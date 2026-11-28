import { expect, test, type Page } from '@playwright/test';
import { loadValidContent } from '../../packages/content-validation/src/index';
import { parityRun } from '../../packages/combat-engine/src/testing/parity';

interface Tw { host: { sim: { state: { tick: number; bossDead: boolean; rooms: number[]; actors: { kind: string; x: number; y: number; hp: number; def: string }[] }; hash(): number } } }
const state = (page: Page) => page.evaluate(() => { const s = (window as unknown as { __tw: Tw }).__tw.host.sim.state; const p = s.actors.find((a) => a.kind === 'player')!; return { tick: s.tick, x: p.x, y: p.y, hp: p.hp, bossDead: s.bossDead, enemies: s.actors.filter((a) => a.kind === 'enemy').length, cleared: s.rooms.filter((r) => r === 2).length }; });

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

test('title → intro → dungeon: the simulation runs and the player moves', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?seed=7');
  await expect(page.getByTestId('title')).toBeVisible();
  await page.getByTestId('start').click();
  for (let i = 0; i < 4; i++) await page.getByTestId('intro').click();
  await page.waitForFunction(() => (window as unknown as { __tw?: Tw }).__tw !== undefined);
  const before = await state(page);
  await page.keyboard.down('KeyD');
  await page.waitForFunction((t0) => (window as unknown as { __tw: Tw }).__tw.host.sim.state.tick > t0 + 20, before.tick, { timeout: 30_000 });
  await page.keyboard.up('KeyD');
  const after = await state(page);
  expect(after.tick).toBeGreaterThan(before.tick + 10);
  expect(Math.abs(after.x - before.x) + Math.abs(after.y - before.y)).toBeGreaterThan(256);
  await expect(page.getByTestId('hp')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the scripted bot fights through the dungeon to the boss on a fixed seed', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?seed=7&skip&autopilot&speed=16');
  await page.waitForFunction(() => (window as unknown as { __tw?: Tw }).__tw !== undefined);
  await page.waitForFunction(() => (window as unknown as { __tw: Tw }).__tw.host.sim.state.actors.some((a) => a.def === 'boss.sexton'), undefined, { timeout: 100_000 });
  const s = await state(page);
  expect(s.cleared).toBeGreaterThanOrEqual(3);
  expect(errors).toEqual([]);
});

test('boss arena: the boss can be defeated, the headboard read, and the end card reached', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?seed=7&skip&arena=boss&autopilot&speed=16');
  await expect(page.getByTestId('boss-hp')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('headboard')).toBeVisible({ timeout: 100_000 });
  await page.getByTestId('headboard').click();
  await expect(page.getByTestId('end')).toBeVisible();
  expect(errors).toEqual([]);
});

test('determinism parity: Node and Chromium produce the same simulation hash', async ({ page }) => {
  await page.goto('/?seed=1&skip&arena=boss');
  await page.waitForFunction(() => (window as unknown as { __tw?: Tw }).__tw !== undefined);
  const inBrowser = await page.evaluate(() => (window as unknown as { __tw: { parity(seed: number, ticks: number): number } }).__tw.parity(1234, 4000));
  expect(inBrowser).toBe(parityRun(loadValidContent(), 1234, 4000));
});
