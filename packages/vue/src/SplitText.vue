<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";

import { useEntrance } from "./composables/useEntrance";
import type { SplitTextBy, SplitTextTag } from "./types/motion-entrance";

/**
 * A headline whose words, characters or lines land one after another on the spring. It plays
 * on load when visible and on scroll otherwise; the text is always in the markup.
 */
const props = withDefaults(
  defineProps<{
    /** Plain text. It is read out once as a whole; the animated pieces are hidden from assistive tech. */
    text: string;
    /** Element to render, usually the heading level that fits the page outline. */
    as?: SplitTextTag;
    /** What arrives one after another. Lines are measured in the browser, so they follow the real wrapping. */
    by?: SplitTextBy;
    /** Milliseconds between pieces. Defaults to the kit's stagger (shorter for characters). */
    stagger?: number;
    /** Milliseconds before the first piece. */
    delay?: number;
    /** Play once. When false it plays again each time it scrolls back into view. */
    once?: boolean;
  }>(),
  { as: "h2", by: "word", stagger: undefined, delay: 0, once: true },
);

type Word = { chars: string[]; text: string; start: number };

const root = ref<HTMLElement | null>(null);
const entrance = useEntrance(root, { once: () => props.once });

function toChars(word: string): string[] {
  if (typeof Intl.Segmenter === "undefined") return Array.from(word);
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word), (part) => part.segment);
}

/** Each word with the index its first piece takes in the stagger. */
const words = computed<Word[]>(() => {
  let charCount = 0;
  return props.text
    .trim()
    .split(/\s+/)
    .map((text, index) => {
      const chars = props.by === "char" ? toChars(text) : [];
      const start = props.by === "char" ? charCount : index;
      charCount += chars.length;
      return { chars, text, start };
    });
});
const vars = computed(() => ({
  ...(props.delay ? { "--pz-split-delay": `${props.delay}ms` } : {}),
  ...(props.stagger === undefined ? {} : { "--pz-split-stagger": `${props.stagger}ms` }),
}));

/** Gives every word on the same visual line the same index, so a line arrives as one piece. */
function setLineIndexes() {
  const pieces = root.value?.querySelectorAll<HTMLElement>(".pz-split__word");
  if (props.by !== "line" || !pieces) return;
  let line = -1;
  let lastTop = Number.NaN;
  const tops = Array.from(pieces, (piece) => piece.offsetTop);
  pieces.forEach((piece, index) => {
    if (tops[index] !== lastTop) line += 1;
    lastTop = tops[index] ?? Number.NaN;
    piece.style.setProperty("--pz-i", String(line));
  });
}

onMounted(setLineIndexes);
watch([() => props.text, () => props.by, entrance], setLineIndexes, { flush: "post" });
</script>

<template>
  <component :is="as" ref="root" class="pz-split" :data-by="by" :data-state="entrance === 'idle' ? undefined : entrance" :style="vars">
    <span class="pz-sr">{{ text }}</span>
    <span class="pz-split__visual" aria-hidden="true">
      <template v-for="(word, index) in words" :key="index">
        {{ index > 0 ? " " : "" }}<span v-if="by === 'char'" class="pz-split__word">
          <span v-for="(char, offset) in word.chars" :key="offset" class="pz-split__piece" :style="{ '--pz-i': word.start + offset }">{{ char }}</span>
        </span>
        <span v-else class="pz-split__word pz-split__piece" :style="by === 'word' ? { '--pz-i': word.start } : undefined">{{ word.text }}</span>
      </template>
    </span>
  </component>
</template>
