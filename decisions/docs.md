# Docs decisions

The published docs site (`content/docs`, Next.js and Fumadocs). IDs continue from the design system repository, where DOC-001 to DOC-003 were made. Use the same format: date, status, links, then decision, why and consequences. Newest first.

## DOC-004: Storybook comes from the component release

- **Date:** 2026-12-26
- **Status:** Proposed
- **Links:** [SDS-227](https://linear.app/wearehaux/issue/SDS-227), [fetch-storybook.mjs](../scripts/fetch-storybook.mjs)

**Decision.** Each component release in the design system repository attaches its static Storybook as `storybook-static.tgz`. The docs build downloads the one for the installed component version and serves it at `/storybook`.

**Why.** The docs embed and link to stories but no longer hold their source. Tying Storybook to the installed version keeps stories and previews in step. Publishing Storybook to npm would add a third package that nobody installs.

**Consequences.** The design system release workflow must attach the file, and must build it with `SPARTAN_PUBLIC_BUILD=1`. A docs build fails if the release has no Storybook.

## DOC-003: The docs site is static files on Cloudflare, and Storybook has no site of its own

- **Date:** 2026-12-25
- **Status:** Accepted
- **Links:** [SDS-229](https://linear.app/wearehaux/issue/SDS-229), [wrangler.jsonc](../wrangler.jsonc), [cloudflare-files.mjs](../scripts/cloudflare-files.mjs)

**Decision.** The docs site moves from Vercel to Cloudflare Workers static assets. Next.js exports it to static files, so no server code runs. Only the docs site is hosted. The docs keep a copy of Storybook at `/storybook`, because their pages embed and link to stories.

**Why.** Iroshan asked for Cloudflare hosting and for the docs to be the only live site. Every page and the search index are already known at build time, so a server adds cost and upkeep with no benefit.

**Consequences.** Redirects and headers are Cloudflare rules written after the build, and `next dev` does not apply them. Search downloads its index (about 0.8 MB compressed) when the dialog opens. Features that need a server, such as image optimization, are not available. Deploys are by hand until the docs repository exists (SDS-227).

## DOC-001: The docs site is usage documentation only

- **Date:** 2026-12-07 (recorded; adopted earlier)
- **Status:** Accepted
- **Links:** [Spartan Design System initiative](https://linear.app/wearehaux/initiative/spartan-design-system-b160f723f874)

**Decision.** The docs site publishes how to use the design system: getting started, foundations, theming and component references with live previews. Project documentation lives in Linear and this repository, not on the site.

**Why.** Mixing project management pages into the public docs confused the two audiences.

**Consequences.** Retired project routes redirect to Linear. Each component ships with its docs page.

## DOC-002: Docs site layout with a detached content panel

- **Date:** 2026-12-22
- **Status:** Proposed
- **Links:** Figma page `Documentation site` (node 1340:16), frame `Docs site / Desktop 1440 / Button` (1341:32)

**Decision.** The docs site gets a new design, drawn first in Figma. The side navigation sits on the muted page background (`color/surface/muted`). The page content sits in its own white panel (`color/surface/default`, `color/border/subtle` border, `radius/xl`), inset 8 px from the window edge. The panel holds the article, 764 px wide, and an "On this page" list. A component page has a header (title, Open in Figma, status badge, last updated, description), Examples, Code, Guidelines and Changelog tabs, then sections with example boxes (preview, optional controls, a footer with Show code and Copy code) and a feedback row. Everything uses Spartan components, text styles and semantic color variables. Three local components support it: `Docs site / Nav item`, `Docs site / TOC item` and `Docs site / Example footer`.

**Why.** The current Fumadocs layout looks generic. A detached panel separates navigation from reading and matches the reference Iroshan supplied.

**Consequences.** Only the Button page at 1440 px exists so far. The site code is not changed until this is accepted. The live demo toolbar has three switches: color scheme (Light, Dark), Style (Atlas, Selene, Helios, Ares) and Density (Relaxed, Compact), plus Reset. Open point: the mobile layout.
