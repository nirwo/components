<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";

import { advanceTrack, toColumns } from "./lib/motion-entrance-odometer";
import type { OdometerColumn } from "./lib/motion-entrance-odometer";
import type { OdometerAnnounce } from "./types/motion-entrance";

/** Ten digits and the zero again, so a wheel can turn from 9 to 0 without running backwards. */
const WHEEL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

/**
 * A number whose digits roll to their new value like a mechanical counter. Separators, signs
 * and currency symbols hold still, and assistive tech reads the plain formatted value.
 */
const props = withDefaults(
  defineProps<{
    /** The number to show. Each digit rolls to its new value when this changes. */
    value: number;
    /** `Intl.NumberFormat` options: currency, unit, compact notation, fraction digits and so on. */
    format?: Intl.NumberFormatOptions;
    /** BCP 47 locale. Fixed by default so the server and the browser print the same string. */
    locale?: string;
    /** Set to `polite` to have screen readers announce each new value. Off by default. */
    announce?: OdometerAnnounce;
  }>(),
  { format: undefined, locale: "en-US", announce: "off" },
);

/** Equal options given as a new object must not rebuild the formatter. */
const formatKey = computed(() => JSON.stringify(props.format ?? {}));
const formatter = computed(
  () => new Intl.NumberFormat(props.locale, JSON.parse(formatKey.value) as Intl.NumberFormatOptions),
);
const columns = computed(() => toColumns(formatter.value.formatToParts(props.value)));
const track = shallowRef(advanceTrack(null, columns.value, props.value));
/** Columns that were there at first; any other one fades in when it appears. */
const firstKeys = new Set(columns.value.map((column) => column.key));

watch(columns, (next) => {
  track.value = advanceTrack(track.value, next, props.value);
});

function wheelVars(column: OdometerColumn) {
  return { "--pz-odo-turn": track.value.turns[column.key] ?? Number(column.char), "--pz-odo-place": column.place };
}

function newMark(column: OdometerColumn): "" | undefined {
  return firstKeys.has(column.key) ? undefined : "";
}
</script>

<template>
  <span class="pz-odometer">
    <span class="pz-sr" :aria-live="announce" aria-atomic="true">{{ formatter.format(value) }}</span>
    <span class="pz-odometer__visual" aria-hidden="true">
      <template v-for="column in columns" :key="column.key">
        <span v-if="column.isDigit" class="pz-odometer__digit" :data-new="newMark(column)">
          <span class="pz-odometer__rest">{{ column.char }}</span>
          <span class="pz-odometer__window">
            <span class="pz-odometer__wheel" :style="wheelVars(column)">
              <span v-for="(digit, index) in WHEEL" :key="index">{{ digit }}</span>
            </span>
          </span>
        </span>
        <span v-else class="pz-odometer__symbol" :data-new="newMark(column)">{{ column.char }}</span>
      </template>
    </span>
  </span>
</template>
