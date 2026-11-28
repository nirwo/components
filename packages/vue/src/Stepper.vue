<script setup lang="ts">
import { computed } from "vue";

import type { StepperStep } from "./types/navigation";

type StepStatus = "done" | "current" | "upcoming";

const STATUS_TEXT: Record<StepStatus, string> = { done: "Done", current: "In progress", upcoming: "Not started" };

/**
 * Shows progress through a short, ordered flow: what is done, where you are, and what is left.
 * Listen with `@step-select` to turn each step into a button that reports its id.
 */
const props = defineProps<{
  /** Accessible name for the flow, e.g. "Publish an episode". */
  label: string;
  /** Steps in the order the user completes them. */
  steps: ReadonlyArray<StepperStep>;
  /** Id of the step in progress. Steps before it count as done. */
  value: string;
  /** Set by `@step-select`. When a listener is bound, each step becomes a button that reports its id. */
  onStepSelect?: (id: string) => void;
}>();

const currentIndex = computed(() => props.steps.findIndex((step) => step.id === props.value));
const isSelectable = computed(() => props.onStepSelect !== undefined);

function statusOf(index: number): StepStatus {
  if (index < currentIndex.value) return "done";
  if (index === currentIndex.value) return "current";
  return "upcoming";
}
</script>

<template>
  <div role="group" :aria-label="label" class="pz-stepper">
    <ol class="pz-stepper__list">
      <li
        v-for="(step, index) in steps"
        :key="step.id"
        class="pz-stepper__step"
        :data-status="statusOf(index)"
        :aria-current="statusOf(index) === 'current' ? 'step' : undefined"
      >
        <component
          :is="isSelectable ? 'button' : 'div'"
          :type="isSelectable ? 'button' : undefined"
          class="pz-stepper__item"
          @click="onStepSelect?.(step.id)"
        >
          <span class="pz-stepper__marker" aria-hidden="true">
            <span v-if="statusOf(index) === 'done'" class="pz-stepper__check" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span class="pz-stepper__text">
            <span class="pz-stepper__label">{{ step.label }}</span>
            <span class="pz-sr">({{ STATUS_TEXT[statusOf(index)] }})</span>
            <span v-if="step.description" class="pz-stepper__detail">{{ step.description }}</span>
          </span>
        </component>
        <span class="pz-stepper__line" aria-hidden="true" />
      </li>
    </ol>
  </div>
</template>
