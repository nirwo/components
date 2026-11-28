# Handoff: port the system-monitoring group to the other builds

Written by the window that started this work, so another window can pick it up without
repeating anything. Branch: `feature/monitoring-ports`, cut from `main` at `b98c409`.

## Goal

The nine system-monitoring components (StatusHeadline, HealthTile, TimeSeries, MetricGauge,
ResourceMeters, ServiceMap, IncidentTimeline, AlertFeed, StatusGlyph) exist in React only. Bring
them to Vue, plain HTML, Astro and custom elements, as was done for the motion group, then update
the nir-kit skill (it marks the group "React only") and open a pull request to `main`.

## Status

| Step | State |
| --- | --- |
| 1. Review and fix the React originals | Not done. A review was started and stopped before it changed any file. |
| 2. Port to Vue and plain HTML (in parallel) | Not started |
| 3. Astro and custom elements, built on the plain HTML recipes and behaviours | Not started |
| 4. Integrate, test (reduced motion and scripting off for real), independent review, fixes | Not started |
| 5. Skill: remove "React only", list per-build docs, `node tools/build-plugin.mjs`; pull request | Not started |

## Why step 1 comes first

Nobody has reviewed the React originals. Known before review: both stylesheets break the
300-line rule (`monitoring.css` 472, `monitoring-2.css` 586) and must be split and added to
`packages/react/src/styles/index.css`, then `node tools/build-css.mjs`. Defects fixed in React
first are not copied four times.

## Briefs

The builder briefs used for the earlier Vue, Astro, custom elements and motion ports, adjusted
for this group. Start with `monitoring-ports-brief.md`; it says which build brief applies to each
build.

- `monitoring-ports-brief.md` — monitoring-specific rules and per-build notes
- `vue-brief.md`, `html-motion-brief.md`, `astro-brief.md`, `elements-brief.md`,
  `elements-motion-brief.md` — the general rules for each build

Note: the Vue brief predates a fix. Vue stateful props no longer use `defineModel`; they use
`packages/vue/src/composables/useControlled.ts` (a bound value always wins). The monitoring brief
says so.

## Useful facts

- Dev servers (`.claude/launch.json`): gallery 3210, plain HTML and elements 3220, Astro 3230,
  Vue 3240.
- Checks: `npx tsc --noEmit`, `npx eslint packages app skills tools`,
  `npm run check --workspace @prism/vue`, `npm run ssr --workspace @prism/vue`,
  `npm run check --workspace @prism/astro`, `node tools/build-css.mjs --check`,
  `node tools/build-plugin.mjs --check`, `claude plugin validate plugins/nir-kit`.
- The pre-commit hook (`.githooks`) stops commits when `prebuilt/prism.css` or `plugins/nir-kit`
  is stale.
- Delete this folder in the same pull request that finishes the work.
