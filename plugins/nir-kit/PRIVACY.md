# nir-kit privacy policy

Last updated: 23 December 2026

nir-kit is a Claude plugin made of one skill: instructions and reference pages that Claude uses
to build web interfaces in your project. It has no server, account, analytics or telemetry of its
own.

## What it collects

Nothing. The plugin does not read, store or send personal data, credentials or the contents of
your projects. Its author receives no data from you through it.

## Network access

The first time the skill is used outside the kit's own repository, Claude tells you it will
download one pinned commit (`0ee4383`) of the public repository <https://github.com/nirwo/components>
as an archive into `~/.cache/nir-kit/0ee4383`, checked against a SHA-256 checksum. The download
sends nothing from your machine to GitHub beyond the request itself. GitHub's own privacy statement covers that request:
<https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement>.

## Files it writes

The skill writes to your computer: the download above, and files in your project. It copies the
kit's component files and stylesheet into a folder of your project, writes new pages and
components, and edits existing project files (for example to add a stylesheet import). These
files stay on your machine and are not sent anywhere by the plugin. Nothing from the kit is run.

## Claude

Your conversations with Claude are handled under Anthropic's terms and privacy policy, not by
this plugin.

## Contact

Open an issue at <https://github.com/nirwo/components/issues>.
