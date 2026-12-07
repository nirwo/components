# nir-kit privacy policy

Last updated: 28 November 2026

nir-kit is a Claude plugin made of instructions and reference pages. It has no server, account,
analytics or telemetry of its own.

## What it collects

Nothing. The plugin does not read, store or send personal data, credentials or the contents of
your projects. Its author receives no data from you through it.

## Network access

The first time the skill is used outside the kit's own repository, Claude tells you it will
download one pinned commit (`0f064b7`) of the public repository <https://github.com/nirwo/components>
as an archive into `~/.cache/nir-kit/0f064b7`, checked against a SHA-256 checksum. That is a
read-only download from GitHub;
nothing from your machine is uploaded. GitHub's own privacy statement covers that request:
<https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement>.

Files are then copied from that folder into your project. Nothing from the kit is run.

## Claude

Your conversations with Claude are handled under Anthropic's terms and privacy policy, not by
this plugin.

## Contact

Open an issue at <https://github.com/nirwo/components/issues>.
