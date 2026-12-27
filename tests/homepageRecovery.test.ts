import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const rules = readFileSync(new URL('../public/.htaccess', import.meta.url), 'utf8');
const recovery = rules.split('\n').find((line) => line.includes('[R=301,L,QSA]'))!;
const [, pattern, target, flags] = recovery.trim().split(/\s+/);
const matcher = new RegExp(pattern);

test('only the four exact homepage aliases permanently redirect with query preservation', () => {
  for (const path of ['ro', 'ro/', 'en', 'en/']) expect(matcher.test(path)).toBe(true);
  expect(target).toBe('/');
  expect(flags).toBe('[R=301,L,QSA]');
  expect(rules.indexOf(recovery)).toBeLessThan(rules.indexOf('# Force SPA routes'));
});

test('recovery leaves language-prefixed Experience and private or unrelated routes alone', () => {
  for (const path of ['ro/experience', 'en/experience', 'ro/experience-preview',
    'en/experience-preview', 'stories/test', 'delivery/test', 'preview/test',
    'admin/stories', 'portfolio', 'romanian', 'english', 'ro/unknown']) {
    expect(matcher.test(path)).toBe(false);
  }
});