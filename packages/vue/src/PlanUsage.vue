<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";

import type { PlanUsageLine, WidgetHeadingLevel } from "./types/widgets";

/** The point at which a line reads as "nearly full", the same as Meter. */
const NEAR_LIMIT_RATIO = 0.9;
const PERCENT = 100;

/**
 * Usage against plan limits, saying in words which lines are running out.
 * The `action` slot takes an upgrade button.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Name of the current plan, shown beside the title. */
    planName?: string;
    lines: ReadonlyArray<PlanUsageLine>;
    format?: (value: number) => string;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
  }>(),
  { format: (value: number) => String(value), headingLevel: 3, emptyText: "Nothing on this plan is metered." },
);

const baseId = useId();
const titleId = `${baseId}-title`;
const heading = computed(() => headingTag(props.headingLevel));

const isNearLimit = (line: PlanUsageLine) => line.limit > 0 && line.used / line.limit >= NEAR_LIMIT_RATIO;

const summary = computed(() => {
  if (props.lines.length === 0) return props.emptyText;
  const near = props.lines.filter(isNearLimit).map((line) => line.label);
  if (near.length === 0) return "Everything is well within your plan.";
  if (near.length === 1) return `${near[0]} is close to its limit.`;
  return `${near.length} of ${props.lines.length} are close to their limits: ${near.join(", ")}.`;
});

/** Each line worked out as a meter: the same markup and numbers the Meter component produces. */
const meters = computed(() =>
  props.lines.map((line, index) => {
    const max = line.limit > 0 ? line.limit : 1;
    const ratio = Math.min(1, Math.max(0, line.used / max));
    const reading = `${props.format(line.used)} of ${props.format(line.limit)}${line.unit ? ` ${line.unit}` : ""}`;
    const isHigh = ratio >= NEAR_LIMIT_RATIO;
    return {
      line,
      max,
      reading,
      labelId: `${baseId}-meter-${index}`,
      state: isHigh ? "high" : "ok",
      shownReading: isHigh ? `${reading}, nearly full` : reading,
      now: Math.min(max, Math.max(0, line.used)),
      fill: { inlineSize: `${ratio * PERCENT}%` },
    };
  }),
);
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <div class="pz-widget__head">
      <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
      <span v-if="planName" class="pz-badge" data-tone="primary">{{ planName }}</span>
    </div>
    <p class="pz-widget__note">{{ summary }}</p>
    <ul class="pz-plan__lines">
      <li v-for="meter in meters" :key="meter.line.id">
        <div class="pz-meter" :data-state="meter.state">
          <div class="pz-meter__head">
            <span :id="meter.labelId" class="pz-label">{{ meter.line.label }}</span>
            <span class="pz-meter__value">{{ meter.shownReading }}</span>
          </div>
          <div
            class="pz-meter__bar"
            role="meter"
            :aria-labelledby="meter.labelId"
            aria-valuemin="0"
            :aria-valuemax="meter.max"
            :aria-valuenow="meter.now"
            :aria-valuetext="meter.reading"
          >
            <div class="pz-meter__fill" :style="meter.fill" />
          </div>
        </div>
      </li>
    </ul>
    <div v-if="$slots.action" class="pz-widget__action"><slot name="action" /></div>
  </div>
</template>
