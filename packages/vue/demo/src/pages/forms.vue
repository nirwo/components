<script setup lang="ts">
import { computed, ref } from "vue";

import FileDrop from "../../../src/FileDrop.vue";
import NumberStepper from "../../../src/NumberStepper.vue";
import OtpInput from "../../../src/OtpInput.vue";
import PasswordField from "../../../src/PasswordField.vue";
import RadioCards from "../../../src/RadioCards.vue";
import Rating from "../../../src/Rating.vue";
import SearchField from "../../../src/SearchField.vue";
import Select from "../../../src/Select.vue";
import TagInput from "../../../src/TagInput.vue";
import Textarea from "../../../src/Textarea.vue";
import type { PasswordStrength, RadioCardOption } from "../../../src/types/forms";

type Plan = "solo" | "studio" | "network";

const HOSTILE = "<img src=x onerror=alert(1)>";
const CATEGORIES = [
  { value: "business", label: "Business" },
  { value: "design", label: "Design" },
  { value: "technology", label: "Technology" },
  { value: "society", label: "Society and culture" },
  { value: "hostile", label: HOSTILE },
];
const TIME_ZONES = [
  { value: "utc", label: "UTC" },
  { value: "jerusalem", label: "Jerusalem (UTC+2)" },
  { value: "lisbon", label: "Lisbon (UTC+0)" },
  { value: "toronto", label: "Toronto (UTC-5)" },
];
const PLANS: RadioCardOption<Plan>[] = [
  { value: "solo", title: "Solo", description: "One show and five hours of audio a month.", meta: "Free" },
  { value: "studio", title: "Studio", description: "Three shows, guest invites and transcripts.", meta: "$18 a month" },
  { value: "network", title: "Network", description: "Unlimited shows with shared listener stats.", meta: "$49 a month" },
];
const PLAN_NOTES: Record<Plan, string> = {
  solo: "You can upgrade whenever a second show comes along.",
  studio: "Billed monthly. Your first 14 days are free.",
  network: "Billed monthly. We will help you move existing shows over.",
};
const EPISODES = [
  "48. Pricing a product nobody asked for",
  "47. Hiring your first editor",
  "46. What small teams get wrong about remote work",
  "45. Burnout, and the week we skipped",
  "44. Open source as a side door",
];
const SHOW_NOTES = "Amara explains how she priced her first product by asking ten customers what they would stop paying for.";
const SHOW_NOTES_LIMIT = 280;
const MAX_GUESTS = 8;
const AVERAGE_RATING = 4.4;
const CODE_LENGTH = 6;
const MIN_PASSWORD_LENGTH = 10;
const MAX_STRENGTH = 4;

const category = ref("business");
const timeZone = ref<string>();
const notes = ref(SHOW_NOTES);
const plan = ref<Plan>("studio");
const seats = ref(2);
const code = ref("");
const acceptedCode = ref("");
const topics = ref<ReadonlyArray<string>>(["Pricing", "Small teams", HOSTILE]);
const sound = ref(4);
const fileNames = ref<string[]>([]);
const query = ref("");
const password = ref("");
const isLocked = ref(false);
const submitted = ref("");

const matches = computed(() => EPISODES.filter((title) => title.toLowerCase().includes(query.value.trim().toLowerCase())));

/** Rough score for the demo only: length first, then one point per kind of character beyond letters. */
const strength = computed<PasswordStrength>(() => {
  const length = password.value.length;
  if (length === 0) return 0;
  if (length < MIN_PASSWORD_LENGTH) return 1;
  const extras = [/[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) => kind.test(password.value)).length;
  return Math.min(MAX_STRENGTH, 1 + extras) as PasswordStrength;
});

function onCode() {
  acceptedCode.value = "";
}

function onSubmit(event: Event) {
  const data = new FormData(event.target as HTMLFormElement);
  const entries = Array.from(data.entries()).map(([key, value]) => [key, value instanceof File ? `File(${value.name})` : value]);
  submitted.value = JSON.stringify(entries);
}
</script>

<template>
  <form id="forms-demo" style="display: grid; gap: 48px" @submit.prevent="onSubmit">
    <section>
      <h2>Select</h2>
      <p class="pz-hint">v-model: {{ category }} / {{ timeZone ?? "(unset)" }}</p>
      <Select v-model="category" label="Episode category" name="category" :options="CATEGORIES" hint="Used to place the episode in listener apps." />
      <Select
        v-model="timeZone"
        label="Release time zone"
        name="timeZone"
        :options="TIME_ZONES"
        placeholder="Choose a time zone"
        :error="timeZone ? undefined : 'Choose a time zone so we can schedule Thursday\'s release.'"
      />
      <Select label="Recording room (unbound, option groups)" name="room" default-value="b2">
        <optgroup label="Lisbon">
          <option value="a1">Room A1</option>
          <option value="a2">Room A2</option>
        </optgroup>
        <optgroup label="Toronto">
          <option value="b1">Room B1</option>
          <option value="b2">Room B2</option>
        </optgroup>
      </Select>
    </section>
    <section>
      <h2>Textarea</h2>
      <p class="pz-hint">v-model length: {{ notes.length }}</p>
      <Textarea v-model="notes" label="Show notes" name="notes" :maxlength="SHOW_NOTES_LIMIT" hint="Shown under the player. Plain text only." />
      <Textarea :label="`Unbound ${HOSTILE}`" name="credits" default-value="Edited by Noa." placeholder="Credits" required />
    </section>
    <section>
      <h2>RadioCards</h2>
      <p class="pz-hint">v-model: {{ plan }}</p>
      <RadioCards v-model="plan" label="Plan for your studio" name="plan" :options="PLANS" :hint="PLAN_NOTES[plan]" />
    </section>
    <section>
      <h2>NumberStepper</h2>
      <p class="pz-hint">v-model: {{ seats }}</p>
      <NumberStepper
        v-model="seats"
        label="Guest seats"
        name="seats"
        :min="1"
        :max="MAX_GUESTS"
        :is-disabled="isLocked"
        :hint="`Up to ${MAX_GUESTS} people can record together on the Studio plan.`"
      />
      <NumberStepper label="Intro fade in seconds" name="fade" :min="0" :max="5" :step="0.5" :default-value="1.5" />
      <label><input v-model="isLocked" type="checkbox" /> Lock guest seats (prop change)</label>
    </section>
    <section>
      <h2>OtpInput</h2>
      <p class="pz-hint">v-model: "{{ code }}"</p>
      <OtpInput
        v-model="code"
        label="Code from your guest invite"
        name="code"
        :length="CODE_LENGTH"
        hint="We emailed six digits to the address your host invited. Pasting works too."
        @update:model-value="onCode"
        @complete="acceptedCode = $event"
      />
      <p class="pz-hint" role="status">{{ acceptedCode ? `Code ${acceptedCode} accepted. Opening the green room.` : "" }}</p>
    </section>
    <section>
      <h2>TagInput</h2>
      <p class="pz-hint">v-model: {{ topics }}</p>
      <TagInput
        v-model="topics"
        label="Episode topics"
        name="topics"
        placeholder="Add a topic"
        hint="Press Enter or type a comma to add one. Listeners can browse episodes by topic."
      />
    </section>
    <section>
      <h2>Rating</h2>
      <p class="pz-hint">v-model: {{ sound }}</p>
      <Rating v-model="sound" label="How did the recording sound?" name="sound" />
      <Rating label="Average listener rating for episode 48" :model-value="AVERAGE_RATING" is-read-only />
    </section>
    <section>
      <h2>FileDrop</h2>
      <p class="pz-hint">filesChange: {{ fileNames }}</p>
      <FileDrop
        label="Upload the raw recording"
        name="recording"
        hint="MP3 or WAV, up to 500 MB each."
        accept=".mp3,.wav,audio/*"
        multiple
        @files-change="fileNames = $event.map((file) => file.name)"
      />
    </section>
    <section>
      <h2>SearchField</h2>
      <p class="pz-hint">v-model: "{{ query }}"</p>
      <SearchField v-model="query" label="Search episodes" name="query" placeholder="Title or number" shortcut="/" />
      <div role="status">
        <ul v-if="matches.length > 0" aria-label="Matching episodes">
          <li v-for="title in matches" :key="title">{{ title }}</li>
        </ul>
        <p v-else class="pz-hint">No episode matches that. Try a shorter word or the episode number.</p>
      </div>
    </section>
    <section>
      <h2>PasswordField</h2>
      <p class="pz-hint">v-model length: {{ password.length }}, strength: {{ strength }}</p>
      <PasswordField
        v-model="password"
        label="Studio password"
        name="password"
        autocomplete="new-password"
        :strength="strength"
        :hint="`Use at least ${MIN_PASSWORD_LENGTH} characters. A capital, a number and a symbol each make it stronger.`"
      />
    </section>
    <section>
      <h2>FormData</h2>
      <div><button type="submit">Submit the form</button></div>
      <pre id="forms-output" style="white-space: pre-wrap; color: var(--pz-ink)">{{ submitted }}</pre>
    </section>
  </form>
</template>
