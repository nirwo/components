const DAYS_IN_WEEK = 7;
const MS_PER_DAY = 86_400_000;
const REFERENCE_SUNDAY = Date.UTC(2023, 0, 1);
const LABELLED_ROW_STEP = 2;

/** Seven row labels for a Heatmap, every second one filled, starting from the weekday the weeks start on. */
export function weekdayLabels(locale: string, weekStartsOn: number): string[] {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  return Array.from({ length: DAYS_IN_WEEK }, (_, row) =>
    row % LABELLED_ROW_STEP === 0 ? weekday.format(REFERENCE_SUNDAY + (weekStartsOn + row) * MS_PER_DAY) : "",
  );
}

/** Returns a function that prints a YYYY-MM-DD date as "Mon 31 Aug" in the given locale. */
export function dayLabeller(locale: string): (date: string) => string {
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  return (date) => dayLabel.format(new Date(`${date}T00:00:00Z`));
}
