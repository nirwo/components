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

## Plugin folder

`plugins/nir-kit` is the copy submitted to the Claude plugin directory. Regenerate its skill files
after editing `SKILL.md` or anything in `references/`:

```bash
node tools/build-plugin.mjs
```

The same pre-commit hook runs `node tools/build-plugin.mjs --check` and stops the commit when the
plugin copy is stale.

`skills/nir-kit/scripts/add-prism.mjs` does the same copies as the commands in the skill, plus
safety checks, for use from a terminal in this repository.
