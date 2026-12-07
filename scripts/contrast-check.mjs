// npm run contrast: WCAG contrast ratios of the text colours the site uses, read from the palette in
// client/src/styles/index.css. Fails (exit 1) if any pair is under AA: 4.5:1 for body and small text,
// 3:1 for large headings.
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../client/src/styles/index.css', import.meta.url), 'utf8');
const palette = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
palette.white = '#ffffff';

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [what, text colour, background, minimum]
const pairs = [
  ['Body text', 'ink-900', 'sand-50', 4.5],
  ['Body text on cards', 'ink-900', 'white', 4.5],
  ['Secondary text', 'ink-700', 'sand-50', 4.5],
  ['Secondary text on cards', 'ink-700', 'white', 4.5],
  ['Secondary text on sand sections', 'ink-700', 'sand-100', 4.5],
  ['Muted small text', 'ink-500', 'sand-50', 4.5],
  ['Muted small text on cards', 'ink-500', 'white', 4.5],
  ['Headings', 'acacia-900', 'sand-50', 3],
  ['Headings on cards', 'acacia-900', 'white', 3],
  ['Headings on sand sections', 'acacia-900', 'sand-100', 3],
  ['Links', 'earth-700', 'sand-50', 4.5],
  ['Eyebrow labels', 'earth-600', 'sand-50', 4.5],
  ['Footer text', 'sand-200', 'acacia-900', 4.5],
  ['Footer links', 'sand-100', 'acacia-900', 4.5],
  ['Light text on dark panels', 'sand-50', 'acacia-800', 4.5],
  ['Secondary text on dark panels', 'sand-200', 'acacia-800', 4.5],
  ['Buttons (dark on sunset)', 'ink-900', 'sunset-400', 4.5],
];

let failed = 0;
for (const [what, fg, bg, min] of pairs) {
  const r = ratio(palette[fg], palette[bg]);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${r.toFixed(2).padStart(5)}:1  ${what}: ${fg} ${palette[fg]} on ${bg} ${palette[bg]} (AA needs ${min}:1)`);
}
console.log(failed ? `\n${failed} pair(s) below WCAG AA.` : '\nAll pairs meet WCAG AA.');
process.exitCode = failed ? 1 : 0;
