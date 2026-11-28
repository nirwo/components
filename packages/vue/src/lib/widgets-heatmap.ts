import type { HeatmapDay } from "../types/widgets";

const DAYS_IN_WEEK = 7;
const MS_PER_DAY = 86_400_000;
const REFERENCE_SUNDAY = Date.UTC(2023, 0, 1);
const PERCENT = 100;
const LABELLED_ROW_STEP = 2;

/** One column of the grid. Null marks the padding before the first day. */
export type HeatmapWeek = Array<HeatmapDay | null>;

export const toDate = (date: string) => new Date(`${date}T00:00:00Z`);

/** False for a day whose `date` is not a readable calendar date; such days are left out of the grid. */
export const hasValidDate = (day: HeatmapDay) => !Number.isNaN(toDate(day.date).getTime());

export const busiestOf = (days: ReadonlyArray<HeatmapDay>) =>
  days.reduce((best, day) => (day.value > best.value ? day : best));

export const totalOf = (days: ReadonlyArray<HeatmapDay>) => days.reduce((sum, day) => sum + day.value, 0);

export const realDaysOf = (week: HeatmapWeek) => week.filter((day): day is HeatmapDay => day !== null);

/** Pads the first week so every column starts on the same weekday. */
export function toWeeks(days: ReadonlyArray<HeatmapDay>, weekStartsOn: number): HeatmapWeek[] {
  const lead = (toDate(days[0].date).getUTCDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const cells: HeatmapWeek = [...Array<null>(lead).fill(null), ...days];
  const weeks: HeatmapWeek[] = [];
  for (let start = 0; start < cells.length; start += DAYS_IN_WEEK) weeks.push(cells.slice(start, start + DAYS_IN_WEEK));
  return weeks;
}

/** How strongly a cell is tinted, as a percentage for `--pz-mix`. */
export function mixOf(value: number, peak: number, steps: number): string {
  const top = steps - 1;
  const level = value <= 0 || peak <= 0 ? 0 : Math.max(1, Math.ceil((value / peak) * top));
  return `${(level / top) * PERCENT}%`;
}

/** The tints shown in the legend, lightest first. */
export function scaleOf(steps: number): string[] {
  return Array.from({ length: steps }, (_, level) => `${(level / (steps - 1)) * PERCENT}%`);
}

/** Short weekday names for the rows; every other row is left blank to save room. */
export function weekdayLabels(locale: string, weekStartsOn: number): string[] {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  return Array.from({ length: DAYS_IN_WEEK }, (_, row) =>
    row % LABELLED_ROW_STEP === 0 ? weekday.format(REFERENCE_SUNDAY + (weekStartsOn + row) * MS_PER_DAY) : "",
  );
}
