import { createMDX } from 'fumadocs-mdx/next';

// The site is exported to static files in out/ and served by Cloudflare (wrangler.jsonc). Redirects and
// headers need a server in Next.js, so scripts/cloudflare-files.mjs writes them as Cloudflare rules instead.
export default createMDX()({
  output: 'export',
  reactStrictMode: true,
  // Stops `next dev` from writing its own rules into AGENTS.md.
  agentRules: false,
  turbopack: { root: import.meta.dirname },
});
