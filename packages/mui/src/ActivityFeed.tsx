// Copied from packages/react/src/ActivityFeed.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";

const INITIALS_LENGTH = 2;
const DEEPEST_HEADING = 6;
const NAME_HUE_SPREAD = 7;
/** Sorts events whose date cannot be read after every real date. */
const UNDATED_TIME = Number.MIN_SAFE_INTEGER;

export type ActivityEvent = {
  id: string;
  /** Who did it. */
  actor: string;
  /** What they did, written to follow the name, e.g. "uploaded the raw recording for". */
  action: string;
  /** The thing it was done to, e.g. "Episode 48". */
  target?: string;
  /** ISO 8601 timestamp. */
  at: string;
};

export type ActivityFeedProps = {
  title: string;
  events: ReadonlyArray<ActivityEvent>;
  locale?: string;
  /** Days and times are shown in this zone. Fixed by default so server and browser agree. */
  timeZone?: string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  /** Heading for events whose `at` is not a readable date. */
  undatedLabel?: string;
  className?: string;
};

type Day = { key: string; label: string; events: ActivityEvent[] };
type DayWording = { locale: string; timeZone: string; undatedLabel: string };

const isDated = (event: ActivityEvent) => !Number.isNaN(Date.parse(event.at));
const sortTime = (event: ActivityEvent) => (isDated(event) ? Date.parse(event.at) : UNDATED_TIME);

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

/** Newest first, split wherever the calendar day changes in the given zone. Undated events come last. */
function groupByDay(events: ReadonlyArray<ActivityEvent>, { locale, timeZone, undatedLabel }: DayWording): Day[] {
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone });
  const sorted = [...events].sort((a, b) => sortTime(b) - sortTime(a));
  const days: Day[] = [];
  for (const event of sorted) {
    const label = isDated(event) ? dayLabel.format(new Date(event.at)) : undatedLabel;
    const current = days[days.length - 1];
    if (current?.label === label) current.events.push(event);
    else days.push({ key: event.id, label, events: [event] });
  }
  return days;
}

/** Who did what and when, newest first and grouped under a heading per day. */
export function ActivityFeed({
  title,
  events,
  locale = "en-US",
  timeZone = "UTC",
  headingLevel = 3,
  emptyText = "Nothing has happened here yet.",
  undatedLabel = "Date unknown",
  className,
}: ActivityFeedProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const DayHeading = `h${Math.min(DEEPEST_HEADING, headingLevel + 1)}` as "h3" | "h4" | "h5" | "h6";
  const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <Heading id={titleId} className="pz-widget__title">
        {title}
      </Heading>
      {events.length === 0 ? <p className="pz-widget__empty">{emptyText}</p> : null}
      {groupByDay(events, { locale, timeZone, undatedLabel }).map((day) => (
        <section key={day.key} className="pz-feed__day">
          <DayHeading className="pz-feed__date">{day.label}</DayHeading>
          <ol className="pz-feed__list">
            {day.events.map((event) => (
              <li key={event.id} className="pz-feed__event">
                <span
                  className="pz-initials"
                  aria-hidden="true"
                  style={{ "--pz-turn": event.actor.length % NAME_HUE_SPREAD } as CSSProperties}
                >
                  {initialsOf(event.actor)}
                </span>
                <p className="pz-feed__text" dir="auto">
                  <strong>{event.actor}</strong> {event.action}
                  {event.target ? <em className="pz-feed__target"> {event.target}</em> : null}
                </p>
                {isDated(event) ? (
                  <time className="pz-feed__time" dateTime={event.at}>
                    {clock.format(new Date(event.at))}
                  </time>
                ) : (
                  <span className="pz-feed__time">{event.at}</span>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </Surface>
  );
}
