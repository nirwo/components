# Brief: porting the system-monitoring group

Repo: `/Users/nirwolff/AI Development/componentsreact`, branch `feature/monitoring-ports`. Prism is
a component kit whose reference build is React. A group of nine system-monitoring components
exists in React only: StatusHeadline, HealthTile, TimeSeries, MetricGauge, ResourceMeters,
ServiceMap, IncidentTimeline, AlertFeed and StatusGlyph (`packages/react/src/<Name>.tsx`, helpers
in `packages/react/src/monitoring/`, styles in `packages/react/src/styles/monitoring*.css`,
which are already part of the shared stylesheet, exported from
`packages/react/src/groups/monitoring.ts`, props documented in
`skills/nir-kit/references/api-monitoring.md`, shown at http://localhost:3210/prism#monitoring
with demo code in `app/prism/demos/MonitoringDemo.tsx` and `monitoring-data.ts`). They were just
reviewed and fixed; they are the source of truth. You are bringing the group to ONE other build,
named in your task.

Your task names a build-specific brief in this same folder. Read it in full first and follow
every rule in it; this file only adds what is specific to the monitoring group:

- Group name for file paths: `monitoring` (`demo/.../monitoring.*`, `docs/monitoring.md`,
  `types/monitoring.ts`, `lib/monitoring-*.ts`, `src/monitoring*.js`, recipes
  `recipes/monitoring.html`).
- Port the helpers in `packages/react/src/monitoring/` (status vocabulary, trace/chart maths)
  into your build's helper location. Geometry and formatting must give the same numbers as React.
- Status is never shown by colour alone: keep every text label, icon and accessible name exactly
  as React renders them. Charts, gauges and the service map keep their text alternatives.
- Bad data must not break a page: empty series, one point, equal values, negative or non-finite
  numbers and invalid dates behave as React now does.
- Anything animated follows the motion rules: readable without script, final state under
  `prefers-reduced-motion: reduce`, pausable and stopped off-screen if it runs longer than 5
  seconds, live regions that do not announce every tick.
- Do not edit shared index files (`index.ts`, `index.js`), the skill folder, the plugin folder,
  `prebuilt/`, or anything under `packages/react`. The orchestrator wires your work in.
- A pre-commit hook exists but you do not commit. No git commands that change anything; no
  `rm -rf`; do not start or stop servers; no builds unless your build brief allows one. Delete any
  log files your browser tool writes into the repository.

Build-specific notes:
- **vue** (`vue-brief.md`): demo page `packages/vue/demo/src/pages/monitoring.vue`, served at
  http://localhost:3240/#/monitoring. Stateful props follow the kit's current rule: declare the
  model as an ordinary optional prop plus an `update:<name>` emit through
  `packages/vue/src/composables/useControlled.ts` (read it and one component that uses it, such
  as `Segmented.vue`); do not use `defineModel`. Run `npm run ssr --workspace @prism/vue`.
- **html** (`html-motion-brief.md`, reading "motion-<family>" as "monitoring"): recipes, a
  behaviour module only for components that need script (most of this group is static markup;
  give those recipes "No JS" comments), exported setter functions for values that change at
  runtime (a gauge value, a new alert, a new series), and a demo at
  http://localhost:3220/html/demo/monitoring.html.
- **astro** (`astro-brief.md`): built on the html recipes and behaviours, which will exist by the
  time you start; charts and gauges are computed on the server. Demo at
  http://localhost:3230/monitoring. Script tag, where needed: `import "./behaviour/monitoring";`
  (create `packages/astro/src/behaviour/monitoring.ts` in the same form as the other files in
  that folder).
- **elements** (`elements-brief.md` and then `elements-motion-brief.md` for the newer base
  features): tags `pz-status-headline`, `pz-health-tile`, `pz-time-series`, `pz-metric-gauge`,
  `pz-resource-meters`, `pz-service-map`, `pz-incident-timeline`, `pz-alert-feed`,
  `pz-status-glyph`; data as JSON props; demo at
  http://localhost:3220/elements/demo/monitoring.html.

Final message, under 280 words: files with line counts; what you verified and how, and what you
could not; every deviation from React; problems found in shared files or in the React
originals. No code.
