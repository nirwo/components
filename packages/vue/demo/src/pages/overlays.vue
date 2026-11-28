<script setup lang="ts">
import { defineComponent, ref } from "vue";

import Alert from "../../../src/Alert.vue";
import Banner from "../../../src/Banner.vue";
import Button from "../../../src/Button.vue";
import CopyButton from "../../../src/CopyButton.vue";
import Drawer from "../../../src/Drawer.vue";
import EmptyState from "../../../src/EmptyState.vue";
import Kbd from "../../../src/Kbd.vue";
import Popover from "../../../src/Popover.vue";
import ProgressRing from "../../../src/ProgressRing.vue";
import Skeleton from "../../../src/Skeleton.vue";
import ToastProvider from "../../../src/ToastProvider.vue";
import { useToast } from "../../../src/composables/useToast";

const FEED_URL = "https://tideline.example/feeds/small-hours.xml";
const UPLOAD_TOTAL_MB = 86;
const UPLOAD_STEP_MB = 21.5;
const HOSTILE = "<img src=x onerror=alert(1)>";
const SHORTCUTS = [
  { action: "Open commands", keys: ["Ctrl", "K"] },
  { action: "Split the clip at the playhead", keys: ["S"] },
  { action: "Publish now", keys: ["Ctrl", "Shift", "P"] },
  { action: "Hostile key names", keys: ["Ctrl", HOSTILE] },
];
const megabytes = (value: number, max: number) => `${Math.round(value)} of ${max} MB`;

/** Hands `useToast()` to its slot, the way a real child component of ToastProvider would call it. */
const ToastTriggers = defineComponent({
  setup(_, { slots }) {
    const show = useToast();
    return () => slots.default?.({ show });
  },
});

/** Calls `useToast()` with no provider above and shows the error it throws. */
const ToastOutside = defineComponent({
  setup() {
    try {
      useToast();
      return () => "useToast() did not throw";
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return () => message;
    }
  },
});

const restoredCount = ref(0);
const isBannerShown = ref(true);
const bannerDismissals = ref(0);
const isScheduleShown = ref(false);
const isDrawerOpen = ref(false);
const drawerCloses = ref(0);
const popoverAlign = ref<"start" | "end">("start");
const isLoading = ref(true);
const uploaded = ref(UPLOAD_STEP_MB * 2);
const hasCustomFormat = ref(false);
const alertTone = ref<"neutral" | "danger">("neutral");

function onBannerDismiss() {
  bannerDismissals.value += 1;
  isBannerShown.value = false;
}

function uploadNext() {
  const isDone = uploaded.value >= UPLOAD_TOTAL_MB;
  uploaded.value = isDone ? 0 : Math.min(UPLOAD_TOTAL_MB, uploaded.value + UPLOAD_STEP_MB);
}
</script>

<template>
  <section>
    <h2>Banner (dismiss events: {{ bannerDismissals }})</h2>
    <Banner v-if="isBannerShown" label="Tideline announcement" @dismiss="onBannerDismiss">
      Uploads pause for maintenance this Sunday morning. Episodes already scheduled will still go out on time.
      <template #action>
        <Button size="sm" variant="quiet" :aria-expanded="isScheduleShown" @click="isScheduleShown = !isScheduleShown">
          See the maintenance window
        </Button>
      </template>
    </Banner>
    <div v-else><Button variant="quiet" @click="isBannerShown = true">Show the announcement again</Button></div>
    <p v-if="isScheduleShown" class="ov-note">Sunday, 06:00 to 06:40 UTC. Recording and editing stay available.</p>
    <Banner :is-dismissible="false">{{ HOSTILE }} This one cannot be hidden and has no action.</Banner>
  </section>

  <section>
    <h2>ToastProvider (restored with Undo: {{ restoredCount }})</h2>
    <ToastProvider>
      <ToastTriggers v-slot="{ show }">
        <div class="ov-row">
          <Button id="toast-success" @click="show({ tone: 'success', title: 'Episode 48 is live', description: 'It reaches podcast apps within the hour.' })">
            Publish episode
          </Button>
          <Button id="toast-undo" variant="quiet" @click="show({ title: 'Draft moved to the bin', action: { label: 'Undo', onSelect: () => (restoredCount += 1) } })">
            Delete draft
          </Button>
          <Button id="toast-danger" variant="quiet" @click="show({ tone: 'danger', title: 'Upload stopped at 61%', description: 'The connection dropped. Your recording is safe on this device.', duration: 0 })">
            Interrupt upload
          </Button>
          <Button id="toast-hostile" variant="quiet" @click="show({ title: HOSTILE, description: HOSTILE, duration: 0 })">Hostile toast</Button>
        </div>
      </ToastTriggers>
    </ToastProvider>
    <p class="ov-note">Outside a provider: <code id="toast-outside"><ToastOutside /></code></p>
  </section>

  <section>
    <h2>Alert</h2>
    <Alert title="Transcripts take about ten minutes">You can keep editing while we work on this one.</Alert>
    <Alert tone="primary" title="Guest release form signed">Mei Tanaka approved the final cut, so the episode is clear to publish.</Alert>
    <Alert tone="danger" title="Audio is clipping on track 2">
      Peaks reach 0 dB between 14:32 and 15:10. Lower the gain or re-record that section.
      <template #actions>
        <Button size="sm" variant="danger">Lower the gain</Button>
        <Button size="sm" variant="quiet">Listen at 14:32</Button>
      </template>
    </Alert>
    <Alert id="alert-toggle" :tone="alertTone" :title="HOSTILE">
      <template #icon><span>!</span></template>
      <template #actions>
        <Button size="sm" variant="quiet" @click="alertTone = alertTone === 'neutral' ? 'danger' : 'neutral'">Tone: {{ alertTone }}</Button>
        <Button size="sm" variant="quiet" href="javascript:alert(1)">Unsafe link</Button>
      </template>
    </Alert>
  </section>

  <section>
    <h2>Drawer (v-model:open: {{ isDrawerOpen }}, close events: {{ drawerCloses }})</h2>
    <div><Button id="drawer-open" @click="isDrawerOpen = true">Edit episode details</Button></div>
    <Drawer v-model:open="isDrawerOpen" title="Episode details" close-label="Close episode details" @close="drawerCloses += 1">
      <div class="pz-field">
        <label class="pz-label" for="episode-title">Title</label>
        <input id="episode-title" class="pz-field__input" dir="auto" value="The small hours" />
      </div>
      <template #footer>
        <Button variant="quiet" @click="isDrawerOpen = false">Cancel</Button>
        <Button @click="isDrawerOpen = false">Save details</Button>
      </template>
    </Drawer>
  </section>

  <section>
    <h2>Popover (align: {{ popoverAlign }})</h2>
    <div class="ov-row">
      <Popover label="Who can listen" :align="popoverAlign">
        <p>Episode 48 is open to everyone. Supporters hear new episodes two days early.</p>
        <Button size="sm">Change access</Button>
      </Popover>
      <Popover variant="primary" size="sm">
        <template #label><strong>Slot label</strong></template>
        <p>{{ HOSTILE }}</p>
      </Popover>
      <Button size="sm" variant="quiet" @click="popoverAlign = popoverAlign === 'start' ? 'end' : 'start'">Flip align</Button>
    </div>
  </section>

  <section>
    <h2>Skeleton</h2>
    <div class="ov-guest" :aria-busy="isLoading">
      <template v-if="isLoading">
        <Skeleton variant="circle" :width="52" />
        <Skeleton :lines="2" />
      </template>
      <template v-else>
        <span aria-hidden="true">AO</span>
        <div>Amara Okafor, sound designer, guest on episodes 12 and 31.</div>
      </template>
    </div>
    <Skeleton v-if="isLoading" variant="block" :height="72" />
    <div><Button size="sm" variant="quiet" @click="isLoading = !isLoading">{{ isLoading ? "Show the loaded guest" : "Show the placeholder" }}</Button></div>
  </section>

  <section>
    <h2>ProgressRing (value: {{ uploaded }})</h2>
    <div class="ov-row">
      <ProgressRing label="Upload progress for episode 49" :value="uploaded" :max="UPLOAD_TOTAL_MB" :size="112" :format="hasCustomFormat ? megabytes : undefined" />
      <ProgressRing label="Export progress" :value="30" />
      <Button id="ring-next" size="sm" variant="quiet" @click="uploadNext">{{ uploaded >= UPLOAD_TOTAL_MB ? "Start again" : "Upload the next part" }}</Button>
      <Button size="sm" variant="quiet" @click="hasCustomFormat = !hasCustomFormat">Toggle megabyte format</Button>
    </div>
  </section>

  <section>
    <h2>EmptyState</h2>
    <EmptyState :heading-level="4" title="No episodes yet">
      <template #illustration>
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
        </svg>
      </template>
      Record or upload your first episode and it will appear here.
      <template #action><Button>Record an episode</Button></template>
    </EmptyState>
    <EmptyState :title="HOSTILE" />
  </section>

  <section>
    <h2>Kbd</h2>
    <p>Press <Kbd>Esc</Kbd> to close.</p>
    <dl class="ov-keys">
      <div v-for="shortcut in SHORTCUTS" :key="shortcut.action" class="ov-row">
        <dt>{{ shortcut.action }}</dt>
        <dd><Kbd :keys="shortcut.keys" /></dd>
      </div>
    </dl>
    <p><Kbd :keys="['Cmd', 'K']" join-label="then" /></p>
  </section>

  <section>
    <h2>CopyButton</h2>
    <div class="ov-row">
      <code dir="ltr">{{ FEED_URL }}</code>
      <CopyButton id="copy-feed" :value="FEED_URL" label="Copy feed link" />
      <CopyButton value="x" variant="primary" size="sm" copied-label="Done" failed-label="No clipboard" />
    </div>
  </section>
</template>

<style>
/* Layout for this demo page only; none of it is part of Prism. */
.ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.ov-note { margin: 0; color: var(--pz-ink-soft); font-size: 0.875rem; }
.ov-guest { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 14px; min-block-size: 64px; }
.ov-keys { display: grid; gap: 8px; margin: 0; }
.ov-keys dd { margin: 0; }
</style>
