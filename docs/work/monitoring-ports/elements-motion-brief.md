# Addendum: motion as custom elements

First read the general custom elements brief in this same folder, `elements-brief.md`, in full:
every rule there applies (tag naming, `PrismElement`, `static props`, `render()` with `el`/`svg`,
slots and carriers, `uid`, no innerHTML, code style, what you may touch, verification, final
message format). Then read the current `packages/elements/src/base.js` and `dom.js` in full; the
base has gained features since that brief was written (`contentOf`, `carriers`, `safeUrl`, focus
kept across re-renders, rendering deferred until the parser is done, `reconnected()` hook, copies
adopted without re-rendering). This addendum adds what is specific to the motion group. Where
they disagree, this addendum wins.

- The plain HTML build has the motion group: recipes in `packages/html/recipes/motion-<family>.html`
  and behaviours in `packages/html/src/motion-<family>*.js`. Each element renders exactly the
  recipe markup into its light DOM and sets `static init` to that family's `init`, imported by
  relative path (`import { init } from "../../html/src/motion-<family>.js"`). The React originals
  (`packages/react/src/<Name>.tsx`) are the reference for prop names and defaults.
- Group entry files: `packages/elements/src/motion-<family>.js` (split into `-2.js` if over 300
  lines), demo `packages/elements/demo/motion-<family>.html`, docs
  `packages/elements/docs/motion-<family>.md` (headings in the form ``## `<pz-name>` ``).
  Do not edit `packages/elements/src/index.js`; the orchestrator adds your entries.
- Props backed by an exported function of the behaviour module are applied in `update(name)`
  through that function (`setOdometerValue`, `setRotatorPaused`, `setAuroraPaused`,
  `setBeamActive`, `setFlipped`, `setCarouselIndex`, `setCarouselPaused`), returning true, so the
  element does not re-render and lose its running state. Imperative actions become methods on
  the element (`element.burst()` on `<pz-confetti-burst>`).
- Motion rules that still hold: authored content must stay visible and readable if this script
  never runs (the tag then simply shows its children), and after rendering nothing is hidden or
  `inert` except what the behaviour module itself applies; reduced motion is handled by the
  behaviours and the stylesheet, so add no movement of your own; a re-render must not restart or
  duplicate a running loop (prefer `update()` over re-rendering, and check that `init` on
  re-rendered markup does not leave the old markup's timers running; report it if it does).
- Wrappers that only decorate their children (`pz-reveal`, `pz-magnetic`, `pz-tilt-card`,
  `pz-beam-border`, `pz-aurora`, `pz-parallax`, `pz-parallax-layer`) keep the authored children
  in place inside the recipe's wrapper element. Hosts are `display: contents` by default; if a
  component's CSS needs the root to be the positioned or measured box, that root is the inner
  element you render, not the host.
- Lists with rich items: `pz-carousel` takes its slides as direct children (each child becomes a
  slide); `pz-sticky-story` uses `<pz-story-step>` carriers with attributes for the step data, the
  step's content as children and a `slot="media"` child for its media; `pz-animated-list` takes
  its items as direct children carrying `data-key`.
- Verification additions: your demo page is served at
  http://localhost:3220/elements/demo/motion-<family>.html (static server; add a cache-busting
  query when re-fetching); the plain HTML reference is /html/demo/motion-<family>.html. Compare
  the rendered markup under each host with the recipe. Confirm that with the module script
  removed the authored content is all visible. If your browser tool can emulate
  `prefers-reduced-motion: reduce`, confirm nothing moves; otherwise say so. Another agent is
  editing `packages/html/src/motion-*.js` to fix review findings while you work: read those files
  for their contract, expect small changes, and never edit them. Delete any log files your
  browser tool writes into the repository.
