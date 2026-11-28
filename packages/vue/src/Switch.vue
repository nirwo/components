<script setup lang="ts">
import { ref } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import { controlAttrs, rootAttrs } from "./lib/attrs";

/**
 * On/off setting that applies immediately.
 * `class` and `style` go to the label; every other attribute and listener goes to the input.
 * Use `v-model` for the checked state, or leave it unbound and pass `defaultChecked`.
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    /** Checked at first when `v-model` is not bound. */
    defaultChecked?: boolean;
    /** The checked state, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: boolean;
  }>(),
  { modelValue: undefined },
);

const emit = defineEmits<{
  /** The control was switched. */
  "update:modelValue": [isChecked: boolean];
}>();
const isChecked = useControlled(() => props.modelValue, props.defaultChecked, (next) => emit("update:modelValue", next));
const control = ref<HTMLInputElement | null>(null);
const resync = useNativeSync(control, () => isChecked.value);

function onChange(event: Event) {
  isChecked.value = (event.target as HTMLInputElement).checked;
  resync();
}
</script>

<template>
  <label class="pz-switch" v-bind="rootAttrs($attrs)">
    <input
      v-bind="controlAttrs($attrs)"
      ref="control"
      type="checkbox" role="switch"
      :checked="isChecked"
      @change="onChange"
    />{{ label }}
  </label>
</template>
