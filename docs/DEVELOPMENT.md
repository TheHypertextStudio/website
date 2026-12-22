# Local development

## Quickstart

Installing dependencies needs read access to the Studio's private `@thehypertextstudio` packages (`web-config`, which supplies the shared lint, format and TypeScript settings). Maintainers have it; without it, `pnpm install` stops with an authorization error. An outside contributor can still propose a change: open a pull request, and its checks install, test and build it.

The shared Studio standard pins Node, pnpm and the lint and format rules. `./run setup` installs exactly those versions.

With package access, a fresh clone builds and tests with:

```sh
./run setup
./run check
```

`./run check` runs the shared ESLint and Prettier checks, then type checking, the unit and Worker tests, and the build. `pnpm build` writes the site to `dist/`. Run `pnpm dev:astro` to serve the site on port 4321.

## Maintainer setup

Prepare a fresh checkout with the Studio bootstrap:

```sh
./bootstrap worktree prepare
pnpm dev
```

The standard pins Node and pnpm. For an existing prepared checkout, use `pnpm install --frozen-lockfile` when dependencies change. Private package authentication is described in [configuration](configuration.md).

Astro runs at `https://hypertext.localhost`. `pnpm dev:astro` starts Astro directly on port 4321. `make dev-all` starts the site and its five supporting Workers on separate local origins using the existing development supervisor.

The supervisor applies migrations only to local Webmention D1 state. Local Micropub credentials belong in the ignored `workers/micropub/.dev.vars` file.

## Checks and builds

```sh
./run check
pnpm preview:worker
```

`pnpm build` generates optional public identity metadata and images, then runs Astro. The output is `dist/`. `hosting/cloudflare.config.ts` serves this directory directly, and `hosting/wrangler.config.ts` names it; no second archive is required.

Existing browser checks remain available through `pnpm test:e2e:all` and `pnpm test:artifact`. The shared pipeline does not run them yet, so run them locally before a release.

Do not edit generated `dist/`, `.astro/` or `.cloudflare/` files. Public redirects and headers live in `public/_redirects` and `public/_headers`. Add permanent canonical redirects for new directory routes to `_redirects`.
