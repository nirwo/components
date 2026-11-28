<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { controlAttrs, describedBy, invalidState, rootAttrs } from "./lib/attrs";
import type { PasswordStrength, PasswordStrengthLabels } from "./types/forms";

const STRENGTH_STEPS = [1, 2, 3, 4] as const;
const DEFAULT_STRENGTH_LABELS: PasswordStrengthLabels = ["Too easy to guess", "Weak", "Fair", "Good", "Strong"];

defineOptions({ inheritAttrs: false });

/**
 * A password box with a show/hide toggle and, when scored, a labelled strength meter.
 * Native attributes and listeners (`name`, `required`, `autocomplete`, ...) go to the `<input>`.
 * Use `v-model` for the password, or leave it unbound and pass `defaultValue`.
 */
const props = defineProps<{
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  /** Shows the strength meter. Score it yourself; 0 is weakest, 4 strongest. */
  strength?: PasswordStrength;
  /** Five names for the scores 0 to 4, to replace or translate the defaults. */
  strengthLabels?: PasswordStrengthLabels;
  /** Password filled in at first when `v-model` is not bound. */
  defaultValue?: string;
  /** Id of the `<input>`. Generated when omitted. */
  id?: string;
}>();

const model = defineModel<string>();
const autoId = useId();
const inner = ref(props.defaultValue ?? "");
const isVisible = ref(false);

const inputId = computed(() => props.id ?? autoId);
const current = computed(() => model.value ?? inner.value);
const note = computed(() => props.error ?? props.hint);
const levels = computed(() => props.strengthLabels ?? DEFAULT_STRENGTH_LABELS);
const noteId = computed(() => (note.value ? `${inputId.value}-note` : undefined));
const strengthId = computed(() => (props.strength === undefined ? undefined : `${inputId.value}-strength`));

function onInput(event: Event) {
  const next = (event.target as HTMLInputElement).value;
  inner.value = next;
  model.value = next;
}
</script>

<template>
  <div class="pz-password" v-bind="rootAttrs($attrs)">
    <label class="pz-label" :for="inputId">{{ label }}</label>
    <div class="pz-password__wrap">
      <input
        :id="inputId"
        class="pz-password__input"
        :type="isVisible ? 'text' : 'password'"
        dir="ltr"
        autocapitalize="none"
        spellcheck="false"
        :value="current"
        v-bind="controlAttrs($attrs)"
        :aria-invalid="invalidState($attrs, Boolean(error))"
        :aria-describedby="describedBy($attrs, noteId, strengthId)"
        @input="onInput"
      />
      <button
        type="button"
        class="pz-password__toggle"
        :aria-pressed="isVisible"
        aria-label="Show password"
        @click="isVisible = !isVisible"
      >
        <svg class="pz-password__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="2.75" />
          <path v-if="isVisible" d="M4 4l16 16" />
        </svg>
      </button>
    </div>
    <p v-if="strength !== undefined" :id="strengthId" class="pz-password__strength" :data-strength="strength">
      <span class="pz-password__bars" aria-hidden="true">
        <span v-for="step in STRENGTH_STEPS" :key="step" class="pz-password__bar" :data-on="step <= strength ? '' : undefined" />
      </span>
      <span class="pz-password__level" aria-live="polite">Strength: {{ levels[strength] }}</span>
    </p>
    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </div>
</template>
