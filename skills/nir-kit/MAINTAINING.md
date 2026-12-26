# Maintaining nir-kit

For whoever changes the kit, not for projects that use it. Paths are from the repository root.

## Keeping the skill current

After components are added or their props change, regenerate the API references:

```bash
node skills/nir-kit/scripts/generate-api.mjs packages/react/src
```

New components also need a line in the table in section 4. The custom element reference is
written by hand in `packages/elements/docs/<group>.md`, and the Astro and Vue ones in
`packages/astro/docs/<group>.md` and `packages/vue/docs/<group>.md`; update the matching entries
there too.

## Page design guide

`references/page-design.md` is adapted from the `gemini-frontend-design` skill in
google-gemini/demolab (Apache 2.0). It is edited by hand and does not follow the original: when that
changes, read the difference and bring over what suits Prism. Keep the credit at the end and
`page-design-license.md` with it.

## Prebuilt stylesheet

`prebuilt/prism.css` is the tokens and every component style in one file. The skill copies it into
HTML, custom element, Astro and Vue projects. Regenerate it after any change under
`packages/react/src/styles` or `packages/tokens`:

```bash
node tools/build-css.mjs
```

`node tools/build-css.mjs --check` exits with an error when the committed file is stale. A pre-commit hook
in `.githooks` runs that check and stops the commit; `npm install` switches it on (it sets
`core.hooksPath`), or run `git config core.hooksPath .githooks` once.

## Material UI build

`packages/mui/src` holds two kinds of file. The components rebuilt on Material UI (the `OWN` list
at the top of `tools/build-mui.mjs`, plus `theme.ts`, `PrismScope.tsx` and `index.ts`) are edited
by hand and keep the React build's props. Every other file is a copy of `packages/react/src` with a
header saying so. After any change under `packages/react/src`, refresh the copies:

```bash
node tools/build-mui.mjs
```

When a React component gains a prop, give its MUI version the same prop, and when the React index
gains an export, add it to `packages/mui/src/index.ts`. `node tools/build-mui.mjs --check` reports
stale copies, leftover files and missing exports; the pre-commit hook runs it too. To check the
build, `cd packages/mui && npm install`, then `npm run check` (types, including the whole
`app/prism` showcase against the MUI build), `npm run ssr` (server render) and `npm run dev` (the
demo on port 3250).

## PowerShell build

`packages/powershell/Prism` is written by hand. Its colour table at the top of `Prism.psm1` mirrors
`packages/tokens/tokens.css`, and `Prism.Styles.xaml` mirrors the component CSS for the controls it
covers. After a token change, update the table and regenerate the fixture its tests compare with
(needs Playwright with Chromium), then run the tests on any OS with Pester 5:

```bash
node packages/powershell/tools/palette-fixture.mjs
pwsh -c "Invoke-Pester ./packages/powershell/tests"
```

`--check` on the fixture script reports a stale fixture. The WPF tests and the demo
(`packages/powershell/demo/Show-PrismDemo.ps1`) run on Windows only.

## Plugin folder

`plugins/nir-kit` is the copy submitted to the Claude plugin directory. Regenerate its skill files
after editing `SKILL.md` or anything in `references/`:

```bash
node tools/build-plugin.mjs
```

## Pinned kit version

An installed plugin downloads the kit from one pinned commit and checks the archive's SHA-256
(SKILL.md, section 0); the plugin directory refuses a set-up step without both. The pin does not
move by itself. After kit changes reach `main`, pin the new commit, rebuild the plugin and raise
`version` in `plugins/nir-kit/.claude-plugin/plugin.json`:

```bash
node tools/pin-kit.mjs <full commit sha on main>
node tools/build-plugin.mjs
```

The script rewrites the pin in SKILL.md, the plugin README and privacy policy, and
`docs/install.md`.

The same pre-commit hook runs `node tools/build-plugin.mjs --check` and stops the commit when the
plugin copy is stale.

`skills/nir-kit/scripts/add-prism.mjs` does the same copies as the commands in the skill, plus
safety checks, for use from a terminal in this repository.
