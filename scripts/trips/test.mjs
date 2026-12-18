/**
 * Runs the trip planner unit tests (lib/trips/__tests__) without adding a dependency.
 *
 *   npm run test:trips        (or: node scripts/trips/test.mjs)
 *
 * Node's own TypeScript support is not available in every build (some report ERR_NO_TYPESCRIPT), so this
 * transpiles lib/trips with the `typescript` package that is already a devDependency into a temp folder, then runs
 * `node --test` there. It transpiles only (no type check): run `npx tsc --noEmit` for that.
 */
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'lib', 'trips');
const out = mkdtempSync(join(tmpdir(), 'mtr-trips-'));

const sources = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    // data.ts only wraps the JSON import for the app bundle; the tests load the JSON themselves.
    else if (e.name.endsWith('.ts') && e.name !== 'data.ts') sources.push(p);
  }
})(SRC);

const tests = [];
for (const file of sources) {
  const js = ts
    .transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }, fileName: file })
    .outputText.replace(/(from\s+['"]\.{1,2}\/[^'"]+)\.ts(['"])/g, '$1.js$2');
  const dest = join(out, 'lib', 'trips', relative(SRC, file)).replace(/\.ts$/, '.js');
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, js);
  if (dest.endsWith('.test.js')) tests.push(dest);
}
copyFileSync(join(SRC, 'gtfs.generated.json'), join(out, 'lib', 'trips', 'gtfs.generated.json'));
writeFileSync(join(out, 'package.json'), '{"type":"module"}\n');

const run = spawnSync(process.execPath, ['--test', ...tests], { stdio: 'inherit', cwd: out });
rmSync(out, { recursive: true, force: true });
process.exit(run.status ?? 1);
