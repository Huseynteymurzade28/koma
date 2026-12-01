import { DEFAULT_FRAME, PAGE_H, PAGE_W, type Border, type Frame, type Gutter, type Sheet } from './types';

export type Rect = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };

// Panel boxes are written as fractions of the drawing area, then laid out
// with the sheet's gutter so every layout has the same rhythm. A slanted
// layout gives each panel as a convex polygon instead, also in fractions.
type Box = [x: number, y: number, w: number, h: number];
type Poly = [x: number, y: number][];

export type Layout = { id: string; count: number; boxes?: Box[]; polys?: Poly[] };

// A slanted layout as bands down the page. `lines` are the cuts between
// bands, each as its height at the left and right edge of the page; `rows`
// split each band into panels with cuts given by where they meet the top and
// the bottom of the band. The panels come out in reading order.
function slanted(id: string, lines: [number, number][], rows: [number, number][][]): Layout {
  const edges: [number, number][] = [[0, 0], ...lines, [1, 1]];
  const yAt = ([l, r]: [number, number], x: number) => l + (r - l) * x;
  const polys: Poly[] = [];
  rows.forEach((cuts, i) => {
    const top = edges[i];
    const bottom = edges[i + 1];
    const xs: [number, number][] = [[0, 0], ...cuts, [1, 1]];
    for (let c = 0; c + 1 < xs.length; c++) {
      const [lt, lb] = xs[c];
      const [rt, rb] = xs[c + 1];
      polys.push([
        [lt, yAt(top, lt)],
        [rt, yAt(top, rt)],
        [rb, yAt(bottom, rb)],
        [lb, yAt(bottom, lb)],
      ]);
    }
  });
  return { id, count: polys.length, polys };
}

export const MARGIN = 44;
export const TITLE_H = 92;

export const GUTTERS: Record<Gutter, number> = { tight: 6, normal: 16, wide: 32 };
export const BORDERS: Record<Border, number> = { none: 0, thin: 3, normal: 6, bold: 11 };

const T = 1 / 3;

export const LAYOUTS: Layout[] = [
  { id: '1-full', count: 1, boxes: [[0, 0, 1, 1]] },
  { id: '1-wide', count: 1, boxes: [[0, 0.18, 1, 0.64]] },
  
  { id: '2-stack', count: 2, boxes: [[0, 0, 1, 0.56], [0, 0.56, 1, 0.44]] },
  { id: '2-split', count: 2, boxes: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] },
  { id: '2-hero', count: 2, boxes: [[0, 0, 1, 0.34], [0, 0.34, 1, 0.66]] },

  { id: '3-top', count: 3, boxes: [[0, 0, 1, 0.42], [0, 0.42, 0.55, 0.58], [0.55, 0.42, 0.45, 0.58]] },
  { id: '3-bottom', count: 3, boxes: [[0, 0, 0.45, 0.55], [0.45, 0, 0.55, 0.55], [0, 0.55, 1, 0.45]] },
  { id: '3-strips', count: 3, boxes: [[0, 0, 1, 0.3], [0, 0.3, 1, 0.36], [0, 0.66, 1, 0.34]] },
  { id: '3-side', count: 3, boxes: [[0, 0, 0.58, 1], [0.58, 0, 0.42, 0.5], [0.58, 0.5, 0.42, 0.5]] },

  { id: '4-grid', count: 4, boxes: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  { id: '4-sandwich', count: 4, boxes: [[0, 0, 1, 0.3], [0, 0.3, 0.5, 0.36], [0.5, 0.3, 0.5, 0.36], [0, 0.66, 1, 0.34]] },
  { id: '4-side', count: 4, boxes: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.33], [0.5, 0.33, 0.5, 0.34], [0.5, 0.67, 0.5, 0.33]] },
  { id: '4-steps', count: 4, boxes: [[0, 0, 0.62, 0.32], [0.62, 0, 0.38, 0.32], [0, 0.32, 1, 0.36], [0, 0.68, 1, 0.32]] },

  {
    id: '5-band',
    count: 5,
    boxes: [[0, 0, 0.55, 0.32], [0.55, 0, 0.45, 0.32], [0, 0.32, 1, 0.36], [0, 0.68, 0.45, 0.32], [0.45, 0.68, 0.55, 0.32]],
  },
  {
    id: '5-top',
    count: 5,
    boxes: [[0, 0, 1, 0.3], [0, 0.3, 0.5, 0.35], [0.5, 0.3, 0.5, 0.35], [0, 0.65, 0.4, 0.35], [0.4, 0.65, 0.6, 0.35]],
  },
  {
    id: '5-mosaic',
    count: 5,
    boxes: [[0, 0, 1, 0.25], [0, 0.25, 0.5, 0.4], [0.5, 0.25, 0.5, 0.2], [0.5, 0.45, 0.5, 0.2], [0, 0.65, 1, 0.35]],
  },

  {
    id: '6-classic',
    count: 6,
    boxes: [[0, 0, 0.6, T], [0.6, 0, 0.4, T], [0, T, 0.4, T], [0.4, T, 0.6, T], [0, 2 * T, 0.55, T], [0.55, 2 * T, 0.45, T]],
  },
  {
    id: '6-grid',
    count: 6,
    boxes: [[0, 0, 0.5, T], [0.5, 0, 0.5, T], [0, T, 0.5, T], [0.5, T, 0.5, T], [0, 2 * T, 0.5, T], [0.5, 2 * T, 0.5, T]],
  },
  {
    id: '6-strip',
    count: 6,
    boxes: [[0, 0, 1, 0.24], [0, 0.24, T, 0.38], [T, 0.24, T, 0.38], [2 * T, 0.24, T, 0.38], [0, 0.62, 0.5, 0.38], [0.5, 0.62, 0.5, 0.38]],
  },
];

// Slanted cuts, for action and big moments. Listed after the straight
// layouts of the same count, so Layout reaches them last.
LAYOUTS.push(
  slanted('2-slash', [[0.6, 0.4]], [[], []]),
  slanted('3-slash', [[0.38, 0.28]], [[], [[0.58, 0.44]]]),
  slanted('3-bands', [[0.28, 0.38], [0.66, 0.74]], [[], [], []]),
  slanted('4-slash', [[0.38, 0.3], [0.66, 0.74]], [[], [[0.6, 0.48]], []]),
  slanted('4-shards', [[0.52, 0.46]], [[[0.56, 0.44]], [[0.4, 0.52]]]),
  slanted('5-impact', [[0.26, 0.2], [0.64, 0.72]], [[[0.52, 0.46]], [], [[0.42, 0.56]]]),
  slanted('6-slash', [[0.34, 0.28], [0.66, 0.72]], [[[0.58, 0.5]], [[0.4, 0.48]], [[0.6, 0.52]]]),
);

export const layoutsFor = (count: number) => LAYOUTS.filter((l) => l.count === count);

export const getLayout = (id: string, count: number) =>
  LAYOUTS.find((l) => l.id === id && l.count === count) ?? layoutsFor(count)[0];

export const MAX_PANELS = 6;
export const MAX_SHEETS = 12;

// The box the panels are laid out in. The first sheet keeps room for the title.
export function drawArea(frame: Frame, withTitle: boolean): Rect {
  const m = frame.bleed ? 0 : MARGIN;
  const top = withTitle ? MARGIN + TITLE_H : m;
  return { x: m, y: top, w: PAGE_W - m * 2, h: PAGE_H - m - top };
}

// Each panel of a layout as a polygon in page units, shrunk by half a gutter
// on every inner edge so neighbours sit a full gutter apart. Edges on the
// outside of the drawing area stay put. A box is the same as its four corners.
export function panelShapes(layout: Layout, frame: Frame = DEFAULT_FRAME, withTitle = true): Pt[][] {
  const area = drawArea(frame, withTitle);
  const g = GUTTERS[frame.gutter] / 2;
  const polys: Poly[] =
    layout.polys ??
    (layout.boxes ?? []).map(([x, y, w, h]) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  return polys.map((poly) => {
    const outer = poly.map(([ax, ay], i) => {
      const [bx, by] = poly[(i + 1) % poly.length];
      const on = (a: number, b: number, v: number) => Math.abs(a - v) < 0.001 && Math.abs(b - v) < 0.001;
      return on(ax, bx, 0) || on(ax, bx, 1) || on(ay, by, 0) || on(ay, by, 1);
    });
    const pts = poly.map(([x, y]) => ({ x: area.x + x * area.w, y: area.y + y * area.h }));
    return inset(pts, outer.map((o) => (o ? 0 : g)));
  });
}

// Moves every edge of a convex polygon inwards by its own distance and
// returns where the moved edges meet.
function inset(pts: Pt[], by: number[]): Pt[] {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  const turn = area > 0 ? 1 : -1; // clockwise on screen when positive
  const lines = pts.map((a, i) => {
    const b = pts[(i + 1) % n];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    // inward normal
    const nx = (-(b.y - a.y) / len) * turn;
    const ny = ((b.x - a.x) / len) * turn;
    return { a: { x: a.x + nx * by[i], y: a.y + ny * by[i] }, d: { x: b.x - a.x, y: b.y - a.y } };
  });
  return lines.map((cur, i) => {
    const prev = lines[(i - 1 + n) % n];
    const cross = prev.d.x * cur.d.y - prev.d.y * cur.d.x;
    if (Math.abs(cross) < 1e-9) return cur.a;
    const t = ((cur.a.x - prev.a.x) * cur.d.y - (cur.a.y - prev.a.y) * cur.d.x) / cross;
    return { x: prev.a.x + prev.d.x * t, y: prev.a.y + prev.d.y * t };
  });
}

export function boundsOf(pts: Pt[]): Rect {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

// true when the polygon is an upright rectangle, drawn the plain way
export const isBox = (pts: Pt[]) =>
  pts.length === 4 && pts.every((p, i) => {
    const q = pts[(i + 1) % 4];
    return Math.abs(p.x - q.x) < 0.01 || Math.abs(p.y - q.y) < 0.01;
  });

// Bounding boxes of the panels: what the photo is cropped to fill, and where
// text for a panel goes.
export const panelRects = (layout: Layout, frame: Frame = DEFAULT_FRAME, withTitle = true): Rect[] =>
  panelShapes(layout, frame, withTitle).map(boundsOf);

export function pointInPoly(p: Pt, pts: Pt[]) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i];
    const b = pts[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export const frameOf = (sheet: Sheet): Frame => sheet.frame ?? DEFAULT_FRAME;

// Panel boxes of one sheet of a chapter; only the first sheet has the title.
export const sheetRects = (sheet: Sheet, index: number) =>
  panelRects(getLayout(sheet.layout, sheet.panels.length), frameOf(sheet), index === 0);

export const sheetShapes = (sheet: Sheet, index: number) =>
  panelShapes(getLayout(sheet.layout, sheet.panels.length), frameOf(sheet), index === 0);

export const TITLE_Y = MARGIN + TITLE_H / 2 - 4;

// Touch boxes for the panels of a sheet. Slanted panels have overlapping
// bounds, and a touch box cannot be a polygon, so where two boxes overlap
// each gives up half of the overlap, cut across its thinner side.
export function hitRects(shapes: Pt[][]): Rect[] {
  const boxes = shapes.map(boundsOf).map((r) => ({ l: r.x, t: r.y, r: r.x + r.w, b: r.y + r.h }));
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const ow = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      const oh = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (ow <= 0 || oh <= 0) continue;
      const [up, down] = a.t + a.b <= b.t + b.b ? [a, b] : [b, a];
      const [left, right] = a.l + a.r <= b.l + b.r ? [a, b] : [b, a];
      if (oh <= ow) {
        const mid = (Math.max(a.t, b.t) + Math.min(a.b, b.b)) / 2;
        up.b = Math.min(up.b, mid);
        down.t = Math.max(down.t, mid);
      } else {
        const mid = (Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2;
        left.r = Math.min(left.r, mid);
        right.l = Math.max(right.l, mid);
      }
    }
  }
  return boxes.map((x) => ({ x: x.l, y: x.t, w: x.r - x.l, h: x.b - x.t }));
}
