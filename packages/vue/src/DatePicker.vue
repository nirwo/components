<script setup lang="ts">
import { computed, nextTick, ref, useId } from "vue";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function parseIso(iso: string | undefined): Date | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // new Date() rolls 2026-02-31 over to March, so a date that does not read back the same is not a date.
  return toIso(d) === iso ? d : null;
}

function toIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatReadable(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Moves by whole months and keeps the day where it can: January 31 goes to February 28. */
function addMonths(date: Date, months: number): Date {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
}

/** The day a key moves to, or null when the key is not a calendar key. */
function dayForKey(event: KeyboardEvent, from: Date): Date | null {
  const forward = getComputedStyle(event.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1;
  switch (event.key) {
    case "ArrowRight":
      return addDays(from, forward);
    case "ArrowLeft":
      return addDays(from, -forward);
    case "ArrowDown":
      return addDays(from, 7);
    case "ArrowUp":
      return addDays(from, -7);
    case "Home":
      return addDays(from, -from.getDay());
    case "End":
      return addDays(from, 6 - from.getDay());
    case "PageUp":
      return addMonths(from, event.shiftKey ? -12 : -1);
    case "PageDown":
      return addMonths(from, event.shiftKey ? 12 : 1);
    default:
      return null;
  }
}

/**
 * Calendar date picker with month stepping, keyboard navigation, and min/max bounds.
 * In the calendar, arrow keys move by day and week, Home and End go to the ends of the week, and
 * Page Up and Page Down move by month, or by year with Shift.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    modelValue?: string;
    defaultValue?: string;
    min?: string;
    max?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    isDisabled?: boolean;
    id?: string;
  }>(),
  { modelValue: undefined, defaultValue: "", placeholder: "Choose a date", isDisabled: false },
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const autoId = useId();
const triggerId = computed(() => props.id ?? autoId);
const labelId = computed(() => `${triggerId.value}-label`);
const valueId = computed(() => `${triggerId.value}-value`);
const dialogId = computed(() => `${triggerId.value}-cal`);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${triggerId.value}-note` : undefined));

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const todayIso = toIso(today);

const innerValue = ref(props.defaultValue);
const currentIso = computed(() => props.modelValue ?? innerValue.value);
const selectedDate = computed(() => parseIso(currentIso.value));

function isOutOfBounds(iso: string) {
  return Boolean((props.min && iso < props.min) || (props.max && iso > props.max));
}

function clampToBounds(iso: string) {
  if (props.min && iso < props.min) return props.min;
  if (props.max && iso > props.max) return props.max;
  return iso;
}

// The one day in the tab order. The calendar shows the month it is in.
const activeIso = ref(clampToBounds(toIso(selectedDate.value ?? today)));
const activeDate = computed(() => parseIso(activeIso.value) ?? today);
const viewYear = computed(() => activeDate.value.getFullYear());
const viewMonth = computed(() => activeDate.value.getMonth());
const isOpen = ref(false);
/** Changing month removes the focused day, which looks like focus leaving the picker. */
let isMovingFocus = false;
const wrapRef = ref<HTMLDivElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const gridRef = ref<HTMLDivElement | null>(null);

const monthLabel = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
);

const weeks = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay();
  const totalDays = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const prevTotal = new Date(viewYear.value, viewMonth.value, 0).getDate();
  const cells: Array<{ iso: string; day: number; inMonth: boolean; readable: string }> = [];

  for (let i = firstDay - 1; i >= 0; i -= 1) {
    const d = new Date(viewYear.value, viewMonth.value - 1, prevTotal - i);
    cells.push({ iso: toIso(d), day: d.getDate(), inMonth: false, readable: formatReadable(d) });
  }
  for (let day = 1; day <= totalDays; day += 1) {
    const d = new Date(viewYear.value, viewMonth.value, day);
    cells.push({ iso: toIso(d), day, inMonth: true, readable: formatReadable(d) });
  }
  const trailing = (7 - (cells.length % 7)) % 7;
  for (let day = 1; day <= trailing; day += 1) {
    const d = new Date(viewYear.value, viewMonth.value + 1, day);
    cells.push({ iso: toIso(d), day, inMonth: false, readable: formatReadable(d) });
  }
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
});

const canGoBack = computed(() => !props.min || toIso(new Date(viewYear.value, viewMonth.value, 0)) >= props.min);
const canGoForward = computed(() => !props.max || toIso(new Date(viewYear.value, viewMonth.value + 1, 1)) <= props.max);

function stepMonth(delta: -1 | 1) {
  const canStep = delta < 0 ? canGoBack.value : canGoForward.value;
  if (canStep) activeIso.value = clampToBounds(toIso(addMonths(activeDate.value, delta)));
}

/** Opening and the arrow keys move focus to the active day. The month buttons keep focus on themselves. */
async function focusActiveDay() {
  isMovingFocus = true;
  await nextTick();
  isMovingFocus = false;
  gridRef.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
}

function selectIso(iso: string) {
  if (iso && isOutOfBounds(iso)) return;
  innerValue.value = iso;
  emit("update:modelValue", iso);
  isOpen.value = false;
  triggerRef.value?.focus();
}

function toggleOpen() {
  isOpen.value = !isOpen.value;
  if (!isOpen.value) return;
  activeIso.value = clampToBounds(toIso(selectedDate.value ?? today));
  void focusActiveDay();
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== "Escape" || !isOpen.value) return;
  event.preventDefault();
  isOpen.value = false;
  triggerRef.value?.focus();
}

function onGridKeyDown(event: KeyboardEvent) {
  const next = dayForKey(event, activeDate.value);
  if (!next) return;
  event.preventDefault();
  activeIso.value = clampToBounds(toIso(next));
  void focusActiveDay();
}

function onFocusOut(event: FocusEvent) {
  if (!isMovingFocus && !wrapRef.value?.contains(event.relatedTarget as Node | null)) {
    isOpen.value = false;
  }
}
</script>

<template>
  <!-- tabindex: Safari does not focus a clicked button. Focus lands here instead of leaving, so the panel stays open. -->
  <div ref="wrapRef" class="pz-datepicker" tabindex="-1" @focusout="onFocusOut" @keydown="onKeyDown">
    <label :id="labelId" class="pz-label" :for="triggerId">{{ label }}</label>
    <button
      ref="triggerRef"
      :id="triggerId"
      type="button"
      :disabled="isDisabled"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      :aria-controls="isOpen ? dialogId : undefined"
      :aria-labelledby="`${labelId} ${valueId}`"
      :aria-describedby="noteId"
      class="pz-datepicker__trigger"
      :data-empty="!selectedDate ? '' : undefined"
      :data-invalid="error ? '' : undefined"
      @click="toggleOpen"
    >
      <span :id="valueId" class="pz-datepicker__value">{{ selectedDate ? formatReadable(selectedDate) : placeholder }}</span>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" class="pz-datepicker__icon">
        <rect x="3" y="4.5" width="14" height="12.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6" />
        <path d="M3 8.5h14M7 2.5v3M13 2.5v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      </svg>
    </button>

    <div v-if="isOpen" :id="dialogId" role="dialog" :aria-label="`Choose ${label}`" class="pz-datepicker__panel">
      <div class="pz-datepicker__head">
        <button type="button" class="pz-datepicker__nav" aria-label="Previous month" :aria-disabled="canGoBack ? undefined : true" @click="stepMonth(-1)">‹</button>
        <span class="pz-datepicker__month" aria-live="polite">{{ monthLabel }}</span>
        <button type="button" class="pz-datepicker__nav" aria-label="Next month" :aria-disabled="canGoForward ? undefined : true" @click="stepMonth(1)">›</button>
      </div>
      <div class="pz-datepicker__weekdays" aria-hidden="true">
        <span v-for="day in WEEKDAYS" :key="day">{{ day }}</span>
      </div>
      <div ref="gridRef" class="pz-datepicker__grid" role="grid" :aria-label="monthLabel" @keydown="onGridKeyDown">
        <div v-for="week in weeks" :key="week[0]!.iso" role="row" class="pz-datepicker__week">
          <button
            v-for="cell in week"
            :key="cell.iso"
            type="button"
            role="gridcell"
            :tabindex="cell.iso === activeIso ? 0 : -1"
            :disabled="isOutOfBounds(cell.iso)"
            :aria-selected="cell.iso === currentIso"
            :aria-current="cell.iso === todayIso ? 'date' : undefined"
            :aria-label="cell.readable"
            :data-outside="!cell.inMonth ? '' : undefined"
            :data-today="cell.iso === todayIso ? '' : undefined"
            class="pz-datepicker__day"
            @click="selectIso(cell.iso)"
          >
            {{ cell.day }}
          </button>
        </div>
      </div>
      <div class="pz-datepicker__foot">
        <button type="button" class="pz-datepicker__today" :disabled="isOutOfBounds(todayIso)" @click="selectIso(todayIso)">Today</button>
        <button v-if="currentIso" type="button" class="pz-datepicker__clear" @click="selectIso('')">Clear</button>
      </div>
    </div>

    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </div>
</template>
