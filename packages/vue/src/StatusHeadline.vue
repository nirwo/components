<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useIsOnScreen } from "./composables/useIsOnScreen";
import { headingTag } from "./lib/heading";
import { compareSeverity, STATUS_LABEL, worstStatus } from "./lib/monitoring-status";
import StatusGlyph from "./StatusGlyph.vue";

import type { HeadlineService, MonitorHeadingLevel, MonitorStatus } from "./types/monitoring";

/** One line that tells the whole story: all fine, or what is broken, with a dot per service behind it. */
const props = withDefaults(
  defineProps<{
    /** Every service being watched. The headline is written from these. */
    services: ReadonlyArray<HeadlineService>;
    /** Replaces the written headline, e.g. "Checkout is failing for card payments". */
    headline?: string;
    /** e.g. "Checked 20 seconds ago". */
    updatedText?: string;
    headingLevel?: MonitorHeadingLevel;
  }>(),
  { headingLevel: 2 },
);

function writeHeadline(services: ReadonlyArray<HeadlineService>, overall: MonitorStatus): string {
  if (services.length === 0) return "Nothing is being monitored yet";
  const down = services.filter((service) => service.status === "critical");
  const degraded = services.filter((service) => service.status === "warn");
  if (overall === "ok") return "All systems operational";
  if (down.length === 1 && degraded.length === 0) return `${down[0].name} is down`;
  if (down.length > 0) return `${down.length + degraded.length} of ${services.length} services need attention`;
  if (degraded.length === 1) return `${degraded[0].name} is degraded`;
  if (degraded.length > 0) return `${degraded.length} of ${services.length} services degraded`;
  return "Some services are not reporting";
}

const titleId = useId();
const root = ref<HTMLElement | null>(null);
const isOnScreen = useIsOnScreen(root);
const heading = computed(() => headingTag(props.headingLevel));
const overall = computed(() => worstStatus(props.services.map((service) => service.status)));
const title = computed(() => props.headline ?? writeHeadline(props.services, overall.value));
const affected = computed(() =>
  props.services.filter((service) => service.status !== "ok").sort((a, b) => compareSeverity(a.status, b.status)),
);
</script>

<template>
  <div
    ref="root"
    role="group"
    :aria-labelledby="titleId"
    class="pz-headline"
    :data-status="overall"
    :data-paused="isOnScreen ? undefined : ''"
  >
    <span class="pz-headline__sweep" aria-hidden="true" />
    <div class="pz-headline__main">
      <StatusGlyph :status="overall" :label="`Overall: ${STATUS_LABEL[overall]}`" />
      <div>
        <component :is="heading" :id="titleId" class="pz-headline__title" aria-live="polite">{{ title }}</component>
        <p v-if="updatedText" class="pz-widget__note">{{ updatedText }}</p>
      </div>
    </div>
    <ul v-if="affected.length > 0" class="pz-headline__affected" aria-label="Affected services">
      <li v-for="service in affected" :key="service.id">
        <StatusGlyph :status="service.status" :is-pulsing="false" />
        <span>{{ service.name }}</span>
      </li>
    </ul>
    <ol v-if="services.length > 0" class="pz-headline__dots" aria-hidden="true">
      <li
        v-for="(service, index) in services"
        :key="service.id"
        :data-status="service.status"
        :title="`${service.name}: ${STATUS_LABEL[service.status]}`"
        :style="{ '--pz-index': index }"
      />
    </ol>
  </div>
</template>
