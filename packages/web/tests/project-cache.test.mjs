import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as esbuild from 'esbuild';
import path from 'node:path';
import Module from 'node:module';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

test('each catalog load bypasses the Next fetch cache and reads the current order', async () => {
  const result = await esbuild.build({
    entryPoints: [path.join(dirname, '../src/lib/strapi.ts')], bundle: true,
    platform: 'node', format: 'cjs', write: false,
    tsconfig: path.join(dirname, '../tsconfig.json'),
    plugins: [{ name: 'server-only-test', setup(build) {
      build.onResolve({ filter: /^server-only$/ }, () => ({ path: 'server-only', namespace: 'empty' }));
      build.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: '' }));
    }}],
  });
  const mod = new Module(path.join(dirname, 'project-cache-bundle.cjs'));
  mod.filename = path.join(dirname, 'project-cache-bundle.cjs');
  mod.paths = Module._nodeModulePaths(dirname);
  mod._compile(result.outputFiles[0].text, mod.filename);
  const calls = [];
  const originalFetch = global.fetch;
  global.fetch = async (_url, options) => {
    calls.push(options);
    return new Response(JSON.stringify({ data: { projects: [{ slug: calls.length === 1 ? 'first' : 'second' }] } }), { headers: { 'content-type': 'application/json' } });
  };
  try {
    assert.equal((await mod.exports.getAllProjects({ fresh: true }))[0].slug, 'first');
    assert.equal((await mod.exports.getAllProjects({ fresh: true }))[0].slug, 'second');
    assert.equal(calls.length, 2);
    for (const options of calls) assert.equal(options.cache, 'no-store');
    await mod.exports.getAllProjects();
    assert.equal(calls[2].next?.revalidate, 3600);
  } finally { global.fetch = originalFetch; }
});
