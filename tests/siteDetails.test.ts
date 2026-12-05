import { expect, test } from 'bun:test';
import { copyrightYear, WEDDING_AVAILABILITY } from '../src/lib/siteDetails';
import { pageCanonical, type MainPage } from '../src/lib/pageSeo';

test('annual wedding availability is 8–10', () => {
  expect(WEDDING_AVAILABILITY).toEqual({ min: 8, max: 10 });
});

test('copyright follows the current year, including future years', () => {
  expect(copyrightYear(new Date(2026, 11, 5))).toBe(2026);
  expect(copyrightYear(new Date(2027, 0, 1))).toBe(2027);
});

const canonicals: [MainPage, string][] = [
  ['home', 'https://jimmyhada.com/'],
  ['portfolio', 'https://jimmyhada.com/portfolio'],
  ['experience', 'https://jimmyhada.com/experience'],
  ['services', 'https://jimmyhada.com/services'],
  ['about', 'https://jimmyhada.com/about'],
  ['contact', 'https://jimmyhada.com/contact'],
];
for (const [page, canonical] of canonicals) {
  test(`${page} uses its clean canonical`, () => {
    expect(pageCanonical(page)).toBe(canonical);
    expect(new URL(pageCanonical(page)).search).toBe('');
  });
}