<script setup lang="ts">
// Demo shell: one page per component group, chosen by the URL hash (#/core, #/forms, ...).
// Pages load lazily, so a page that fails to compile does not take the others down.
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from "vue";
import type { Component } from "vue";

import PrismScope from "../../src/PrismScope.vue";

const pageLoaders = import.meta.glob<{ default: Component }>("./pages/*.vue");
const pageNames = Object.keys(pageLoaders)
  .map((path) => path.replace("./pages/", "").replace(".vue", ""))
  .sort();

const readHash = () => window.location.hash.replace("#/", "");
const current = ref(readHash());
const onHashChange = () => (current.value = readHash());
onMounted(() => window.addEventListener("hashchange", onHashChange));
onUnmounted(() => window.removeEventListener("hashchange", onHashChange));

const page = computed(() => {
  const loader = pageLoaders[`./pages/${current.value}.vue`];
  return loader ? defineAsyncComponent(loader) : null;
});
</script>

<template>
  <PrismScope :hue="265" style="background: var(--pz-ground); min-block-size: 100dvh">
    <main class="demo-page">
      <nav aria-label="Demo pages">
        <a v-for="name in pageNames" :key="name" :href="`#/${name}`" :aria-current="name === current ? 'page' : undefined">{{ name }}</a>
      </nav>
      <h1>{{ current || "Prism for Vue" }}</h1>
      <component :is="page" v-if="page" />
    </main>
  </PrismScope>
</template>

<style>
/* Page layout for the demos only; none of it is part of Prism. */
.demo-page { display: grid; gap: 48px; max-inline-size: 1120px; margin-inline: auto; padding: 32px clamp(16px, 4vw, 40px) 64px; }
.demo-page > nav { display: flex; flex-wrap: wrap; gap: 16px; font: 600 14px/1 var(--pz-font-body); }
.demo-page > nav a { color: var(--pz-ink-soft); }
.demo-page > nav a[aria-current] { color: var(--pz-ink); }
.demo-page h1, .demo-page section > h2 { margin: 0; color: var(--pz-ink); font-family: var(--pz-font-display); text-transform: capitalize; }
.demo-page section { display: grid; gap: 16px; min-inline-size: 0; }
.demo-page section > * { min-inline-size: 0; }
</style>
