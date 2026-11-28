const PERCENT = 100;

export interface RevenueChange {
  direction: "up" | "down" | "flat";
  text: string;
}

/** The trend line of a RevenueCard, worded exactly as the behaviour module words it when a range is picked. */
export function describeRevenueChange(range: { label: string; amount: number; previousAmount: number }): RevenueChange {
  if (range.previousAmount <= 0) return { direction: "flat", text: `Nothing to compare from the previous ${range.label}` };
  const percent = ((range.amount - range.previousAmount) / range.previousAmount) * PERCENT;
  const size = `${Math.abs(percent).toFixed(1)}%`;
  if (percent > 0) return { direction: "up", text: `Up ${size} on the previous ${range.label}` };
  if (percent < 0) return { direction: "down", text: `Down ${size} on the previous ${range.label}` };
  return { direction: "flat", text: `Level with the previous ${range.label}` };
}
