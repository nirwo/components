<script setup lang="ts">
import { computed, nextTick, ref, useId } from "vue";

import Button from "./Button.vue";
import { headingTag } from "./lib/heading";
import StatusGlyph from "./StatusGlyph.vue";

import type { AlertSeverity, MonitorAlert, MonitorHeadingLevel, MonitorStatus } from "./types/monitoring";

const SEVERITIES: ReadonlyArray<AlertSeverity> = ["critical", "warn", "info"];
const SEVERITY_ORDER: Record<AlertSeverity, number> = { critical: 0, warn: 1, info: 2 };
const SEVERITY_STATUS: Record<AlertSeverity, MonitorStatus> = { critical: "critical", warn: "warn", info: "unknown" };
const SEVERITY_LABEL: Record<AlertSeverity, string> = { critical: "Critical", warn: "Warning", info: "Info" };

/** Alerts as they fire. Open ones come first, critical on top with a pulsing edge; new ones slide in. */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Any order; the feed puts open alerts first, most severe on top. */
    alerts: ReadonlyArray<MonitorAlert>;
    /** Shows an Acknowledge button on each open alert, which emits `acknowledge`. */
    isAcknowledgeable?: boolean;
    emptyText?: string;
    headingLevel?: MonitorHeadingLevel;
  }>(),
  { isAcknowledgeable: false, emptyText: "No alerts. Everything is quiet.", headingLevel: 3 },
);

const emit = defineEmits<{
  /** The Acknowledge button of an open alert was pressed. The feed does not change the alert itself. */
  acknowledge: [id: string];
}>();

const titleId = useId();
const list = ref<HTMLUListElement | null>(null);
const heading = computed(() => headingTag(props.headingLevel));

const sorted = computed(() =>
  [...props.alerts].sort(
    (a, b) =>
      Number(Boolean(a.isAcknowledged)) - Number(Boolean(b.isAcknowledged)) ||
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  ),
);

const open = computed(() => props.alerts.filter((alert) => !alert.isAcknowledged));

const counts = computed(() =>
  SEVERITIES.map((severity) => ({ severity, count: open.value.filter((alert) => alert.severity === severity).length })),
);

const openText = computed(() => {
  if (open.value.length === 0) return "No open alerts";
  const parts = counts.value.filter((entry) => entry.count).map((entry) => `${entry.count} ${SEVERITY_LABEL[entry.severity].toLowerCase()}`);
  return `${open.value.length} open: ${parts.join(", ")}`;
});

/** Emits, then moves focus to the next open alert's button once the parent has acknowledged it, or to the list. */
async function acknowledge(id: string, event: MouseEvent) {
  const buttons = [...(list.value?.querySelectorAll(".pz-btn") ?? [])];
  const index = Math.max(0, buttons.indexOf(event.currentTarget as Element));
  emit("acknowledge", id);
  await nextTick();
  const after = [...(list.value?.querySelectorAll<HTMLButtonElement>(".pz-btn") ?? [])];
  (after[index] ?? after[index - 1] ?? list.value)?.focus();
}
</script>

<template>
  <div role="group" :aria-labelledby="titleId" class="pz-surface pz-widget pz-alerts">
    <div class="pz-widget__head">
      <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
      <ul class="pz-alerts__counts" aria-hidden="true">
        <li v-for="entry in counts" :key="entry.severity" :data-severity="entry.severity" :data-zero="entry.count === 0 ? '' : undefined">
          <StatusGlyph :status="SEVERITY_STATUS[entry.severity]" :is-pulsing="false" />{{ entry.count }}
        </li>
      </ul>
    </div>
    <p class="pz-sr" aria-live="polite" aria-atomic="true">{{ openText }}</p>
    <p v-if="sorted.length === 0" class="pz-widget__empty">{{ emptyText }}</p>
    <ul ref="list" class="pz-alerts__list" tabindex="-1" aria-label="Alerts, open first">
      <li
        v-for="(alert, index) in sorted"
        :key="alert.id"
        class="pz-alerts__item"
        :data-severity="alert.severity"
        :data-acknowledged="alert.isAcknowledged ? '' : undefined"
        :style="{ '--pz-index': index }"
      >
        <StatusGlyph
          :status="SEVERITY_STATUS[alert.severity]"
          :label="SEVERITY_LABEL[alert.severity]"
          :is-pulsing="alert.severity === 'critical' && !alert.isAcknowledged"
        />
        <div class="pz-alerts__body">
          <p class="pz-alerts__title">{{ alert.title }}</p>
          <p class="pz-widget__note">{{ alert.source }} · {{ alert.timeText }}{{ alert.isAcknowledged ? " · Acknowledged" : "" }}</p>
        </div>
        <Button
          v-if="isAcknowledgeable && !alert.isAcknowledged"
          variant="quiet"
          size="sm"
          :aria-label="`Acknowledge: ${alert.title}`"
          @click="acknowledge(alert.id, $event)"
          >Acknowledge</Button
        >
      </li>
    </ul>
  </div>
</template>
