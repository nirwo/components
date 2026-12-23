<script setup lang="ts">
import { ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import { irisFrom } from "./lib/iris-from";
import type { HueOption } from "./types/motion-light";

/**
 * Named hues to recolour a scope with. Arrow keys move the choice. Bind `v-model` to the scope's
 * `hue`; the new colours open as a circle out of the chosen swatch.
 */
const props = defineProps<{
  label: string;
  options: ReadonlyArray<HueOption>;
  /** Hue marked at first when `v-model` is not bound. */
  defaultValue?: number;
  /** The hue in use, as bound by `v-model`. It may match no option, for example while a slider sets it. */
  modelValue?: number;
}>();

const emit = defineEmits<{
  /** A hue was chosen. */
  "update:modelValue": [hue: number];
}>();
const name = useId();
const selected = useControlled<number, number | undefined>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const group = ref<HTMLElement | null>(null);
const resync = useNativeSync(group, (radio) => Number(radio.value) === selected.value);

function choose(event: Event, hue: number) {
  irisFrom(event.currentTarget as Element, () => {
    selected.value = hue;
    resync();
  });
}
</script>

<template>
  <fieldset ref="group" class="pz-hues">
    <legend class="pz-label">{{ label }}</legend>
    <div class="pz-hues__list">
      <label v-for="option in options" :key="option.hue" class="pz-hues__option" :style="{ '--pz-swatch': option.hue }">
        <input
          type="radio"
          :name="name"
          :value="option.hue"
          :checked="option.hue === selected"
          @change="choose($event, option.hue)"
        />{{ option.label }}
      </label>
    </div>
  </fieldset>
</template>
