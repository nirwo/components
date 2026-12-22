<script setup lang="ts">
import { ref } from "vue";

import data from "../../../../../tests/extensions-demo.json";
import { Combobox, DatePicker, KanbanBoard, Sidebar, TreeView } from "../../../src";
import type { KanbanColumn } from "../../../src/KanbanBoard.vue";

const producer = ref("amara");
const publishDate = ref("2026-12-10");
const selectedFile = ref("master-48");
</script>

<template>
  <section>
    <h2>Combobox</h2>
    <Combobox v-model="producer" label="Episode producer" :options="data.hosts" hint="Type a name or city to filter." />
  </section>
  <section>
    <h2>DatePicker</h2>
    <DatePicker v-model="publishDate" label="Publish date" min="2026-12-03" max="2027-01-20" />
  </section>
  <section>
    <h2>TreeView</h2>
    <TreeView v-model="selectedFile" label="Studio files" :nodes="data.files" :default-expanded-ids="['season-3']" />
  </section>
  <section>
    <h2>KanbanBoard</h2>
    <KanbanBoard label="Episode production board" :columns="data.board as KanbanColumn[]" />
  </section>
  <section>
    <h2>Sidebar</h2>
    <Sidebar label="Studio navigation" :sections="data.navigation" />
  </section>
</template>
