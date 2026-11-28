<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";
import { initialsOf } from "./lib/widgets-initials";

import type { ActivityEvent, WidgetHeadingLevel } from "./types/widgets";

const DEEPEST_HEADING = 6;
const NAME_HUE_SPREAD = 7;
/** Sorts events whose date cannot be read after every real date. */
const UNDATED_TIME = Number.MIN_SAFE_INTEGER;

interface FeedEvent {
  event: ActivityEvent;
  initials: string;
  turn: number;
  /** Null when the event's date cannot be read. */
  clock: string | null;
}

interface FeedDay {
  key: string;
  label: string;
  events: FeedEvent[];
}

/** Who did what and when, newest first and grouped under a heading per day. */
const props = withDefaults(
  defineProps<{
    title: string;
    events: ReadonlyArray<ActivityEvent>;
    locale?: string;
    /** Days and times are shown in this zone. Fixed by default so server and browser agree. */
    timeZone?: string;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
    /** Heading for events whose `at` is not a readable date. */
    undatedLabel?: string;
  }>(),
  {
    locale: "en-US",
    timeZone: "UTC",
    headingLevel: 3,
    emptyText: "Nothing has happened here yet.",
    undatedLabel: "Date unknown",
  },
);

const titleId = useId();
const heading = computed(() => headingTag(props.headingLevel));
const dayHeading = computed(() => headingTag(Math.min(DEEPEST_HEADING, props.headingLevel + 1) as HeadingLevel));

const isDated = (event: ActivityEvent) => !Number.isNaN(Date.parse(event.at));
const sortTime = (event: ActivityEvent) => (isDated(event) ? Date.parse(event.at) : UNDATED_TIME);

/** Newest first, split wherever the calendar day changes in the given zone. Undated events come last. */
const days = computed(() => {
  const { locale, timeZone } = props;
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone });
  const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });
  const sorted = [...props.events].sort((a, b) => sortTime(b) - sortTime(a));
  const grouped: FeedDay[] = [];
  for (const event of sorted) {
    const at = new Date(event.at);
    const label = isDated(event) ? dayLabel.format(at) : props.undatedLabel;
    const entry = {
      event,
      initials: initialsOf(event.actor),
      turn: event.actor.length % NAME_HUE_SPREAD,
      clock: isDated(event) ? clock.format(at) : null,
    };
    const current = grouped[grouped.length - 1];
    if (current?.label === label) current.events.push(entry);
    else grouped.push({ key: event.id, label, events: [entry] });
  }
  return grouped;
});
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
    <p v-if="events.length === 0" class="pz-widget__empty">{{ emptyText }}</p>
    <section v-for="day in days" :key="day.key" class="pz-feed__day">
      <component :is="dayHeading" class="pz-feed__date">{{ day.label }}</component>
      <ol class="pz-feed__list">
        <li v-for="entry in day.events" :key="entry.event.id" class="pz-feed__event">
          <span class="pz-initials" aria-hidden="true" :style="{ '--pz-turn': entry.turn }">{{ entry.initials }}</span>
          <p class="pz-feed__text" dir="auto">
            <strong>{{ entry.event.actor }}</strong> {{ entry.event.action
            }}<em v-if="entry.event.target" class="pz-feed__target">{{ ` ${entry.event.target}` }}</em>
          </p>
          <time v-if="entry.clock !== null" class="pz-feed__time" :datetime="entry.event.at">{{ entry.clock }}</time>
          <span v-else class="pz-feed__time">{{ entry.event.at }}</span>
        </li>
      </ol>
    </section>
  </div>
</template>
