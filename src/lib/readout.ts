// Split a line into plain text and numeric readouts (42, 5,000+, 25%, 156k,
// 1.30x) so measurements can be set apart; years and identifiers like SEV2
// or Q3 stay plain text.
const READOUT = /(?<![\w.])(\d[\d,.]*(?:\+|%|k|x)?)(?![\w%])/g;

export function readout(line: string): { text: string; metric: boolean }[] {
  const parts: { text: string; metric: boolean }[] = [];
  let last = 0;
  for (const m of line.matchAll(READOUT)) {
    const value = m[1];
    if (/^(19|20)\d\d$/.test(value)) continue; // a year, not a measurement
    if (m.index! > last) parts.push({ text: line.slice(last, m.index), metric: false });
    parts.push({ text: value, metric: true });
    last = m.index! + value.length;
  }
  if (last < line.length) parts.push({ text: line.slice(last), metric: false });
  return parts;
}

/** Years between the two ends of a period like "May 2021 — August 2021" or "2023 — Present". */
export function tenureYears(period: string, now = new Date()): number {
  const months: Record<string, number> = {
    january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
    july: 6, august: 7, september: 8, sept: 8, october: 9, november: 10, december: 11,
  };
  const ends = period.split(/—|–|-/).map((s) => s.trim().toLowerCase());
  const parse = (s: string, isEnd: boolean): number => {
    if (!s || s.startsWith('present')) return now.getFullYear() + now.getMonth() / 12;
    const year = Number(s.match(/(19|20)\d\d/)?.[0] ?? NaN);
    const month = months[s.split(/\s+/)[0]] ?? (isEnd ? 11 : 0);
    return year + month / 12;
  };
  const a = parse(ends[0], false);
  const b = parse(ends[1] ?? ends[0], true);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.max(0.1, b - a) : 1;
}
