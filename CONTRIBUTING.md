# Contributing

Components, tokens and Storybook live in the [design system repository](https://github.com/wearehaux/spartan). Change them there. This repository holds the pages that explain them.

## Change a page

1. Branch from `main`.
2. Edit the page in `content/docs`. Describe only what the installed package does.
3. Run `pnpm build`, `pnpm typecheck` and `pnpm test`.
4. Run `pnpm changeset` if readers will notice the change.
5. Open a pull request into `main`. It merges when `validate` passes.

## Add a component page

1. Release the component first, then update both packages here: `pnpm update --latest "@iroshandezilva/spartan-*"`.
2. Copy `content/templates/component-page.mdx` to `content/docs/components/<name>.mdx` and add the name to `content/docs/components/meta.json`.
3. Add examples in `content/examples/<name>/` and run `pnpm examples:build`.
4. Fill every table from the component source.
5. With the site running, run `pnpm previews:check components/<name>`. It needs Chromium: run `pnpm exec playwright-core install chromium` once.

Do not use em dashes in pages. A test checks this.
