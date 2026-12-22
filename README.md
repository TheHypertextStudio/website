# Hypertext Studio website

The company website for Hypertext Studio: Docket, LogDate, Curfew, company information, and the studio's publishing endpoints.

## Start here

```sh
./bootstrap packages setup
./bootstrap worktree prepare
pnpm dev
```

Package authentication setup runs once per machine after GitHub CLI login with package-read access. Fresh worktrees reuse it without token exports.

The shared Studio standard in `TheHypertextStudio/release-engineering` pins Node, pnpm and the lint and format rules, and `./run setup` installs them. The shared frontend packages are pinned in `package.json` and `pnpm-lock.yaml`. See [configuration](docs/configuration.md) for registry authentication and optional values.

## Common commands

| Command               | Purpose                                                  |
| --------------------- | -------------------------------------------------------- |
| `./run setup`         | Install the Studio toolchain and dependencies            |
| `pnpm dev`            | Start Astro through Portless                             |
| `./run check`         | Run the shared lint, format, type, test and build checks |
| `pnpm build`          | Generate public metadata and build Astro into `dist/`    |
| `pnpm preview:worker` | Serve the built site locally with `cf dev`               |
| `make dev-all`        | Start the site and five supporting Workers locally       |
| `make test-e2e-all`   | Run the existing cross-browser checks                    |

Read [local development](docs/DEVELOPMENT.md) for the site and support-service workflows.

## Hosting and services

Astro outputs static files. Cloudflare Workers Static Assets serves `dist/` using `hosting/cloudflare.config.ts`. The static site needs no custom Worker entrypoint. The five supporting Workers remain independent services: `www`, `poem`, `webmention`, `micropub`, and `oembed`. Each has a `cloudflare.config.ts` beside its source code, which returns the staging or the production Worker for the mode it is built in. The `cf` CLI builds, runs and deploys all six.

The existing Webmention D1 database remains bound only to the production Webmention Worker. Micropub's GitHub write token remains a secret on the production Micropub Worker; it is not included in the site Worker, site assets, or previews.

## Release status

Production runs on Workers Static Assets through the managed `hypertext.studio` Custom Domain. The shared Studio pipeline checks every pull request and push to `main`, and `studio.yaml` declares the site's Workers deployment. Pages is not a publication or recovery dependency. See [deployment and rollback](docs/deployment.md).

## Documentation

- [Configuration](docs/configuration.md)
- [Local development](docs/DEVELOPMENT.md)
- [Architecture](docs/architecture.md)
- [Deployment and rollback](docs/deployment.md)
- [Operations](docs/operations.md)
- [Content](docs/content.md)
- [IndieWeb endpoints](docs/indieweb.md)
- [Site principles](docs/mission.md)

## Worktree setup

For a fresh checkout, run `./bootstrap worktree prepare`. The pinned Studio bootstrap engine reuses native dependency caches and keeps installed dependencies and mutable build outputs local to this checkout. This command does not build applications or start services. Use the package scripts above for development and builds.

## License

[MIT](LICENSE)
