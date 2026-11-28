<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import { controlAttrs, rootAttrs } from "./lib/attrs";

defineOptions({ inheritAttrs: false });

/**
 * A search box with a clear button once there is something to clear.
 * Native attributes and listeners (`name`, `placeholder`, `autocomplete`, ...) go to the `<input>`.
 * Use `v-model` for the query, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    /** Keep the label for screen readers only, when the icon and placeholder make the purpose plain. */
    isLabelHidden?: boolean;
    /** Query shown at first when `v-model` is not bound. */
    defaultValue?: string;
    /** Keys that focus this field elsewhere in the app, e.g. "/". Shown while the field is empty. The `shortcut` slot wins. */
    shortcut?: string;
    /** Id of the `<input>`. Generated when omitted. */
    id?: string;
    /** The query, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: string;
  }>(),
  { isLabelHidden: false },
);

const emit = defineEmits<{
  /** The query was edited or cleared. */
  "update:modelValue": [query: string];
}>();
const autoId = useId();
const input = ref<HTMLInputElement | null>(null);

const inputId = computed(() => props.id ?? autoId);
const current = useControlled(() => props.modelValue, props.defaultValue ?? "", (next) => emit("update:modelValue", next));
const resync = useNativeSync(input, () => current.value);

function update(next: string) {
  current.value = next;
  resync();
}

function clear() {
  update("");
  input.value?.focus();
}
</script>

<template>
  <div class="pz-search" v-bind="rootAttrs($attrs)">
    <label :class="isLabelHidden ? 'pz-sr' : 'pz-label'" :for="inputId">{{ label }}</label>
    <div class="pz-search__wrap" :data-bare="isLabelHidden ? '' : undefined">
      <svg class="pz-search__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zm4.7-1.8L20 20" />
      </svg>
      <input
        :id="inputId"
        ref="input"
        class="pz-search__input"
        type="search"
        dir="auto"
        enterkeyhint="search"
        :value="current"
        v-bind="controlAttrs($attrs)"
        @input="update(($event.target as HTMLInputElement).value)"
      />
      <button v-if="current !== ''" type="button" class="pz-search__clear" aria-label="Clear search" @click="clear">
        <span class="pz-search__cross" aria-hidden="true" />
      </button>
      <kbd v-if="current === '' && ($slots.shortcut || shortcut)" class="pz-search__shortcut">
        <slot name="shortcut">{{ shortcut }}</slot>
      </kbd>
    </div>
  </div>
</template>
