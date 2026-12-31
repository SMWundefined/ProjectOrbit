// Pulsar map geometry, after the Pioneer plaque: engraved lines out from a
// centre, one per channel, plus the long reference line to the galactic
// centre. Deterministic, so every build draws the same map.

/** SVG user space: a square, centred */
export const PM = 200;
export const PC = PM / 2;
/** the longest line, in user units */
const R = 86;
/** keep lines clear of the galactic reference line at 0° */
const CLEAR = 18;

export type Tier = 'direct' | 'elsewhere' | 'horizon';

export interface Ray {
  /** degrees, counter-clockwise from the galactic line */
  angle: number;
  /** 0..1 of R */
  len: number;
  tier: Tier;
  x2: number;
  y2: number;
}

const frac = (v: number): number => v - Math.floor(v);

/** one ray per channel: `groups` = [direct, elsewhere, horizon] counts */
export function pulsarRays(groups: readonly number[]): Ray[] {
  const tiers: Tier[] = ['direct', 'elsewhere', 'horizon'];
  const rays: Ray[] = [];
  let k = 0;
  groups.forEach((count, g) => {
    for (let j = 0; j < count; j++, k++) {
      // golden-angle spread: irregular like the plaque, never crowded
      let angle = (34 + k * 137.508) % 360;
      if (angle < CLEAR) angle += CLEAR;
      if (angle > 360 - CLEAR) angle -= CLEAR;
      const tier = tiers[Math.min(g, 2)];
      const jitter = frac(k * 0.618 + 0.13);
      const len = tier === 'direct' ? 0.8 + 0.18 * jitter : tier === 'elsewhere' ? 0.46 + 0.18 * jitter : 0.96;
      const a = (angle * Math.PI) / 180;
      rays.push({
        angle,
        len,
        tier,
        x2: +(PC + Math.cos(a) * len * R).toFixed(2),
        y2: +(PC - Math.sin(a) * len * R).toFixed(2),
      });
    }
  });
  return rays;
}

/** a tiny version of one ray, for a row's glyph: a 14-unit box */
export function glyphRay(angle: number): { x2: number; y2: number } {
  const a = (angle * Math.PI) / 180;
  return { x2: +(7 + Math.cos(a) * 6).toFixed(2), y2: +(7 - Math.sin(a) * 6).toFixed(2) };
}
