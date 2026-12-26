# nir-kit

A Claude skill for building websites, landing pages, dashboards and app screens with Prism, a
component kit where one number, the hue, sets every colour.

- 104 components: navigation, forms, overlays, data display, dashboard widgets, system
  monitoring, website sections and animated motion.
- Six builds of the same components and stylesheet: React, Material UI 9 (with a Prism theme
  for stock MUI components), Vue 3, Astro, custom elements (`<pz-*>`), and plain HTML with small
  behaviour scripts.

## Install

In Claude Code, add the marketplace, then install the plugin from it:

```
/plugin marketplace add nirwo/components
/plugin install nir-kit@nir-kit
```

For the Claude desktop app, claude.ai, offline installs and a tour of what the skill can do, see
the [install and onboarding guide](https://github.com/nirwo/components/blob/main/docs/install.md).

## What the plugin contains and what it changes

The plugin itself is one skill: instructions and reference pages. It writes to your computer. When
you ask for a page or component, Claude uses it to write to your computer:

- **Downloads the kit** once into `~/.cache/nir-kit/<commit>` (details below).
- **Creates and edits files in your project:** it creates folders such as `src/prism` or
  `assets/prism`, copies the kit's component files and stylesheet into them, writes new pages
  and components, and edits existing files, for example to add the stylesheet import to the root
  layout or to replace hand-written markup with Prism components. To refresh a copy it deletes
  that copied folder and copies it again.

Claude works in the project you have open, through its normal file tools, so you see and approve
these changes the way you approve any other edit.

The components themselves live in the public repository
<https://github.com/nirwo/components>. Each plugin version is pinned to one commit of that
repository and the SHA-256 checksum of its archive; this version pins commit `0ee4383`. The first
time the skill is used in a project, Claude tells you it will download that commit's archive into
`~/.cache/nir-kit/0ee4383`, checks it against the checksum, and stops if it does not match. It then
copies the build your project needs into the project. Nothing from the repository is run and
nothing is installed from npm. The copies have no link back to the cache, so the project deploys
anywhere.

Requirements: curl, tar and shasum (or sha256sum).

## Use

Ask for a page or component, for example "build a landing page for a podcast editor with
nir-kit" or "add a pricing section using Prism". The skill picks the build that matches the
project.

## License

MIT. See `LICENSE`. One reference page, `page-design.md`, is adapted from
[google-gemini/demolab](https://github.com/google-gemini/demolab) under the Apache License 2.0; its
licence is in `page-design-license.md` beside it.
