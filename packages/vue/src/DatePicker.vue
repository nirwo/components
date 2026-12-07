<script setup lang="ts">
import { computed, ref, useId } from "vue";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function parseIso(iso: string | undefined): Date | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function toIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatReadable(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Calendar date picker with month stepping, keyboard navigation, and min/max bounds. */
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
const dialogId = computed(() => `${triggerId.value}-cal`);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${triggerId.value}-note` : undefined));

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const todayIso = toIso(today);

const innerValue = ref(props.defaultValue);
const currentIso = computed(() => props.modelValue ?? innerValue.value);
const selectedDate = computed(() => parseIso(currentIso.value));

const anchor = selectedDate.value ?? today;
const viewYear = ref(anchor.getFullYear());
const viewMonth = ref(anchor.getMonth());
const isOpen = ref(false);
const wrapRef = ref<HTMLDivElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);

const monthLabel = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
);

const days = computed(() => {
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
  return cells;
});

function isOutOfBounds(iso: string) {
  return Boolean((props.min && iso < props.min) || (props.max && iso > props.max));
}

function stepMonth(delta: number) {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function selectIso(iso: string) {
  if (iso && isOutOfBounds(iso)) return;
  innerValue.value = iso;
  emit("update:modelValue", iso);
  isOpen.value = false;
  triggerRef.value?.focus();
}

function toggleOpen() {
  if (!isOpen.value && selectedDate.value) {
    viewYear.value = selectedDate.value.getFullYear();
    viewMonth.value = selectedDate.value.getMonth();
  }
  isOpen.value = !isOpen.value;
}

function onPanelKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    event.preventDefault();
    isOpen.value = false;
    triggerRef.value?.focus();
  } else if (event.key === "PageUp") {
    event.preventDefault();
    stepMonth(-1);
  } else if (event.key === "PageDown") {
    event.preventDefault();
    stepMonth(1);
  }
}

function onFocusOut(event: FocusEvent) {
  if (!wrapRef.value?.contains(event.relatedTarget as Node | null)) {
    isOpen.value = false;
  }
}
</script>

<template>
  <div ref="wrapRef" class="pz-datepicker" @focusout="onFocusOut">
    <label class="pz-label" :for="triggerId">{{ label }}</label>
    <button
      ref="triggerRef"
      :id="triggerId"
      type="button"
      :disabled="isDisabled"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      :aria-controls="dialogId"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="noteId"
      class="pz-datepicker__trigger"
      :data-empty="!selectedDate ? '' : undefined"
      @click="toggleOpen"
    >
      <span class="pz-datepicker__value">{{ selectedDate ? formatReadable(selectedDate) : placeholder }}</span>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" class="pz-datepicker__icon">
        <rect x="3" y="4.5" width="14" height="12.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6" />
        <path d="M3 8.5h14M7 2.5v3M13 2.5v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      </svg>
    </button>

    <div v-if="isOpen" :id="dialogId" role="dialog" :aria-label="`Choose ${label}`" class="pz-datepicker__panel" @keydown="onPanelKeyDown">
      <div class="pz-datepicker__head">
        <button type="button" class="pz-datepicker__nav" aria-label="Previous month" @click="stepMonth(-1)">‹</button>
        <span class="pz-datepicker__month">{{ monthLabel }}</span>
        <button type="button" class="pz-datepicker__nav" aria-label="Next month" @click="stepMonth(1)">›</button>
      </div>
      <div class="pz-datepicker__weekdays" aria-hidden="true">
        <span v-for="day in WEEKDAYS" :key="day">{{ day }}</span>
      </div>
      <div class="pz-datepicker__grid" role="grid" :aria-label="monthLabel">
        <button
          v-for="cell in days"
          :key="cell.iso"
          type="button"
          :disabled="isOutOfBounds(cell.iso)"
          :aria-pressed="cell.iso === currentIso"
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
      <div class="pz-datepicker__foot">
        <button type="button" class="pz-datepicker__today" :disabled="isOutOfBounds(todayIso)" @click="selectIso(todayIso)">Today</button>
        <button v-if="currentIso" type="button" class="pz-datepicker__clear" @click="selectIso('')">Clear</button>
      </div>
    </div>

    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </div>
</template>
