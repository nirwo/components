<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from "vue";

import { headingTag } from "./lib/heading";

import type { ChatMessage, WidgetHeadingLevel } from "./types/widgets";

/**
 * Conversation with an assistant: a scrolling log of both sides and a writing state.
 * The `composer` slot takes the message input, placed under the conversation.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    messages: ReadonlyArray<ChatMessage>;
    /** Shows a placeholder message from the assistant with a blinking caret. */
    isAssistantWriting?: boolean;
    /** Partial reply to show while writing. Not read out until it arrives as a message. */
    draftText?: string;
    assistantName?: string;
    userName?: string;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
  }>(),
  {
    isAssistantWriting: false,
    draftText: "",
    assistantName: "Assistant",
    userName: "You",
    headingLevel: 3,
    emptyText: "Ask a question to start the conversation.",
  },
);

const titleId = useId();
const log = ref<HTMLElement | null>(null);
const heading = computed(() => headingTag(props.headingLevel));

/** Keeps the newest message in view. */
function scrollToEnd() {
  if (log.value) log.value.scrollTop = log.value.scrollHeight;
}

onMounted(scrollToEnd);
watch(() => [props.messages.length, props.isAssistantWriting, props.draftText], scrollToEnd, { flush: "post" });
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
    <div ref="log" class="pz-chat__log" role="log" aria-live="polite" :aria-labelledby="titleId" tabindex="0">
      <p v-if="messages.length === 0 && !isAssistantWriting" class="pz-widget__empty">{{ emptyText }}</p>
      <div v-for="message in messages" :key="message.id" class="pz-chat__message" :data-role="message.role">
        <p class="pz-chat__author">
          {{ message.role === "user" ? userName : assistantName
          }}<span v-if="message.time" class="pz-chat__time">{{ ` at ${message.time}` }}</span>
        </p>
        <p class="pz-chat__bubble" dir="auto">{{ message.text }}</p>
      </div>
      <div v-if="isAssistantWriting" class="pz-chat__message" data-role="assistant">
        <p class="pz-chat__author">{{ assistantName }}</p>
        <p class="pz-chat__bubble">
          <span class="pz-sr">{{ assistantName }} is writing</span>
          <span aria-hidden="true" dir="auto">{{ draftText }}<span class="pz-chat__caret" /></span>
        </p>
      </div>
    </div>
    <div v-if="$slots.composer" class="pz-chat__composer"><slot name="composer" /></div>
  </div>
</template>
