# Project instructions

This repository is the documentation site for the Spartan Design System. Read [README.md](README.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [RELEASING.md](RELEASING.md) first.

## Boundaries

- Components, tokens, Storybook and Figma work belong to the [design system repository](https://github.com/wearehaux/spartan). Never copy or import its files here, and never use a path outside this repository. Use the published packages.
- Never edit generated files: `lib/examples.generated.json`, `public/storybook`, `out`.
- Never publish a Storybook that contains the licensed Central Icons set. Do not weaken `scripts/check-public-icons.mjs`.

## Work

- Tasks are in Linear, in the Docs site project of the [Spartan Design System initiative](https://linear.app/wearehaux/initiative/spartan-design-system-b160f723f874). Set an issue In Progress when you start and keep its PR link and status current.
- Project notes are in the Obsidian vault folder `~/Documents/brainer/02 Projects/Spartan/`.
- Decisions about the site are in [decisions/docs.md](decisions/docs.md). Add new ones as `Proposed` until Iroshan confirms.
- Branch from `main` and open a pull request into `main`. Squash merge when `validate` passes. Never skip or weaken a check.

## Pages

- Describe implemented behavior only, checked against the installed package.
- Every component page has live previews. Check them with `pnpm previews:check <page>`.
- Do not use em dashes.
