// Copied from packages/react/src/Heatmap.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";

const DAYS_IN_WEEK = 7;
const MS_PER_DAY = 86_400_000;
const REFERENCE_SUNDAY = Date.UTC(2023, 0, 1);
const PERCENT = 100;
const LABELLED_ROW_STEP = 2;

export type HeatmapDay = {
  /** Calendar date as YYYY-MM-DD. */
  date: string;
  value: number;
};

export type HeatmapProps = {
  title: string;
  /** One entry per day, consecutive, oldest first. Reads best with up to about 26 weeks. Unreadable dates are skipped. */
  days: ReadonlyArray<HeatmapDay>;
  /** What a value counts, e.g. "listens". */
  unit: string;
  /** Number of intensity steps, including the empty one. */
  steps?: 4 | 5;
  /** 0 starts weeks on Sunday, 1 on Monday. */
  weekStartsOn?: 0 | 1;
  format?: (value: number) => string;
  locale?: string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  className?: string;
};

type Week = Array<HeatmapDay | null>;

const toDate = (date: string) => new Date(`${date}T00:00:00Z`);
/** False for a day whose `date` is not a readable calendar date; such days are left out of the grid. */
const hasValidDate = (day: HeatmapDay) => !Number.isNaN(toDate(day.date).getTime());
const busiestOf = (days: ReadonlyArray<HeatmapDay>) => days.reduce((best, day) => (day.value > best.value ? day : best));
const totalOf = (days: ReadonlyArray<HeatmapDay>) => days.reduce((sum, day) => sum + day.value, 0);

/** Pads the first week so every column starts on the same weekday. */
function toWeeks(days: ReadonlyArray<HeatmapDay>, weekStartsOn: number): Week[] {
  const lead = (toDate(days[0].date).getUTCDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const cells: Week = [...Array<null>(lead).fill(null), ...days];
  const weeks: Week[] = [];
  for (let start = 0; start < cells.length; start += DAYS_IN_WEEK) weeks.push(cells.slice(start, start + DAYS_IN_WEEK));
  return weeks;
}

function mixOf(value: number, peak: number, steps: number): string {
  const top = steps - 1;
  const level = value <= 0 || peak <= 0 ? 0 : Math.max(1, Math.ceil((value / peak) * top));
  return `${(level / top) * PERCENT}%`;
}

function weekdayLabels(locale: string, weekStartsOn: number): string[] {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  return Array.from({ length: DAYS_IN_WEEK }, (_, row) =>
    row % LABELLED_ROW_STEP === 0 ? weekday.format(REFERENCE_SUNDAY + (weekStartsOn + row) * MS_PER_DAY) : "",
  );
}

type Wording = { unit: string; format: (value: number) => string; dayLabel: Intl.DateTimeFormat };

function WeekTable({ caption, weeks, wording }: { caption: string; weeks: Week[]; wording: Wording }) {
  const { unit, format, dayLabel } = wording;
  return (
    <div className="pz-sr">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Week starting</th>
            <th scope="col">Total {unit}</th>
            <th scope="col">Busiest day</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => {
            const real = week.filter((day): day is HeatmapDay => day !== null);
            const busiest = busiestOf(real);
            return (
              <tr key={real[0].date}>
                <th scope="row">{dayLabel.format(toDate(real[0].date))}</th>
                <td>{format(totalOf(real))}</td>
                <td>
                  {dayLabel.format(toDate(busiest.date))}, {format(busiest.value)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Grid({ weeks, steps, labels, wording }: { weeks: Week[]; steps: number; labels: string[]; wording: Wording }) {
  const peak = Math.max(...weeks.flat().map((day) => day?.value ?? 0));
  const scale = Array.from({ length: steps }, (_, level) => `${(level / (steps - 1)) * PERCENT}%`);
  return (
    <div aria-hidden="true">
      <div className="pz-heat__grid" style={{ "--pz-weeks": weeks.length } as CSSProperties}>
        {labels.map((label, row) => (
          <span key={row} className="pz-heat__weekday">
            {label}
          </span>
        ))}
        {weeks.flatMap((week, column) =>
          week.map((day, row) => (
            <span
              key={`${column}-${row}`}
              className="pz-heat__cell"
              data-blank={day ? undefined : ""}
              title={day ? `${wording.dayLabel.format(toDate(day.date))}: ${wording.format(day.value)} ${wording.unit}` : undefined}
              style={{ "--pz-mix": day ? mixOf(day.value, peak, steps) : "0%" } as CSSProperties}
            />
          )),
        )}
      </div>
      <div className="pz-heat__legend">
        Less
        {scale.map((mix) => (
          <span key={mix} className="pz-heat__cell" style={{ "--pz-mix": mix } as CSSProperties} />
        ))}
        More
      </div>
    </div>
  );
}

/** Calendar grid of daily values, weeks as columns, with a per-week table for screen readers. */
export function Heatmap({
  title,
  days: allDays,
  unit,
  steps = 5,
  weekStartsOn = 1,
  format = String,
  locale = "en-US",
  headingLevel = 3,
  emptyText = "No daily figures yet.",
  className,
}: HeatmapProps) {
  const titleId = useId();
  const days = allDays.filter(hasValidDate);
  const Heading = `h${headingLevel}` as const;
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const wording = { unit, format, dayLabel };
  const busiest = days.length ? busiestOf(days) : null;
  const weeks = busiest ? toWeeks(days, weekStartsOn) : [];

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <Heading id={titleId} className="pz-widget__title">
        {title}
      </Heading>
      {busiest ? (
        <>
          <div>
            <p className="pz-widget__figure">{format(totalOf(days))}</p>
            <p className="pz-widget__note">
              {unit} in {days.length} days. Busiest: {dayLabel.format(toDate(busiest.date))} with {format(busiest.value)}.
            </p>
          </div>
          <Grid weeks={weeks} steps={steps} labels={weekdayLabels(locale, weekStartsOn)} wording={wording} />
          <WeekTable caption={`${title}, week by week`} weeks={weeks} wording={wording} />
        </>
      ) : (
        <p className="pz-widget__empty">{emptyText}</p>
      )}
    </Surface>
  );
}
