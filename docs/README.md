# Documentation

Everything you need to build, run, and write for `hypertext.studio`.

## Posture

- [`mission.md`](mission.md) — what the studio is for; the tiebreaker when the spec leaves a decision open

## Setup & operations

- [`architecture.md`](architecture.md) — how the site is put together
- [`configuration.md`](configuration.md) — pinned toolchain, shared packages, Worker bindings, and secrets
- [`DEVELOPMENT.md`](DEVELOPMENT.md) — local setup, site, supporting Workers, and checks
- [`deployment.md`](deployment.md) — native Workers deployment, production cutover, and rollback
- [`operations.md`](operations.md) — rotating the DNS poem, status panel keys, webmention runbooks, manual VoiceOver checklist
- [`indieweb.md`](indieweb.md) — IndieWeb tier 3 conformance, posture, and parser choice

## Writing

- [`content.md`](content.md) — how to write and publish a study
- [`content/style-guide.md`](content/style-guide.md) — voice, microcopy, do-not-say list
- [`content/legal-policy-baseline.md`](content/legal-policy-baseline.md) — shared policy language, product differences, and publication requirements

## Conventions

- Commits follow [Conventional Commits](https://www.conventionalcommits.org/).
- `./run check` runs the shared Studio lint, format, type, test and build checks, the same ones CI runs.
- The build spec lives outside the repo and is referenced from `architecture.md`.
