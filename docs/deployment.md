# Deployment and rollback

## Current status

The company frontend runs on Workers Static Assets at `hypertext.studio`, served by `hypertext-studio-site` through a managed Custom Domain. The shared Studio pipeline in `TheHypertextStudio/release-engineering` owns deployment. `studio.yaml` declares the site as a `static-site` component with `distribution: workers`, `hosting/cloudflare.config.ts` as its configuration, built once in `staging` mode and once in `production` mode. A push to `main` builds a candidate and delivers it to staging, and a promotion of a reviewed candidate publishes it to production. Pages is not a publication or recovery dependency.

The earlier custom candidate, promotion and `staging-recovery` workflows have been removed. Use the pinned `cf` CLI and Cloudflare's native version/deployment history.

## Browser session boundaries

The public Studio website does not issue product authentication cookies or
receive product refresh credentials. Staff preview access is handled separately
by the exact-host Cloudflare Access application and its Studio staff policy.

Company applications follow the [Studio browser session standard](https://github.com/TheHypertextStudio/product-standards/blob/main/docs/product-standards.md#browser-session-boundaries): host-only application sessions, refresh credentials confined to the auth host, and explicit tenant session handoffs. Production and staging use independent credential stores and exact allowed origins. A staging child domain is permitted once legacy production parent-domain cookies are retired; a narrower new cookie alone does not erase those legacy cookies.

## Build and inspect locally

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview:worker
```

Astro produces `dist/`. `hosting/cloudflare.config.ts` serves that output directly. CI retains this same directory as a standard Actions artifact and runs the existing artifact browser checks against it. `_headers` and `_redirects` are maintained in `public/` and copied by Astro.

## Staging

The shared pipeline deploys each candidate built from `main` to `hypertext-studio-site-staging`. Pull requests and failed checks do not deploy.

`staging.hypertext.studio` uses Cloudflare Access with the existing Google Workspace identity provider and the reusable `Hypertext Studio website previews` policy, allowing authenticated `@hypertext.studio` staff. Workers.dev and version preview URLs remain disabled. Staging routes are intentionally omitted from `hosting/cloudflare.config.ts` so deployment preserves the existing custom domain without requiring zone permissions.

For an authorized local staging deployment from reviewed source:

```sh
pnpm build
pnpm --dir hosting exec cf deploy --mode staging
pnpm exec cf workers deployments list --worker hypertext-studio-site-staging
```

Run deployment from reviewed source after ordinary CI succeeds. Confirm the selected Cloudflare account is Hypertext Studio. Preserve the existing staging route and Access protection. Record the native deployment/version IDs in the release notes, then review actual pages, redirects, assets and headers at the staging hostname.

The reusable Access policy is `2fddfb97-c128-4226-b4e6-8e7e97a0d07e`; Studio's Access application is `79db268c-2596-45e7-a69f-8c8a445d799c`. These are configuration identifiers, not credentials. Other company staging hosts should use this same staff policy and identity provider. The first ordinary staging deployment passed in [run38175180162](https://github.com/TheHypertextStudio/website/actions/runs/38175180162). Authenticated homepage/About rendering, canonical redirects, asset delivery and headers were observed, and a native version rollback served the retained homepage before restoring the new version. Complete staged journeys remain required; an anonymous login redirect alone does not prove the website works.

## Production deployment

Review accepted staging output, production DNS, TLS and route ownership before publication. The managed `hypertext.studio` Custom Domain selects `hypertext-studio-site`; the frontend also retains the `hypertext.studio/*` route. The separate `www`, `poem`, Webmention, Micropub and oEmbed Workers retain their more-specific routes and data.

Administer managed Custom Domains through Cloudflare's native API using an approved operator profile, separately from Worker build/deploy credentials and configuration. Read the existing account, zone, hostname and Worker/environment association before an approved change; read back that exact association and its managed DNS afterward. Do not add domain provisioning to restricted deployment configuration or replace service routes. A code upload does not establish domain ownership or TLS readiness.

After production approval, promote the reviewed candidate through the shared pipeline. The equivalent manual command from reviewed source is:

```sh
pnpm build
pnpm --dir hosting exec cf deploy --mode production
```

A future automated deployment should use a conventional GitHub Actions deployment job with a protected production environment, scoped provider credentials and concurrency control. There is no custom manifest, recovery journal, activation variable or second package format to introduce.

## Confirm the serving version

After a deployment or rollback, read the native Custom Domain association and the selected Worker deployment/version. Inspect that exact version's assets settings, headers, redirects and bindings; generic script settings can describe a different, latest uploaded version.

The frontend serves assets directly and has no executing script to tail. Accept it through the native domain-to-selected-version association, verified public TLS, exact page/feed/sitemap and asset bytes compared with the reviewed build, security headers, canonical redirects and read-only service responses. A deployment selection alone does not establish public delivery. Use existing build output; no identity wrapper or custom acceptance runner is required.

For supporting Workers with executing scripts, correlate requests with native runtime events and the intended `scriptVersion.id` when diagnosing a transition. Do not hide failed requests behind successful ones. Stop temporary tails and remove temporary debug settings afterward; debug logging is not runtime acceptance.

## Native Worker rollback

Inspect the version history and choose the previously accepted version:

```sh
pnpm exec cf workers deployments list --worker hypertext-studio-site
pnpm exec cf workers versions list --worker hypertext-studio-site
pnpm exec cf workers deployments create --worker hypertext-studio-site --strategy percentage \
  --versions '[{"version_id":"<previous-version-id>","percentage":100}]'
```

For staging, name `hypertext-studio-site-staging`. Cloudflare documents [native rollback](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/). Worker version rollback does not restore managed Custom Domains, DNS, route ownership, databases or external services. Reverse only an explicitly approved routing change to its recorded baseline, preserving every supporting service owner.

Retain source and build configuration for redeployment, and use native Worker version rollback to restore an accepted previous version. Verify domain association, selected-version resources and public delivery again after recovery. Removing the frontend route or restoring a Pages CNAME is not a recovery path. No fixed observation or recovery delay is required.
