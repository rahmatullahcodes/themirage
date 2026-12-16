/** Formats public follower, like, and active member counts concisely (e.g. 150000 -> "150K"). */
export function formatCompactCount(count: number): string {
  const safe = Math.max(0, Math.round(Number(count) || 0));
  if (safe >= 1_000_000) {
    const millions = safe / 1_000_000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  if (safe >= 1_000) {
    return `${Math.round(safe / 1_000)}K`;
  }
  return String(safe);
}
