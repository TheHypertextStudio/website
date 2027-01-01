# Hypertext Studio website

The source of [hypertext.studio](https://hypertext.studio), the Studio's website.

It holds the Studio's pages and posts, and five small Cloudflare Workers that serve things like [webmentions](docs/indieweb.md) and link previews.

## Status

The website is live at [hypertext.studio](https://hypertext.studio).

## Build

Installing the dependencies needs access to private [Hypertext Studio](https://hypertext.studio) packages, so only Studio members can build the site today. With access:

```sh
./bootstrap packages setup    # once per computer, after signing in to the GitHub CLI
./run setup                   # install the tools and dependencies
pnpm dev:astro                # http://localhost:4321
```

`./run check` runs the same checks as CI. [Development](docs/DEVELOPMENT.md) covers the Workers, previews and browser tests.

## Code

The site is built with [Astro](https://astro.build) and hosted on Cloudflare.

| Folder    | Contents                    |
| --------- | --------------------------- |
| `src`     | Pages, posts and components |
| `workers` | The Cloudflare Workers      |
| `public`  | Files served as they are    |
| `hosting` | Cloudflare settings         |
| `tests`   | Tests                       |

## Documentation

- [Development](docs/DEVELOPMENT.md)
- [Architecture](docs/architecture.md)
- [Configuration](docs/configuration.md)
- [Writing content](docs/content.md)
- [IndieWeb endpoints](docs/indieweb.md)
- [Deployment and rollback](docs/deployment.md)
- [Operations](docs/operations.md)
- [Site principles](docs/mission.md)

## Contributing

If you find a mistake, you can open a pull request without package access, and a maintainer will run the checks for you. Start with the [contributing guide](https://github.com/TheHypertextStudio/.github/blob/main/CONTRIBUTING.md).

Report security problems [privately on GitHub](https://github.com/TheHypertextStudio/website/security/advisories/new).

## License

[MIT](LICENSE)
