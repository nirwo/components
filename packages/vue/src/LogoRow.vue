<script setup lang="ts">
import { useId } from "vue";

/**
 * A "used by" row: a caption and an evenly spaced list of names or logos.
 * Names are shown as text. To draw logos, fill the `#item` slot, which receives `{ item, index }`;
 * a logo must carry its own text alternative.
 */
defineProps<{
  /** Visible caption, e.g. who these names are. It also names the list. */
  caption: string;
  /** Names as text. */
  items: ReadonlyArray<string>;
}>();

const captionId = useId();
</script>

<template>
  <div class="pz-section pz-logos">
    <div class="pz-logos__layout">
      <p :id="captionId" class="pz-logos__caption">{{ caption }}</p>
      <ul class="pz-logos__list" :aria-labelledby="captionId">
        <li v-for="(item, index) in items" :key="index" class="pz-logos__item">
          <slot name="item" :item="item" :index="index">{{ item }}</slot>
        </li>
      </ul>
    </div>
  </div>
</template>
