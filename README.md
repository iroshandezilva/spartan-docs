# Spartan Docs

The documentation site for the [Spartan Design System](https://github.com/wearehaux/spartan): how to install it, its foundations and theming, and a page with live previews for every component.

Live at https://spartan-docs.iroshandezilva.workers.dev.

The site is Next.js with Fumadocs, exported to static files and served by Cloudflare. It installs `@iroshandezilva/spartan-components` and `@iroshandezilva/spartan-tokens` from npm and shares no files with the design system repository.

## Run it

You need Node 26 and pnpm.

```sh
pnpm install
pnpm storybook:fetch   # Storybook for the installed component version, for the embeds
pnpm dev               # http://127.0.0.1:4310
```

| Command | What it does |
| --- | --- |
| `pnpm build` | Downloads Storybook, builds the site into `out/` and writes the Cloudflare rules |
| `pnpm serve` | Serves `out/` with Cloudflare's runtime, including redirects and headers |
| `pnpm typecheck` | Checks types |
| `pnpm test` | Checks page metadata, story ids, examples and redirects. Needs `pnpm storybook:fetch` or a build first |
| `pnpm previews:check components/button` | Plays the live previews on a page of the running site and reports failures. Run `pnpm exec playwright-core install chromium` once first |

## Where things are

- `content/docs`: the pages (MDX), ordered by each folder's `meta.json`.
- `content/examples`: the live examples, one HTML file each. `pnpm examples:build` turns them into `lib/examples.generated.json`.
- `app`, `components`, `lib`: the site itself.
- `decisions`: why the site works the way it does.

See [CONTRIBUTING.md](CONTRIBUTING.md) to change a page and [RELEASING.md](RELEASING.md) for versions and deploys.

## Storybook

Some pages embed Storybook stories from `/storybook`. Each component release in the design system repository has its Storybook attached, and `pnpm storybook:fetch` downloads the one for the installed version. To try an unreleased Storybook, use `SPARTAN_STORYBOOK_DIR=<folder> pnpm storybook:fetch`.

The build and the deploy stop if that Storybook contains the licensed Central Icons set, which may not be shared publicly.

## License

[MIT](LICENSE)
