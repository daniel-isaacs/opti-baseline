/**
 * Runs the unit tests under lib/<folder>/__tests__ without adding a dependency.
 *
 *   npm run test:trips         lib/trips   (trip planner)
 *   npm run test:rider         lib/rider   (mock rider sign-in, ODP calls, demo data)
 *   node scripts/trips/test.mjs            both
 *
 * Node's own TypeScript support is not available in every build (some report ERR_NO_TYPESCRIPT), so this
 * transpiles the folders with the `typescript` package that is already a devDependency into a temp folder, then runs
 * `node --test` there. It transpiles only (no type check): run `npx tsc --noEmit` for that.
 * MTR_ROOT (the project root) is passed to the tests so they can read files such as docs/odp/*.csv.
 */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const folders = process.argv.slice(2).length ? process.argv.slice(2) : ['trips', 'rider'];
const out = mkdtempSync(join(tmpdir(), 'mtr-tests-'));
// Not reachable from any test: data.ts only wraps the JSON import for the app bundle, session.ts is a React hook.
const SKIP = new Set(['data.ts', 'session.ts', 'stations.ts']);

const tests = [];
for (const folder of folders) {
  const SRC = join(ROOT, 'lib', folder);
  if (!existsSync(SRC)) {
    console.error(`lib/${folder} does not exist`);
    process.exit(2);
  }
  const sources = [];
  (function walk(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.ts') && !SKIP.has(e.name)) sources.push(p);
    }
  })(SRC);

  for (const file of sources) {
    const js = ts
      .transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }, fileName: file })
      .outputText.replace(/(from\s+['"]\.{1,2}\/[^'"]+)\.ts(['"])/g, '$1.js$2');
    const dest = join(out, 'lib', folder, relative(SRC, file)).replace(/\.ts$/, '.js');
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, js);
    if (dest.endsWith('.test.js')) tests.push(dest);
  }
  const feed = join(SRC, 'gtfs.generated.json');
  if (existsSync(feed)) copyFileSync(feed, join(out, 'lib', folder, 'gtfs.generated.json'));
}
writeFileSync(join(out, 'package.json'), '{"type":"module"}\n');

const run = spawnSync(process.execPath, ['--test', ...tests], { stdio: 'inherit', cwd: out, env: { ...process.env, MTR_ROOT: ROOT } });
rmSync(out, { recursive: true, force: true });
process.exit(run.status ?? 1);
