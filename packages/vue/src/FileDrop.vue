<script setup lang="ts">
import { computed, ref, useAttrs, useId } from "vue";

import { controlAttrs, describedBy, hasFlag, rootAttrs } from "./lib/attrs";
import { formatSize, isAccepted, syncInput } from "./lib/forms-files";

defineOptions({ inheritAttrs: false });

/**
 * Choose files by dropping them or by opening the native picker, then see what was chosen.
 * Native attributes and listeners (`required`, `capture`, ...) go to the file `<input>`;
 * a `disabled` attribute stops drops too, like `isDisabled`.
 */
const props = withDefaults(
  defineProps<{
    /** The action, e.g. "Upload the raw recording". */
    label: string;
    /** Limits in plain words, e.g. "MP3 or WAV, up to 500 MB". */
    hint?: string;
    /** Same syntax as the native attribute: ".mp3,audio/*". */
    accept?: string;
    multiple?: boolean;
    /** Form field name. */
    name?: string;
    isDisabled?: boolean;
  }>(),
  { multiple: false, isDisabled: false },
);

const emit = defineEmits<{
  /** Fired with the files now chosen; an empty list when the choice was cleared. */
  filesChange: [files: File[]];
}>();

const attrs = useAttrs();
const id = useId();
const input = ref<HTMLInputElement | null>(null);
const files = ref<File[]>([]);
const skippedCount = ref(0);
const isDragging = ref(false);

const prompt = computed(() => {
  if (isDragging.value) return "Let go to add";
  return `Drop ${props.multiple ? "files" : "a file"} here, or press to browse.`;
});
const skippedText = computed(() => {
  const count = skippedCount.value === 1 ? "1 file was skipped" : `${skippedCount.value} files were skipped`;
  const reason = props.multiple ? "the type is not accepted." : "the type is not accepted or only one file is allowed.";
  return `${count} because ${reason}`;
});

/** Off through the prop or through a native `disabled` attribute. Read while rendering: attrs are not reactive. */
const isOff = () => props.isDisabled || hasFlag(attrs, "disabled");

const fileKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

function setFiles(next: File[]) {
  files.value = next;
  emit("filesChange", next);
}

function take(incoming: File[], isDropped: boolean) {
  const accepted = incoming.filter((file) => isAccepted(file, props.accept));
  const kept = props.multiple ? accepted : accepted.slice(0, 1);
  skippedCount.value = incoming.length - kept.length;
  // The picker was reopened and cancelled, which empties the native input: mirror that.
  if (incoming.length === 0) return setFiles([]);
  if (kept.length === 0) return;
  if (isDropped) syncInput(input.value, kept);
  setFiles(kept);
}

function onDrag(event: DragEvent) {
  event.preventDefault();
  if (!isOff()) isDragging.value = true;
}

function onDragLeave(event: DragEvent) {
  const zone = event.currentTarget as HTMLElement;
  const isStillInside = event.relatedTarget instanceof Node && zone.contains(event.relatedTarget);
  if (!isStillInside) isDragging.value = false;
}

function onDrop(event: DragEvent) {
  event.preventDefault();
  isDragging.value = false;
  if (!isOff()) take(Array.from(event.dataTransfer?.files ?? []), true);
}

const onPick = (event: Event) => take(Array.from((event.target as HTMLInputElement).files ?? []), false);
</script>

<template>
  <div class="pz-filedrop" v-bind="rootAttrs($attrs)">
    <label
      class="pz-filedrop__zone"
      :data-dragging="isDragging ? '' : undefined"
      :data-disabled="isOff() ? '' : undefined"
      @dragenter="onDrag"
      @dragover="onDrag"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <input
        ref="input"
        class="pz-filedrop__input"
        type="file"
        :name="name"
        :accept="accept"
        :multiple="multiple"
        :aria-labelledby="`${id}-title`"
        v-bind="controlAttrs($attrs)"
        :disabled="isOff()"
        :aria-describedby="describedBy($attrs, `${id}-hint`)"
        @change="onPick"
      />
      <svg class="pz-filedrop__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
      </svg>
      <span :id="`${id}-title`" class="pz-filedrop__title">{{ label }}</span>
      <span :id="`${id}-hint`" class="pz-filedrop__hint">{{ prompt }} {{ hint }}</span>
    </label>
    <div role="status">
      <p v-if="skippedCount > 0" class="pz-hint" data-error="">{{ skippedText }}</p>
      <ul v-if="files.length > 0" class="pz-filedrop__files" aria-label="Chosen files">
        <li v-for="file in files" :key="fileKey(file)" class="pz-filedrop__file">
          <span class="pz-filedrop__name" dir="auto">{{ file.name }}</span>
          <span class="pz-filedrop__size">{{ formatSize(file.size) }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
