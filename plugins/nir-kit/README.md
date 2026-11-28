# nir-kit

A Claude skill for building websites, landing pages, dashboards and app screens with Prism, a
component kit where one number, the hue, sets every colour.

- 95 components: navigation, forms, overlays, data display, dashboard widgets, website sections
  and animated motion.
- Five builds of the same components and stylesheet: React, Vue 3, Astro, custom elements
  (`<pz-*>`), and plain HTML with small behaviour scripts.

## Install

In Claude Code 2.1.275 or later:

```
/plugin install nir-kit --marketplace nirwo/components
```

On earlier versions, add the marketplace first:

```
/plugin marketplace add nirwo/components
/plugin install nir-kit@nir-kit
```

## What the plugin contains

Instructions and reference pages only. The components themselves live in the public repository
<https://github.com/nirwo/components>. The first time the skill is used in a project, Claude
tells you it will download that repository into `~/.cache/nir-kit` with `git clone`, then copies
the build your project needs into the project. Nothing from the repository is run and nothing is
installed from npm; the skill only copies files. The copies have no link back to the cache, so
the project deploys anywhere.

Requirements: git.

## Use

Ask for a page or component, for example "build a landing page for a podcast editor with
nir-kit" or "add a pricing section using Prism". The skill picks the build that matches the
project.

## License

MIT. See `LICENSE`.
