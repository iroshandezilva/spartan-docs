import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import linearDocs from '../lib/linear-docs.json' with { type: 'json' };
import { redirects, redirectsFile, headersFile } from '../scripts/cloudflare-files.mjs';

const root = path.resolve(import.meta.dirname, '..');

async function mdxFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await mdxFiles(full)));
    else if (entry.name.endsWith('.mdx')) out.push(full);
  }
  return out;
}

test('retired project routes still redirect to their Linear documents', async () => {
  for (const [slug, destination] of Object.entries(linearDocs)) {
    if (slug === '') continue;
    assert.equal(redirects.find(([from]) => from === `/docs/${slug}`)?.[1], destination, slug);
    assert.ok(redirectsFile().includes(`/docs/${slug} ${destination} 307\n`), slug);
  }
  assert.equal(redirects.some(([from]) => from === '/docs/' || from === '/docs'), false, 'the docs home is real content');
  assert.ok(redirectsFile().startsWith('/ /docs 307\n'), 'the root opens the docs');
  assert.match(headersFile(), /\/storybook\/\*\n  X-Frame-Options: SAMEORIGIN/);
});

test('every published page has a title and description', async () => {
  for (const file of await mdxFiles(path.join(root, 'content/docs'))) {
    const front = (await readFile(file, 'utf8')).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    assert.match(front, /^title: .+/m, `${file} needs a title`);
    assert.match(front, /^description: .+/m, `${file} needs a description`);
  }
});

test('published docs reference only stories in the Storybook of the installed component version', async () => {
  const index = await readFile(path.join(root, 'public/storybook/index.json'), 'utf8').catch(() => assert.fail('public/storybook is missing. Run pnpm storybook:fetch.'));
  const stories = new Set(Object.keys(JSON.parse(index).entries));
  for (const file of await mdxFiles(path.join(root, 'content/docs'))) {
    for (const [, id] of (await readFile(file, 'utf8')).matchAll(/(?:story|StorybookLink story)="([^"]+)"/g)) {
      assert.ok(stories.has(id), `${path.relative(root, file)} embeds unknown story ${id}`);
    }
  }
});

test('docs do not use em dashes', async () => {
  for (const file of await mdxFiles(path.join(root, 'content/docs'))) {
    assert.ok(!(await readFile(file, 'utf8')).includes(String.fromCharCode(0x2014)), `${file} contains an em dash`);
  }
});

test('component previews: generated examples are current, use only defined elements, and every preview has examples', async () => {
  const { renderExamples, collectExamples } = await import('../scripts/generate-examples.ts');
  assert.equal(await readFile(path.join(root, 'lib/examples.generated.json'), 'utf8'), renderExamples(), 'run pnpm examples:build');
  const dist = path.join(root, 'node_modules/@iroshandezilva/spartan-components/dist');
  const defined = new Set<string>();
  for (const group of ['components', 'templates']) {
    for (const name of await readdir(path.join(dist, group))) {
      const define = await readFile(path.join(dist, group, name, 'define.js'), 'utf8').catch(() => '');
      for (const m of define.matchAll(/(?:define\(|\[)['"](sp-[a-z-]+)['"]/g)) defined.add(m[1]);
    }
  }
  assert.ok(defined.size > 0, 'no elements found in the installed package');
  const examples = collectExamples();
  for (const e of examples) {
    for (const [, tag] of e.code.matchAll(/<(sp-[a-z-]+)/g)) assert.ok(defined.has(tag), `${e.id} uses <${tag}>, which the installed components do not register`);
    assert.doesNotMatch(e.code, /—/, `${e.id} has an em dash`);
  }
  const ids = new Set(examples.map(e => e.id));
  const components = new Set(examples.map(e => e.component));
  for (const file of await mdxFiles(path.join(root, 'content/docs'))) {
    const mdx = await readFile(file, 'utf8');
    for (const m of mdx.matchAll(/<ComponentPreview\b([^>]*)\/>/g)) {
      const component = m[1].match(/component="([^"]+)"/)?.[1];
      const example = m[1].match(/example="([^"]+)"/)?.[1];
      assert.ok(component || example, `${file}: ComponentPreview needs component or example`);
      if (component) assert.ok(components.has(component), `${file}: no examples for ${component}`);
      if (example) assert.ok(ids.has(example), `${file}: no example ${example}`);
    }
  }
});
