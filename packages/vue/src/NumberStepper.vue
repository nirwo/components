<script setup lang="ts">
import { computed, ref, useAttrs, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import { controlAttrs, describedBy, hasFlag, invalidState, rootAttrs } from "./lib/attrs";

defineOptions({ inheritAttrs: false });

/**
 * A small whole or stepped number, adjustable by typing, arrow keys, or the minus and plus buttons.
 * Native attributes and listeners (`required`, `autocomplete`, ...) go to the `<input>`;
 * a `disabled` attribute disables the buttons too, like `isDisabled`.
 * Use `v-model` for the number, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    min?: number;
    max?: number;
    step?: number;
    /** Number shown at first when `v-model` is not bound. Defaults to `min`. */
    defaultValue?: number;
    hint?: string;
    /** When set, replaces the hint and marks the input invalid. */
    error?: string;
    /** Form field name. */
    name?: string;
    isDisabled?: boolean;
    /** Id of the `<input>`. Generated when omitted. */
    id?: string;
    /** The number, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: number;
  }>(),
  { min: 0, max: Number.MAX_SAFE_INTEGER, step: 1, isDisabled: false },
);

const emit = defineEmits<{
  /** A usable number inside the range was typed or stepped to. */
  "update:modelValue": [value: number];
}>();
const attrs = useAttrs();
const autoId = useId();
const inputId = computed(() => props.id ?? autoId);
/** Off through the prop or through a native `disabled` attribute. Read while rendering: attrs are not reactive. */
const isOff = () => props.isDisabled || hasFlag(attrs, "disabled");

const decimals = computed(() => String(props.step).split(".")[1]?.length ?? 0);

/** Clamps to the range and trims floating-point noise to the precision of `step`. */
function tidy(raw: number): number {
  const clamped = Math.min(props.max, Math.max(props.min, raw));
  return Number(clamped.toFixed(decimals.value));
}

const current = useControlled(() => props.modelValue, tidy(props.defaultValue ?? props.min), (next) => emit("update:modelValue", next));
/** What the user is mid-way through typing; null when the box mirrors the committed value. */
const draft = ref<string | null>(null);

const control = ref<HTMLInputElement | null>(null);
/** Leaves the box alone while it already reads as the committed number, e.g. "5.0" for 5. */
const resync = useNativeSync(control, (box) =>
  Number(box.value) === current.value ? undefined : String(current.value),
);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${inputId.value}-note` : undefined));

function commit(raw: number) {
  draft.value = null;
  current.value = tidy(raw);
  resync();
}

function onType(event: Event) {
  const text = (event.target as HTMLInputElement).value;
  const typed = Number(text);
  const isUsable = text.trim() !== "" && Number.isFinite(typed) && typed >= props.min && typed <= props.max;
  if (isUsable) commit(typed);
  else draft.value = text;
}

/** Puts the committed number back when the box was left holding something unusable. */
function onBlur(event: Event) {
  draft.value = null;
  (event.target as HTMLInputElement).value = String(current.value);
}
</script>

<template>
  <div class="pz-numstep" v-bind="rootAttrs($attrs)">
    <label class="pz-label" :for="inputId">{{ label }}</label>
    <div class="pz-numstep__row" :data-invalid="error ? '' : undefined">
      <button
        type="button"
        class="pz-numstep__button"
        :aria-label="`Decrease ${label}`"
        :disabled="isOff() || current <= min"
        @click="commit(current - step)"
      >
        <span class="pz-numstep__glyph" aria-hidden="true" />
      </button>
      <input
        :id="inputId"
        ref="control"
        class="pz-numstep__input"
        type="number"
        :inputmode="decimals > 0 ? 'decimal' : 'numeric'"
        :name="name"
        :min="min"
        :max="max === Number.MAX_SAFE_INTEGER ? undefined : max"
        :step="step"
        :value="draft ?? current"
        v-bind="controlAttrs($attrs)"
        :disabled="isOff()"
        :aria-invalid="invalidState($attrs, Boolean(error))"
        :aria-describedby="describedBy($attrs, noteId)"
        @input="onType"
        @blur="onBlur"
      />
      <button
        type="button"
        class="pz-numstep__button"
        :aria-label="`Increase ${label}`"
        :disabled="isOff() || current >= max"
        @click="commit(current + step)"
      >
        <span class="pz-numstep__glyph" data-plus="" aria-hidden="true" />
      </button>
    </div>
    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </div>
</template>
