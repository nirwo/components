<script setup lang="ts">
import { computed, ref } from "vue";

import { useNativeSync } from "./composables/useNativeSync";
import { controlAttrs, rootAttrs } from "./lib/attrs";

/**
 * On/off setting that applies immediately.
 * `class` and `style` go to the label; every other attribute and listener goes to the input.
 * Use `v-model` for the checked state, or leave it unbound and pass `defaultChecked`.
 */
defineOptions({ inheritAttrs: false });

const props = defineProps<{
  label: string;
  /** Checked at first when `v-model` is not bound. */
  defaultChecked?: boolean;
}>();

const model = defineModel<boolean | undefined>({ default: undefined });
const inner = ref(props.defaultChecked);
const isChecked = computed(() => model.value ?? inner.value);
const control = ref<HTMLInputElement | null>(null);
const resync = useNativeSync(control, () => isChecked.value);

function onChange(event: Event) {
  const next = (event.target as HTMLInputElement).checked;
  inner.value = next;
  model.value = next;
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
