<script setup lang="ts">
import { computed, ref, useId, useSlots } from "vue";

type SubmitStatus = "idle" | "pending" | "success" | "error";

/**
 * Email capture with a consent line. Success and failure are shown beside the field and announced.
 * `onSubscribe` is a function prop, not an emit: the form awaits it to show pending, success and failure.
 */
const props = withDefaults(
  defineProps<{
    /** Called with the trimmed address. Return a promise to show a pending state; reject or throw to show the error. */
    onSubscribe: (email: string) => void | Promise<void>;
    label?: string;
    placeholder?: string;
    submitLabel?: string;
    pendingLabel?: string;
    /** Consent line under the field: what will be sent and how to stop it. The `#hint` slot wins (inline content only). */
    hint?: string;
    successMessage?: string;
    errorMessage?: string;
    invalidMessage?: string;
  }>(),
  {
    label: "Email address",
    submitLabel: "Subscribe",
    pendingLabel: "Subscribing…",
    successMessage: "You are subscribed. Check your inbox to confirm.",
    errorMessage: "We could not subscribe you. Check your connection and try again.",
    invalidMessage: "Enter an email address like name@example.com.",
  },
);

const slots = useSlots();
const baseId = useId();
const input = ref<HTMLInputElement | null>(null);
const status = ref<SubmitStatus>("idle");
const message = ref("");

const isPending = computed(() => status.value === "pending");
const hintId = `${baseId}-hint`;
const statusId = `${baseId}-status`;
// Plain functions, not computed: whether a slot is filled is not reactive, so it is read on every render.
const hasHint = () => Boolean(props.hint || slots.hint);
const describedBy = () => (hasHint() ? `${hintId} ${statusId}` : statusId);

function fail(text: string) {
  status.value = "error";
  message.value = text;
  input.value?.focus();
}

async function handleSubmit() {
  const field = input.value;
  if (!field || isPending.value) return;
  const email = field.value.trim();
  if (!email || !field.validity.valid) return fail(props.invalidMessage);
  status.value = "pending";
  message.value = "";
  try {
    await props.onSubscribe(email);
    field.value = "";
    status.value = "success";
    message.value = props.successMessage;
  } catch {
    fail(props.errorMessage);
  }
}
</script>

<template>
  <div class="pz-section pz-newsletter">
    <form class="pz-newsletter__form" novalidate @submit.prevent="handleSubmit">
      <label class="pz-label" :for="`${baseId}-email`">{{ label }}</label>
      <div class="pz-newsletter__row">
        <input
          :id="`${baseId}-email`"
          ref="input"
          class="pz-field__input pz-newsletter__input"
          type="email"
          name="email"
          autocomplete="email"
          dir="auto"
          required
          :placeholder="placeholder"
          :aria-invalid="status === 'error' ? true : undefined"
          :aria-describedby="describedBy()"
        />
        <button type="submit" class="pz-btn pz-newsletter__submit" data-variant="primary" data-size="md" :aria-disabled="isPending">
          {{ isPending ? pendingLabel : submitLabel }}
        </button>
      </div>
      <p v-if="hasHint()" :id="hintId" class="pz-hint">
        <slot name="hint">{{ hint }}</slot>
      </p>
      <p :id="statusId" class="pz-newsletter__status" role="status" :data-state="status">
        <span v-if="status === 'success'" class="pz-mark" data-included="true" aria-hidden="true" />{{ message }}
      </p>
    </form>
  </div>
</template>
