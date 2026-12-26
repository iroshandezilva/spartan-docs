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

test('playground controls and the documented properties match the installed component', async () => {
  const { playgrounds, LABEL } = await import('../lib/playgrounds.ts');
  const components = path.join(root, 'node_modules/@iroshandezilva/spartan-components/dist/components');
  // Types and slots come from the published .d.ts files, defaults from the constructors in the .js files.
  const read = async (file: string) => ({ types: await readFile(path.join(components, `${file}.d.ts`), 'utf8'), js: await readFile(path.join(components, `${file}.js`), 'utf8') });
  const shared = await read('shared/sp-action-base');
  for (const [name, spec] of Object.entries(playgrounds)) {
    const own = await read(`${name}/${spec.tag}`);
    const parts = own.js.includes('sp-action-base') ? [own, shared] : [own];
    const source = parts.map(p => p.types).join('\n');
    const js = parts.map(p => p.js).join('\n');
    const typeOf = (prop: string) => source.match(new RegExp(`^    ${prop}\\??: ([^;]+);`, 'm'))?.[1];
    const defaultOf = (prop: string) => js.match(new RegExp(`this\\.${prop} = '?([^';]*)'?;`))?.[1];
    const valuesOf = (type = '') => [...(type.includes("'") ? type : (source.match(new RegExp(`type ${type} =([^;]+);`))?.[1] ?? '')).matchAll(/'([^']+)'/g)].map(m => m[1]).sort();
    for (const control of spec.groups.flatMap(g => g.controls)) {
      if (control.kind === 'icon') assert.match(source, new RegExp(`@slot ${control.slot} `), `${name} has no slot ${control.slot}`);
      if (!('prop' in control) || control.prop === LABEL) continue;
      assert.ok(typeOf(control.prop), `${name} has no property ${control.prop}`);
      if (control.kind === 'switch') assert.equal(typeOf(control.prop), 'boolean', control.prop);
      else assert.equal(control.default, defaultOf(control.prop), `${name} ${control.prop} default`);
      if (control.kind === 'select' || control.kind === 'choice') assert.deepEqual(control.options.map(o => o.value).sort(), valuesOf(typeOf(control.prop)), `${name} ${control.prop} values`);
    }
    const page = await readFile(path.join(root, `content/docs/components/${name}/code.mdx`), 'utf8');
    const documented = page.match(/label="Properties"[\s\S]*?\/>/)?.[0] ?? '';
    const declared = [...new Set([...source.matchAll(/^    (\w+)\??: [^{\n]+;$/gm)].map(m => m[1]))].sort();
    assert.deepEqual([...documented.matchAll(/name: '(\w+)'/g)].map(m => m[1]).sort(), declared, `${name} documented properties`);
  }
});

test('the docs home counts match the installed packages', async () => {
  // The page counts component pages; every installed component must have one, and no page may describe a missing one.
  const names = async (dir: string) => (await readdir(path.join(root, dir), { withFileTypes: true })).filter(e => e.isDirectory() || e.name.endsWith('.mdx')).map(e => e.name.replace('.mdx', '')).filter(n => !['index', 'shared'].includes(n)).sort();
  assert.deepEqual(await names('content/docs/components'), await names('node_modules/@iroshandezilva/spartan-components/dist/components'));
  const home = await readFile(path.join(root, 'content/docs/index.mdx'), 'utf8');
  for (const fact of ['components', 'version']) assert.ok(home.includes(`<Fact of="${fact}" />`), fact);
});
