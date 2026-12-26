# Releasing

The site has its own version and changelog. It upgrades the Spartan packages when we choose.

## Versions

- **Patch:** corrections and wording.
- **Minor:** new pages or features, or a new minor version of the components.
- **Major:** a new major version of the components.

1. Add a changeset to your pull request with `pnpm changeset`.
2. After it merges, the `release` workflow opens a pull request named **Release** that updates the version and `CHANGELOG.md`.
3. Merge it. The workflow creates the Git tag and the GitHub Release.

GitHub does not start `validate` on a pull request that a workflow opened. Close and reopen the Release pull request to start it.

## Deploys

Every push to `main` that passes `validate` deploys the files that were tested. It needs these repository settings:

- Secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Variable `DEPLOY_ENABLED` set to `true`. Without it, nothing deploys.
- "Allow GitHub Actions to create and approve pull requests" turned on, for the `release` workflow.

To deploy by hand, run `pnpm build` then `pnpm deploy:site`. To undo a deploy, run `pnpm dlx wrangler@4.177.0 rollback`.
