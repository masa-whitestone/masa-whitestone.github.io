/**
 * Small seasonal touches, switched on by the visitor's own calendar so nothing
 * has to be tended by hand. Dates are [month, day], inclusive at both ends, and
 * may run over the new year. Add ?<name> to any URL to see the site as it will
 * be on that season's first day.
 */
const SEASONS = {
  snow: { from: [12, 1], to: [1, 6] },
  sunrise: { from: [1, 1], to: [1, 3] }, // 初日の出, the first sunrise of the year
  sakura: { from: [3, 20], to: [4, 10] }, // 桜, around full bloom in Tokyo
  quantum: { from: [4, 14], to: [4, 14] }, // World Quantum Day, for h ≈ 4.14 × 10⁻¹⁵ eV·s
  tanabata: { from: [7, 7], to: [7, 7] }, // 七夕, when Vega and Altair may meet
  halloween: { from: [10, 31], to: [10, 31] }, // Schrödinger's cat, or its ghost
} as const;

export type Season = keyof typeof SEASONS;

const ordinal = ([month, day]: readonly [number, number]) => month * 100 + day;

export function isSeason(name: Season, date = new Date(), search = location.search): boolean {
  const asked = new URLSearchParams(search);
  if (asked.has(name)) return true;
  const preview = (Object.keys(SEASONS) as Season[]).find((s) => asked.has(s));
  const day = preview ? ordinal(SEASONS[preview].from) : ordinal([date.getMonth() + 1, date.getDate()]);
  const start = ordinal(SEASONS[name].from);
  const end = ordinal(SEASONS[name].to);
  return start <= end ? day >= start && day <= end : day >= start || day <= end;
}
