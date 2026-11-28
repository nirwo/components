<script setup lang="ts" generic="T extends string">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import type { RadioCardOption } from "./types/forms";

/**
 * Pick one option when each needs a title and a sentence of explanation. Arrow keys move the selection.
 * Use `v-model` for the selected value, or leave it unbound and pass `defaultValue`.
 */
const props = defineProps<{
  label: string;
  options: ReadonlyArray<RadioCardOption<T>>;
  /** Value selected at first when `v-model` is not bound. */
  defaultValue?: T;
  hint?: string;
  /** Form field name. Generated when omitted. */
  name?: string;
  /** The selected value, as bound by `v-model`. While it is bound it is always what shows. */
  modelValue?: T;
}>();

const emit = defineEmits<{
  /** A card was chosen. */
  "update:modelValue": [value: T];
}>();
const autoId = useId();

const selected = useControlled(
  () => props.modelValue,
  props.defaultValue,
  (next: T) => emit("update:modelValue", next),
);
const group = ref<HTMLElement | null>(null);
const resync = useNativeSync(group, (radio) => radio.value === selected.value);
const hintId = computed(() => (props.hint ? `${autoId}-hint` : undefined));

function choose(next: T) {
  selected.value = next;
  resync();
}
</script>

<template>
  <fieldset ref="group" class="pz-radio-cards" :aria-describedby="hintId">
    <legend class="pz-label">{{ label }}</legend>
    <div class="pz-radio-cards__grid">
      <label v-for="option in options" :key="option.value" class="pz-radio-cards__card">
        <input
          type="radio"
          class="pz-radio-cards__input"
          :name="name ?? autoId"
          :value="option.value"
          :checked="option.value === selected"
          :disabled="option.isDisabled"
          @change="choose(option.value)"
        />
        <span class="pz-radio-cards__mark" aria-hidden="true" />
        <span class="pz-radio-cards__text">
          <span class="pz-radio-cards__title" dir="auto">{{ option.title }}</span>
          <span v-if="option.description" class="pz-radio-cards__description" dir="auto">{{ option.description }}</span>
        </span>
        <span v-if="option.meta" class="pz-radio-cards__meta">{{ option.meta }}</span>
      </label>
    </div>
    <p v-if="hint" :id="hintId" class="pz-hint">{{ hint }}</p>
  </fieldset>
</template>
