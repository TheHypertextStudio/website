# Configuration

The shared Studio standard pins Node and pnpm, and `./run setup` installs them. `package.json` and each Worker's own `package.json` pin `cf` and Wrangler to the Studio's versions, and `pnpm-lock.yaml` pins dependencies. `cf` is the command to use; it runs the installed Wrangler to bundle a Worker, because these Workers do not build with Vite. The existing shared worktree bootstrap prepares local dependencies; package scripts invoke the actual framework and provider tools.

The shared frontend configuration package is the private GitHub Package `@thehypertextstudio/web-config`, pinned to `0.0.3` in `package.json` and resolved through `pnpm-lock.yaml`. Refresh it through the ordinary package workflow with approved registry access. Keep registry dependencies reproducible across local setup and CI; do not commit local package overrides or use a local tarball checksum as registry integrity.

Run `./bootstrap packages setup` once per machine after `gh auth login --hostname github.com` with package-read access. The shared setup verifies access and installs a user-level GitHub CLI credential helper without saving a token. Fresh worktrees reuse the helper without shell exports. Repeat setup preserves unchanged files and unrelated npm settings. Use `./bootstrap packages check @thehypertextstudio/web-config` to verify effective access. Online `worktree prepare` checks every private Studio package in its frozen lockfile before installing dependencies.

`pnpm-workspace.yaml` explicitly permits install scripts only for `esbuild`, `sharp`, and `workerd`, the same native dependencies already rebuilt by `scripts/bootstrap-worktree`. This checked-in policy lets fresh pnpm 11 installs prepare those tools without relying on machine-local build approvals. Dependency scripts outside this allowlist remain blocked.

pnpm 11's default 24-hour release-age policy remains active. The only immediate-install exceptions are the exact reviewed internal versions `@thehypertextstudio/web-config@0.0.3` and `@thehypertextstudio/format-config@0.0.1`. New package versions require their own review; no organization-wide age exception is configured.

CI uses each repository's short-lived `GITHUB_TOKEN` with `packages: read` and explicit package read grants. Install authentication uses a temporary trusted pnpm user configuration containing only an environment placeholder; the install step removes it on exit. Keep credentials outside repository files and build artifacts.

Use workload identity federation wherever the provider supports it. Do not create classic personal access tokens as a package-access workaround. A repository that cannot receive a native package grant needs a reviewed secret-free access design before its authenticated setup can be accepted. Local setup likewise needs an approved authentication method; hosted token access does not establish local registry access.

Cloudflare's current [GitHub Actions deployment guide](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) documents API-token authentication. No supported native GitHub OIDC exchange was established. Google WIF can authenticate supported Google services; it does not authenticate Cloudflare. An `id-token: write` permission alone does not authenticate deployment. Review existing credential scope before activating provider callers; no new credential is authorized by this setup reference.

## Website hosting

`hosting/cloudflare.config.ts` declares the Studio account and distinct staging and production Worker names, and `hosting/wrangler.config.ts` points Workers Static Assets at Astro's `dist/` directory. They live in `hosting/` so that `cf` reads the finished site instead of detecting Astro and running its own build. No custom release metadata endpoint or deployment runner is required.

The staging host is `staging.hypertext.studio`; the production host is `hypertext.studio`. Managed Custom Domains are administered separately from code uploads through Cloudflare's native API, using approved operator access. Keep domain declarations out of restricted deployment configuration. Staging routing is omitted from the config; production retains its explicit apex route and the separately managed Custom Domain. `workersDev` and `previewUrls` are disabled. Preserve every more-specific supporting service route.

Use separately scoped deployment credentials for staging and production. Site runtime has no secrets or database bindings. Package installation uses the repository's short-lived GitHub token; Cloudflare deployment authentication remains separate.

## Supporting Workers

Each service owns `workers/<service>/cloudflare.config.ts`. `--mode production` selects the production Worker, and every other mode, including none, selects staging. Worker code takes its binding types from that file through `workers/shared/types.ts`, so no types are generated or committed.

| Service      | Configuration                             | Production data or secret                         |
| ------------ | ----------------------------------------- | ------------------------------------------------- |
| `www`        | `workers/www/cloudflare.config.ts`        | None                                              |
| `poem`       | `workers/poem/cloudflare.config.ts`       | None                                              |
| `webmention` | `workers/webmention/cloudflare.config.ts` | Existing `hypertext-studio` D1 only               |
| `micropub`   | `workers/micropub/cloudflare.config.ts`   | `GITHUB_TOKEN` secret only on the Micropub Worker |
| `oembed`     | `workers/oembed/cloudflare.config.ts`     | None                                              |

The staging Webmention binding uses a distinct placeholder identity for local configuration; remote staging deployment requires an explicitly provisioned database and a reviewed config update. Local migrations apply to that placeholder database. Never replace the production database ID or point preview workloads at the production database. Do not put Micropub's token in `.env`, site configuration, workflow artifacts, or local candidate files. Local Micropub development may use the ignored `workers/micropub/.dev.vars` file. Its staging `GITHUB_REPO` is deliberately unset until an isolated repository and restricted token are provisioned. Production supporting Workers explicitly disable `workers.dev` and preview URLs, matching their existing provider visibility.

## Optional public identity

- `BLUESKY_HANDLE` enables Bluesky profile and syndication links.
- `BLUESKY_DID` generates `/.well-known/atproto-did`.

Blank values publish nothing. Set public build variables in the build workflow so their values are included in the built output.
