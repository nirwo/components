<script setup lang="ts">
import { computed, ref, useId } from "vue";

import Button from "./Button.vue";
import { headingTag } from "./lib/heading";

import type { StackNotification, WidgetHeadingLevel } from "./types/widgets";

/**
 * Notifications with unread markers, a running count, per-item dismiss and "mark all read".
 * The list is owned by the caller: remove the item on `dismiss`, clear `isUnread` on `markAllRead`.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    items: ReadonlyArray<StackNotification>;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
  }>(),
  { headingLevel: 3, emptyText: "You are all caught up." },
);

const emit = defineEmits<{
  /** The dismiss button of an item was pressed. Payload: the item's id. */
  dismiss: [id: string];
  /** "Mark all read" was pressed while at least one item was unread. */
  markAllRead: [];
}>();

const titleId = useId();
const headingRef = ref<HTMLElement | null>(null);
const unreadCount = computed(() => props.items.filter((item) => item.isUnread).length);
const heading = computed(() => headingTag(props.headingLevel));

/** Keeps keyboard focus in the list when the row holding it is removed. */
function focusNeighbour(button: HTMLButtonElement) {
  const row = button.closest("li");
  const neighbour = row?.nextElementSibling ?? row?.previousElementSibling;
  (neighbour?.querySelector<HTMLButtonElement>("button") ?? headingRef.value)?.focus();
}

function onDismiss(event: MouseEvent, id: string) {
  focusNeighbour(event.currentTarget as HTMLButtonElement);
  emit("dismiss", id);
}

function onMarkAllRead() {
  if (unreadCount.value > 0) emit("markAllRead");
}
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <div class="pz-widget__head">
      <component :is="heading" :id="titleId" ref="headingRef" tabindex="-1" class="pz-widget__title">
        {{ title }}
      </component>
      <span class="pz-badge" :data-tone="unreadCount ? 'primary' : 'neutral'" aria-live="polite">{{
        unreadCount ? `${unreadCount} unread` : "None unread"
      }}</span>
    </div>
    <p v-if="items.length === 0" class="pz-widget__empty">{{ emptyText }}</p>
    <ul class="pz-notes__list">
      <li v-for="item in items" :key="item.id" class="pz-notes__item" :data-unread="item.isUnread ? '' : undefined">
        <span class="pz-notes__mark" aria-hidden="true" />
        <div>
          <p class="pz-notes__title" dir="auto">
            <span v-if="item.isUnread" class="pz-sr">{{ "Unread: " }}</span
            >{{ item.title }}
          </p>
          <p v-if="item.body" class="pz-widget__note" dir="auto">{{ item.body }}</p>
          <time class="pz-notes__time" :datetime="item.dateTime">{{ item.time }}</time>
        </div>
        <button
          type="button"
          class="pz-notes__dismiss"
          :aria-label="`Dismiss: ${item.title}`"
          @click="onDismiss($event, item.id)"
        />
      </li>
    </ul>
    <Button
      v-if="items.length > 0"
      variant="quiet"
      class="pz-widget__action"
      :aria-disabled="unreadCount === 0"
      @click="onMarkAllRead"
    >
      Mark all read
    </Button>
  </div>
</template>
