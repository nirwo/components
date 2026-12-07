<script setup lang="ts">
import { computed, ref, useId } from "vue";

export interface ComboboxOption {
  value: string;
  label: string;
  detail?: string;
  isDisabled?: boolean;
}

/** Searchable autocomplete select with keyboard navigation and live filtering. */
const props = withDefaults(
  defineProps<{
    label: string;
    options: ReadonlyArray<ComboboxOption>;
    modelValue?: string;
    defaultValue?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    emptyMessage?: string;
    isDisabled?: boolean;
    id?: string;
  }>(),
  {
    modelValue: undefined,
    defaultValue: "",
    placeholder: "Search or choose…",
    emptyMessage: "No matching options",
    isDisabled: false,
  },
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const autoId = useId();
const inputId = computed(() => props.id ?? autoId);
const listId = computed(() => `${inputId.value}-list`);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${inputId.value}-note` : undefined));

const innerValue = ref(props.defaultValue);
const selectedValue = computed(() => props.modelValue ?? innerValue.value);
const selectedOption = computed(() => props.options.find((opt) => opt.value === selectedValue.value));

const isOpen = ref(false);
const query = ref(selectedOption.value?.label ?? "");
const activeIndex = ref(0);
const wrapRef = ref<HTMLDivElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q || (selectedOption.value && q === selectedOption.value.label.toLowerCase())) return props.options;
  return props.options.filter(
    (opt) => opt.label.toLowerCase().includes(q) || (opt.detail && opt.detail.toLowerCase().includes(q)),
  );
});

const safeActive = computed(() => (filtered.value.length > 0 ? Math.min(activeIndex.value, filtered.value.length - 1) : -1));

function commit(option: ComboboxOption) {
  if (option.isDisabled) return;
  innerValue.value = option.value;
  query.value = option.label;
  isOpen.value = false;
  emit("update:modelValue", option.value);
}

function clear() {
  innerValue.value = "";
  query.value = "";
  activeIndex.value = 0;
  emit("update:modelValue", "");
  inputRef.value?.focus();
}

function onKeyDown(event: KeyboardEvent) {
  const opts = filtered.value;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (!isOpen.value) {
      isOpen.value = true;
      activeIndex.value = 0;
    } else if (opts.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % opts.length;
    }
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (!isOpen.value) {
      isOpen.value = true;
      activeIndex.value = Math.max(0, opts.length - 1);
    } else if (opts.length > 0) {
      activeIndex.value = (activeIndex.value - 1 + opts.length) % opts.length;
    }
  } else if (event.key === "Home" && isOpen.value && opts.length > 0) {
    event.preventDefault();
    activeIndex.value = 0;
  } else if (event.key === "End" && isOpen.value && opts.length > 0) {
    event.preventDefault();
    activeIndex.value = opts.length - 1;
  } else if (event.key === "Enter" && isOpen.value && safeActive.value >= 0) {
    event.preventDefault();
    commit(opts[safeActive.value]!);
  } else if (event.key === "Escape" && isOpen.value) {
    event.preventDefault();
    isOpen.value = false;
    query.value = selectedOption.value?.label ?? "";
  }
}

function onFocusOut(event: FocusEvent) {
  if (!wrapRef.value?.contains(event.relatedTarget as Node | null)) {
    isOpen.value = false;
    query.value = selectedOption.value?.label ?? "";
  }
}
</script>

<template>
  <div ref="wrapRef" class="pz-combobox" @focusout="onFocusOut">
    <label class="pz-label" :for="inputId">{{ label }}</label>
    <div class="pz-combobox__control">
      <input
        ref="inputRef"
        :id="inputId"
        type="text"
        role="combobox"
        autocomplete="off"
        :disabled="isDisabled"
        :aria-expanded="isOpen"
        :aria-controls="listId"
        aria-autocomplete="list"
        :aria-activedescendant="isOpen && safeActive >= 0 ? `${listId}-opt-${safeActive}` : undefined"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="noteId"
        :placeholder="placeholder"
        :value="isOpen ? query : (selectedOption?.label ?? query)"
        class="pz-combobox__input"
        @focus="isOpen = true"
        @input="
          query = ($event.target as HTMLInputElement).value;
          isOpen = true;
          activeIndex = 0;
        "
        @keydown="onKeyDown"
      />
      <button
        v-if="(selectedValue || query) && !isDisabled"
        type="button"
        class="pz-combobox__clear"
        aria-label="Clear selection"
        tabindex="-1"
        @mousedown.prevent
        @click="clear"
      >
        ×
      </button>
      <span class="pz-combobox__chevron" aria-hidden="true" :data-open="isOpen ? '' : undefined" />
    </div>

    <ul v-if="isOpen" :id="listId" role="listbox" :aria-label="label" class="pz-combobox__list">
      <li v-if="filtered.length === 0" class="pz-combobox__empty" role="presentation">{{ emptyMessage }}</li>
      <li
        v-for="(option, index) in filtered"
        v-else
        :id="`${listId}-opt-${index}`"
        :key="option.value"
        role="option"
        :aria-selected="option.value === selectedValue"
        :aria-disabled="option.isDisabled || undefined"
        :data-active="index === safeActive ? '' : undefined"
        class="pz-combobox__option"
        @mouseenter="activeIndex = index"
        @mousedown.prevent="commit(option)"
      >
        <span class="pz-combobox__opt-main">
          <span class="pz-combobox__opt-label">{{ option.label }}</span>
          <span v-if="option.detail" class="pz-combobox__opt-detail">{{ option.detail }}</span>
        </span>
        <svg v-if="option.value === selectedValue" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" class="pz-combobox__check">
          <path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </li>
    </ul>

    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </div>
</template>
