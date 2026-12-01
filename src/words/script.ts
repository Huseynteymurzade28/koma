import { boundsOf, pointInPoly, type Pt } from '@/page/layouts';
import type { Mood, TextItem, TextKind } from '@/page/types';
import { isBalloon } from '@/page/types';
import { SCENES, type Beat, type Scene } from './scenes';

// Letters a whole page from the scripted scenes: enough beats for every
// panel, handed out in reading order, each placed where a letterer would put
// it. Captions sit in a corner, balloons go down the panel taking turns left
// and right, sound effects land low over the art.

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

// Rough size of an item before fonts are loaded, close to textLayout.ts at size 1.
function estimate(beat: Beat) {
  const chars = beat.text.length;
  if (beat.kind === 'sfx') return { w: chars * 52 + 24, h: 104 };
  const maxW = beat.kind === 'caption' ? 320 : 250;
  const textW = Math.min(maxW, chars * 14.5);
  const lines = Math.ceil((chars * 14.5) / maxW);
  const textH = lines * 34;
  if (beat.kind === 'caption') return { w: textW + 36, h: textH + 26 };
  if (beat.kind === 'shout') return { w: Math.max(textW * 1.4 + 70, 150), h: Math.max(textH * 1.4 + 70, 120) };
  return { w: Math.max(textW * 1.32 + 36, 120), h: Math.max(textH * 1.3 + 34, 84) };
}

// Scenes back to back until every panel can have a beat, but not so many
// that panels crowd: at most two beats a panel, one more on a single panel.
function beatsFor(panels: number, mood: Mood, used: Set<string>): Beat[] {
  const fresh = (sc: Scene) => sc.every((bt) => !used.has(bt.text));
  const pool = SCENES[mood];
  const beats: Beat[] = [];
  const taken = new Set<Scene>();
  while (beats.length < panels) {
    const left = pool.filter((sc) => !taken.has(sc));
    if (left.length === 0) break;
    const unused = left.filter(fresh);
    const scene = pick(unused.length ? unused : left);
    taken.add(scene);
    beats.push(...scene);
  }
  const max = panels === 1 ? 3 : panels * 2;
  return beats.slice(0, max);
}

const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));

// Pulls a point into the polygon, towards its middle, for slanted panels
// whose corners are cut away.
function inside(p: Pt, shape: Pt[]): Pt {
  const mid = shape.reduce((a, q) => ({ x: a.x + q.x / shape.length, y: a.y + q.y / shape.length }), { x: 0, y: 0 });
  let at = p;
  for (let i = 0; i < 10 && !pointInPoly(at, shape); i++) at = { x: at.x + (mid.x - at.x) * 0.2, y: at.y + (mid.y - at.y) * 0.2 };
  return at;
}

export function scriptSheet(shapes: Pt[][], mood: Mood, used: Set<string>, id: () => string): TextItem[] {
  const n = shapes.length;
  if (n === 0) return [];
  const beats = beatsFor(n, mood, used);
  const items: TextItem[] = [];
  shapes.forEach((shape, i) => {
    const r = boundsOf(shape);
    const mine = beats.slice(Math.round((i * beats.length) / n), Math.round(((i + 1) * beats.length) / n));
    const small = r.w < 320 || r.h < 300;
    let balloons = 0;
    // balloons start below a caption in the top corner
    let top = r.y + 16;
    mine.forEach((beat, j) => {
      const e = estimate(beat);
      // smaller in a small panel, and never wider than the panel
      const k = Math.round(Math.min(small ? 0.85 : 1, (r.w * 0.9) / e.w) * 100) / 100;
      const hw = (e.w * k) / 2 + 10;
      const hh = (e.h * k) / 2 + 10;
      let x: number;
      let y: number;
      let flip: boolean | undefined;
      let rotate: number | undefined;
      if (beat.kind === 'caption') {
        const bottom = j > 0 && j === mine.length - 1;
        x = bottom ? r.x + r.w - hw - 8 : r.x + hw + 8;
        y = bottom ? r.y + r.h - hh - 8 : r.y + hh + 8;
        if (!bottom) top = y + hh;
      } else if (beat.kind === 'sfx') {
        x = r.x + r.w * (balloons % 2 === 0 ? 0.68 : 0.32);
        y = r.y + r.h * 0.66;
        rotate = pick([-12, -8, 8]);
      } else {
        const right = balloons % 2 === 1;
        x = r.x + r.w * (right ? 0.66 : 0.36);
        y = top + hh;
        top = y + hh - 4;
        flip = right || undefined;
        balloons++;
      }
      x = clamp(x, r.x + hw, r.x + r.w - hw);
      y = clamp(y, r.y + hh, r.y + r.h - hh);
      const at = inside({ x, y }, shape);
      used.add(beat.text);
      items.push({
        id: id(),
        kind: beat.kind as TextKind,
        text: beat.text,
        x: Math.round(at.x),
        y: Math.round(at.y),
        rotate,
        flip: isBalloon(beat.kind) ? flip : undefined,
        size: k === 1 ? undefined : k,
      });
    });
  });
  return items;
}
