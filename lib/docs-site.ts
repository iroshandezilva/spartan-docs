import pkg from '../package.json' with { type: 'json' };

/** Constants the docs shell shows. Plain module so both server and client components can read them. */
export const docsVersion = `v${pkg.version.split('.').slice(0, 2).join('.')}`;
/** The design system repository: components, tokens and Storybook. */
export const githubUrl = 'https://github.com/wearehaux/spartan';
/** Problems with a page go to this repository. */
export const issuesUrl = 'https://github.com/wearehaux/spartan-docs/issues/new';
