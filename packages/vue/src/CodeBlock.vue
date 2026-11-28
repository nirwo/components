<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";

import Button from "./Button.vue";

const COPY_FEEDBACK_MS = 2000;

type CopyStatus = "idle" | "copied" | "failed";

/** A snippet to read or copy. Long lines scroll sideways inside the block. */
const props = withDefaults(
  defineProps<{
    code: string;
    /** Shown in the header and used to name the block. */
    filename?: string;
    /** Names the scrollable code area when there is no filename. */
    label?: string;
    copyLabel?: string;
    copiedLabel?: string;
    copyFailedLabel?: string;
  }>(),
  {
    label: "Code",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    copyFailedLabel: "Could not copy. Select the text instead.",
  },
);

const status = ref<CopyStatus>("idle");
const message = computed(() => {
  const messages: Record<CopyStatus, string> = { idle: "", copied: props.copiedLabel, failed: props.copyFailedLabel };
  return messages[status.value];
});

let timer: number | undefined;

/** Shows the outcome, then clears it after a moment. */
function show(next: CopyStatus) {
  status.value = next;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => (status.value = "idle"), COPY_FEEDBACK_MS);
}

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code);
    show("copied");
  } catch {
    // Clipboard access can be refused by the browser or the page's permissions; the user is told in the status.
    show("failed");
  }
}

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <div class="pz-code">
    <div class="pz-code__head">
      <span v-if="filename" class="pz-code__name" dir="ltr">{{ filename }}</span>
      <span class="pz-code__status" role="status" :data-status="status">{{ message }}</span>
      <Button variant="quiet" size="sm" class="pz-code__copy" @click="copy">{{ copyLabel }}</Button>
    </div>
    <pre class="pz-code__pre" role="region" :aria-label="filename ?? label" tabindex="0" dir="ltr"><code
      class="pz-code__code">{{ code }}</code></pre>
  </div>
</template>
