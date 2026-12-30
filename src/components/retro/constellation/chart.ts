// The career constellation, generated at build time from the real history.
//
// Two clusters on one star chart: the foundations (degrees) low, the work
// (roles) rising above. Every stop is an atom-like star — nucleus and
// orbits sized by tenure — ringed by satellites, one per accomplishment
// (gold where it carries a measurement). A single hairline constellation
// joins the stars in the order they happened; the comet travels it as you
// read. Deterministic (seeded): the same sky on every build.

export interface ChartStop {
  id: string;
  label: string;
  year: string;
  /** years held */
  tenure: number;
  /** accomplishments, and how many carry a measurement */
  points: number;
  metrics: number;
  cluster: 'edu' | 'exp';
}

export interface Satellite {
  x: number;
  y: number;
  r: number;
  gold: boolean;
}

export interface Orbit {
  rx: number;
  ry: number;
  tilt: number;
  /** seconds per revolution of its electron */
  period: number;
}

export interface ChartStar {
  id: string;
  label: string;
  year: string;
  cluster: 'edu' | 'exp';
  x: number;
  y: number;
  r: number;
  orbits: Orbit[];
  sats: Satellite[];
  /** position along the constellation, 0..1 */
  t: number;
  /** which side its label sits on */
  side: 1 | -1;
}

export interface Chart {
  width: number;
  height: number;
  stars: ChartStar[];
  /** extra edges that complete a figure (the triangle's closing side) */
  figureEdges: string[];
  /** the leap between the two figures, for a dashed treatment */
  leap: string;
  /** the constellation, as a polyline through the stars */
  path: string;
  /** background dust */
  dust: { x: number; y: number; r: number; d: number }[];
  /** the two star systems — each with its own astrolabe, label and camera frame */
  systems: ChartSystem[];
  /** the whole map, for the closing pull-out */
  overview: Frame;
  /** the two nebulae */
  nebulae: { cluster: 'edu' | 'exp'; x: number; y: number; rx: number; ry: number }[];
}

/** a camera framing: centre and visible width, in map units */
export interface Frame {
  cx: number;
  cy: number;
  w: number;
}

export interface ChartSystem {
  id: 'edu' | 'exp';
  /** the saga's title, shown in gold above its system */
  saga: string;
  name: string;
  span: string;
  cx: number;
  cy: number;
  rings: number[];
  bezel: number;
  frame: Frame;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Composition: a galaxy map with two systems far apart. The Enlightenment
// Saga (the foundations) is a triangle low on the map; the Metamorphosis
// Saga (the work) is
// Cassiopeia's W — the queen's crown — high across from it, read left to
// right, oldest to newest. A hyperlane joins them; the reader crosses it
// through a wormhole. Other counts fall back to an even arc.
const EDU_FIGURE: Record<number, { x: number; y: number }[]> = {
  3: [
    { x: 198, y: 1180 },
    { x: 462, y: 1150 },
    { x: 330, y: 1000 },
  ],
};
const EXP_FIGURE: Record<number, { x: number; y: number }[]> = {
  5: [
    { x: 732, y: 362 },
    { x: 840, y: 492 },
    { x: 940, y: 400 },
    { x: 1044, y: 504 },
    { x: 1148, y: 336 },
  ],
};
const arc = (n: number, cx: number, cy: number, rx: number, ry: number): { x: number; y: number }[] =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI * (1.1 + (0.8 * i) / Math.max(1, n - 1));
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  });

export function buildChart(stops: ChartStop[], seed = 23): Chart {
  const rnd = mulberry32(seed);
  const W = 1400;
  const H = 1500;
  const edu = stops.filter((s) => s.cluster === 'edu');
  const exp = stops.filter((s) => s.cluster === 'exp');
  const eduSlots = EDU_FIGURE[edu.length] ?? arc(edu.length, 330, 1160, 190, 170);
  const expSlots = EXP_FIGURE[exp.length] ?? arc(exp.length, 940, 470, 230, 210);
  const centerOf = (slots: { x: number; y: number }[]) => ({
    x: slots.reduce((a, p) => a + p.x, 0) / Math.max(1, slots.length),
    y: slots.reduce((a, p) => a + p.y, 0) / Math.max(1, slots.length),
  });
  const eduC = centerOf(eduSlots);
  const expC = centerOf(expSlots);

  const stars: ChartStar[] = [];
  const place = (s: ChartStop, slot: { x: number; y: number }): void => {
    const x = slot.x + (rnd() - 0.5) * 10;
    const y = slot.y + (rnd() - 0.5) * 8;
    const ten = Math.max(0.25, Math.min(s.tenure, 4.5));
    const r = 4.2 + ten * 1.25;
    // every star is an atom: two orbits at least, a third for long tenure
    const count = ten >= 3 ? 3 : 2;
    const orbits: Orbit[] = Array.from({ length: count }, (_, k) => ({
      rx: 15 + r * 1.2 + k * 9,
      ry: 6 + r * 0.45 + k * 3.5,
      tilt: Math.round(rnd() * 180),
      period: 7 + k * 4 + rnd() * 3,
    }));
    // satellites: a loose ring of accomplishments around the outer orbit
    const n = Math.min(10, s.points);
    const base = orbits[orbits.length - 1].rx + 10;
    const sats: Satellite[] = Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2 + rnd() * 0.45;
      const d = base + rnd() * 10;
      return {
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d * 0.78,
        r: k < s.metrics ? 2 : 1.15 + rnd() * 0.5,
        gold: k < s.metrics,
      };
    });
    stars.push({
      id: s.id,
      label: s.label,
      year: s.year,
      cluster: s.cluster,
      x,
      y,
      r,
      orbits,
      sats,
      t: 0,
      // labels point away from their system's heart
      side: x < (s.cluster === 'edu' ? eduC.x : expC.x) ? -1 : 1,
    });
  };
  edu.forEach((s, i) => place(s, eduSlots[i]));
  exp.forEach((s, i) => place(s, expSlots[i]));

  // the constellation: straight hairlines star to star, story order
  const cum = [0];
  for (let i = 1; i < stars.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(stars[i].x - stars[i - 1].x, stars[i].y - stars[i - 1].y));
  }
  const total = cum[cum.length - 1] || 1;
  stars.forEach((s, i) => (s.t = cum[i] / total));
  const path = `M ${stars.map((s) => `${s.x.toFixed(1)} ${s.y.toFixed(1)}`).join(' L ')}`;

  // dust: faint stars across the chart, denser near the two clusters
  const dust: Chart['dust'] = [];
  for (let i = 0; i < 340; i++) {
    const near = rnd() < 0.5 ? stars[Math.floor(rnd() * stars.length)] : null;
    const x = near ? near.x + (rnd() - 0.5) * 360 : 20 + rnd() * (W - 40);
    const y = near ? near.y + (rnd() - 0.5) * 300 : 20 + rnd() * (H - 40);
    if (x < 10 || x > W - 10 || y < 10 || y > H - 10) continue;
    dust.push({ x, y, r: 0.4 + rnd() * 0.9, d: rnd() * 7 });
  }

  const bounds = (list: ChartStar[]) => {
    const xs = list.map((s) => s.x);
    const ys = list.map((s) => s.y);
    return {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      y: (Math.min(...ys) + Math.max(...ys)) / 2,
      rx: (Math.max(...xs) - Math.min(...xs)) / 2 + 90,
      ry: (Math.max(...ys) - Math.min(...ys)) / 2 + 90,
    };
  };
  const nebulae: Chart['nebulae'] = [];
  const eduStars = stars.filter((s) => s.cluster === 'edu');
  const expStars = stars.filter((s) => s.cluster === 'exp');
  if (eduStars.length) nebulae.push({ cluster: 'edu', ...bounds(eduStars) });
  if (expStars.length) nebulae.push({ cluster: 'exp', ...bounds(expStars) });

  const eduS = stars.filter((s) => s.cluster === 'edu');
  const expS = stars.filter((s) => s.cluster === 'exp');
  const figureEdges: string[] = [];
  if (eduS.length >= 3) {
    const a = eduS[eduS.length - 1];
    const b = eduS[0];
    figureEdges.push(`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`);
  }
  const lastEdu = eduS[eduS.length - 1];
  const firstExp = expS[0];
  const leap = lastEdu && firstExp ? `M ${lastEdu.x.toFixed(1)} ${lastEdu.y.toFixed(1)} L ${firstExp.x.toFixed(1)} ${firstExp.y.toFixed(1)}` : '';

  // camera frames: each system with room for its labels; the overview
  // takes in both and the hyperlane between
  const box = (list: ChartStar[], padX: number, padY: number): Frame => {
    const xs = list.map((s) => s.x);
    const ys = list.map((s) => s.y);
    const w = Math.max(...xs) - Math.min(...xs) + padX;
    const h = Math.max(...ys) - Math.min(...ys) + padY;
    return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(w, h * 0.8) };
  };
  const yearSpan = (list: ChartStar[], open: boolean): string =>
    list.length ? `${list[0].year} — ${open ? 'now' : list[list.length - 1].year}` : '';
  const systems: ChartSystem[] = [];
  if (eduS.length) {
    systems.push({
      id: 'edu', saga: 'Enlightenment Saga', name: 'The Foundations', span: yearSpan(eduS, false),
      cx: eduC.x, cy: eduC.y, rings: [120, 175, 230], bezel: 246, frame: box(eduS, 430, 300),
    });
  }
  if (expS.length) {
    systems.push({
      id: 'exp', saga: 'Metamorphosis Saga', name: 'The Work', span: yearSpan(expS, true),
      cx: expC.x, cy: expC.y, rings: [170, 250, 330], bezel: 346, frame: box(expS, 420, 300),
    });
  }
  const overview = box(stars, 520, 520);

  return {
    width: W,
    height: H,
    stars,
    figureEdges,
    leap,
    path,
    dust,
    systems,
    overview,
    nebulae,
  };
}
