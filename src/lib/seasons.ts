/**
 * Small seasonal touches, switched on by the visitor's own calendar so nothing
 * has to be tended by hand. Dates are [month, day], inclusive at both ends, and
 * may run over the new year. Add ?<name> to any URL to preview one out of season.
 */
const SEASONS = {
  snow: { from: [12, 1], to: [1, 6] },
  sakura: { from: [3, 20], to: [4, 10] }, // 桜, around full bloom in Tokyo
  quantum: { from: [4, 14], to: [4, 14] }, // World Quantum Day, for h ≈ 4.14 × 10⁻¹⁵ eV·s
  sunrise: { from: [1, 1], to: [1, 3] }, // 初日の出, the first sunrise of the year
} as const;

export type Season = keyof typeof SEASONS;

export function isSeason(name: Season, date = new Date(), search = location.search): boolean {
  if (new URLSearchParams(search).has(name)) return true;
  const { from, to } = SEASONS[name];
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const start = from[0] * 100 + from[1];
  const end = to[0] * 100 + to[1];
  return start <= end ? day >= start && day <= end : day >= start || day <= end;
}
