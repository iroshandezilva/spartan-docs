// Puts the Storybook that matches the installed component version in public/storybook, where the docs embed it.
// The design system repository attaches it to each component release on GitHub.
//
//   pnpm storybook:fetch
//   SPARTAN_STORYBOOK_DIR=<storybook-static folder> pnpm storybook:fetch   use a local build instead
import { execFileSync } from 'node:child_process';
import { access, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const name = '@iroshandezilva/spartan-components';
const to = join(root, 'public/storybook');
const { version } = JSON.parse(await readFile(join(root, 'node_modules', name, 'package.json'), 'utf8'));

const install = async from => {
  await access(join(from, 'index.json'));
  await rm(to, { recursive: true, force: true });
  await cp(from, to, { recursive: true });
};

const local = process.env.SPARTAN_STORYBOOK_DIR;
if (local) {
  await install(local);
  console.log(`Copied Storybook from ${local}`);
} else {
  const url = `https://github.com/wearehaux/spartan/releases/download/${encodeURIComponent(`${name}@${version}`)}/storybook-static.tgz`;
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`No Storybook for ${name} ${version}: ${url} answered ${response.status}.`);
    process.exit(1);
  }
  const dir = await mkdtemp(join(tmpdir(), 'spartan-storybook-'));
  try {
    const archive = join(dir, 'storybook.tgz');
    const files = join(dir, 'files');
    await writeFile(archive, Buffer.from(await response.arrayBuffer()));
    await mkdir(files);
    execFileSync('tar', ['-xzf', archive, '-C', files]);
    await install(files);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
  console.log(`Downloaded Storybook for ${name} ${version}`);
}
execFileSync(process.execPath, [join(root, 'scripts/check-public-icons.mjs'), to], { stdio: 'inherit' });
