// Gallery layout: rows of spans that always add up to 12, so there are no holes.
// Used by the build for the first paint and by the page when a filter changes.
const PATTERNS = [[6, 3, 3], [3, 6, 3], [4, 4, 4], [3, 3, 6], [3, 3, 3, 3]];

// hi[i] says photo i is sharp enough to be shown six columns wide.
export function rows(hi) {
  const spans = [];
  let i = 0;
  let r = 0;
  while (i < hi.length) {
    const left = hi.length - i;
    let pattern = PATTERNS[r % PATTERNS.length];
    if (left < pattern.length) {
      const tail = left === 1 ? [4] : left === 2 ? [4, 4] : [3, 3, 3];
      return { spans: spans.concat(tail), tile: 12 - tail.reduce((a, b) => a + b, 0) };
    }
    const fits = (p) => p.every((s, k) => s <= 4 || hi[i + k]);
    if (!fits(pattern)) pattern = PATTERNS.find((p) => p.length === 3 && fits(p)) || [4, 4, 4];
    spans.push(...pattern);
    i += pattern.length;
    r += 1;
  }
  return { spans, tile: 12 };
}

// The drawn width of a gallery photo, for the browser to choose a sharp enough file. shape is its width /
// height: a wide photo in a squarer cell is drawn at row height x shape, which is wider than the cell.
export function shotSizes(span, shape) {
  const desktop = Math.ceil(Math.max((span / 12) * 100, 26 * shape));
  const phone = Math.ceil(Math.max(span === 6 ? 100 : 50, 42 * shape));
  return `(min-width: 1024px) ${desktop}vw, ${phone}vw`;
}
