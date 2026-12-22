# Operations

## Local services

`make dev-all` starts the site plus all five staging Worker configurations from the repository root:

| URL                            | Service                           |
| ------------------------------ | --------------------------------- |
| `https://hypertext.localhost`  | Astro site                        |
| `https://www.localhost`        | Canonical redirect                |
| `https://poem.localhost`       | `GET /api/poem`                   |
| `https://webmention.localhost` | Webmention receive/list endpoints |
| `https://micropub.localhost`   | Micropub config/publish endpoint  |
| `https://oembed.localhost`     | oEmbed endpoint                   |

Interrupting the command stops every child process.

The supervisor gives every Worker its own inspector port, and `cf` keeps each Worker's local state in its own `.cloudflare/` directory. Optional local Worker secrets belong in an ignored `.dev.vars` file beside the Worker, such as `workers/micropub/.dev.vars`; the shared site `.env` is never injected into Worker runtimes.

## Health and logs

```sh
./bootstrap worktree check
pnpm check
pnpm exec cf observability tail --worker hypertext-studio-webmention
pnpm exec cf observability tail --worker hypertext-studio-micropub
BASE_URL=https://hypertext.studio bash scripts/smoke.sh
```

Worker observability is enabled on the production configuration for each supporting service.

## Webmention moderation

Only verified mentions persist after automated verification. To hide a verified mention:

```sh
pnpm --dir workers/webmention exec cf d1 query b1ea6c3b-1315-4bbc-ac9b-5751c4253883 --mode production \
  --sql "UPDATE webmentions SET status = 'rejected' WHERE id = <id>"
```

To inspect recent verified mentions:

```sh
pnpm --dir workers/webmention exec cf d1 query b1ea6c3b-1315-4bbc-ac9b-5751c4253883 --mode production \
  --sql "SELECT id, source, target, mention_type, received_at FROM webmentions WHERE status = 'verified' ORDER BY received_at DESC LIMIT 100"
```

## Credentials

- Rotate Micropub publishing: `pnpm --dir workers/micropub exec cf workers secrets update GITHUB_TOKEN --worker hypertext-studio-micropub --mode production`, which asks for the value and masks it.
- Refresh local Cloudflare authentication with `cf auth login`; `cf` keeps its own sign-in and does not reuse Wrangler's. Provider setup is separate from checkout preparation and must not create or update routes without an approved release operation.
- Never place provider tokens in `.env`, generated types, command arguments, or committed documentation.

## Deployment history

Use `cf`'s native deployment and version history and the Cloudflare dashboard. See [deployment and rollback](deployment.md). The one-off inventory workflow and recovery script have been retired; dated migration evidence is historical.

## Optional identities

Blank social variables are the supported default. To add a Bluesky domain identity, set both the repository Actions variable `BLUESKY_DID` and, when the profile should be public, `BLUESKY_HANDLE`; include those public values in the reviewed build, publish through the approved native production deployment, and verify the resulting well-known endpoint before completing provider verification.
