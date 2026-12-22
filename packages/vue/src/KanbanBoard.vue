<script setup lang="ts">
import { nextTick, ref } from "vue";

export type KanbanTone = "neutral" | "primary" | "ok" | "warn" | "danger";

export interface KanbanCard {
  id: string;
  title: string;
  tag?: string;
  tone?: KanbanTone;
  assignee?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: ReadonlyArray<KanbanCard>;
}

/** Multi-column task board with accessible keyboard and button card movement. */
const props = withDefaults(
  defineProps<{
    columns: ReadonlyArray<KanbanColumn>;
    label?: string;
  }>(),
  { label: "Task board" },
);

const emit = defineEmits<{
  move: [detail: { cardId: string; fromColumnId: string; toColumnId: string }];
}>();

const board = ref<KanbanColumn[]>(props.columns.map((col) => ({ ...col, cards: [...col.cards] })));
const announcement = ref("");
const boardRef = ref<HTMLElement | null>(null);

/**
 * A moved card is drawn again in its new column, which drops keyboard focus. Put it back on the
 * same arrow, or on the other one when the card has reached the last column that way.
 */
async function focusMovedCard(cardId: string, delta: -1 | 1) {
  await nextTick();
  const cards = boardRef.value?.querySelectorAll<HTMLElement>(".pz-kanban__card") ?? [];
  const card = [...cards].find((item) => item.dataset.id === cardId);
  const [left, right] = card?.querySelectorAll<HTMLButtonElement>(".pz-kanban__move") ?? [];
  const [same, other] = delta < 0 ? [left, right] : [right, left];
  (same?.disabled ? other : same)?.focus();
}

function moveCard(cardId: string, fromIndex: number, delta: -1 | 1) {
  const toIndex = fromIndex + delta;
  if (toIndex < 0 || toIndex >= board.value.length) return;
  const fromCol = board.value[fromIndex]!;
  const toCol = board.value[toIndex]!;
  const card = fromCol.cards.find((item) => item.id === cardId);
  if (!card) return;

  board.value = board.value.map((col, idx) => {
    if (idx === fromIndex) return { ...col, cards: col.cards.filter((item) => item.id !== cardId) };
    if (idx === toIndex) return { ...col, cards: [card, ...col.cards] };
    return col;
  });
  announcement.value = `Moved ${card.title} to ${toCol.title}`;
  emit("move", { cardId, fromColumnId: fromCol.id, toColumnId: toCol.id });
  void focusMovedCard(cardId, delta);
}
</script>

<template>
  <section ref="boardRef" class="pz-kanban" :aria-label="label">
    <p class="pz-sr" aria-live="polite">{{ announcement }}</p>
    <div class="pz-kanban__cols">
      <div
        v-for="(col, colIndex) in board"
        :key="col.id"
        class="pz-kanban__col"
        role="group"
        :aria-label="`${col.title}, ${col.cards.length} ${col.cards.length === 1 ? 'card' : 'cards'}`"
      >
        <header class="pz-kanban__head">
          <h4 class="pz-kanban__title">{{ col.title }}</h4>
          <span class="pz-kanban__count">{{ col.cards.length }}</span>
        </header>
        <ul class="pz-kanban__list">
          <li v-if="col.cards.length === 0" class="pz-kanban__empty">No cards</li>
          <li v-for="card in col.cards" v-else :key="card.id" class="pz-kanban__card" :data-id="card.id">
            <div class="pz-kanban__card-top">
              <span v-if="card.tag" class="pz-kanban__tag" :data-tone="card.tone ?? 'neutral'">{{ card.tag }}</span>
              <span v-if="card.assignee" class="pz-kanban__assignee">{{ card.assignee }}</span>
            </div>
            <p class="pz-kanban__card-title">{{ card.title }}</p>
            <div class="pz-kanban__actions">
              <button
                type="button"
                class="pz-kanban__move"
                :disabled="colIndex === 0"
                :aria-label="`Move ${card.title} left`"
                @click="moveCard(card.id, colIndex, -1)"
              >
                ←
              </button>
              <button
                type="button"
                class="pz-kanban__move"
                :disabled="colIndex === board.length - 1"
                :aria-label="`Move ${card.title} right`"
                @click="moveCard(card.id, colIndex, 1)"
              >
                →
              </button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
