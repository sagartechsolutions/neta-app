// Checks the types of scripts/finder-cases.ts, bundles it to a private temporary file and runs it
// (safe when several people run it at once). Extra arguments are passed on: --forms, -v.
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const tsc = spawnSync(join('node_modules', '.bin', 'tsc'), [
  '--ignoreConfig', '--noEmit', '--target', 'es2023', '--lib', 'ES2023,DOM', '--module', 'esnext', '--moduleResolution', 'bundler', '--types', 'node',
  '--skipLibCheck', '--strict', '--verbatimModuleSyntax', '--moduleDetection', 'force', '--noUnusedLocals', '--noUnusedParameters',
  'scripts/finder-cases.ts',
], { stdio: 'inherit', shell: process.platform === 'win32' });
if (tsc.status !== 0) process.exit(tsc.status ?? 1);

const dir = mkdtempSync(join(tmpdir(), 'neta-finder-'));
const out = join(dir, 'cases.mjs');
await build({ entryPoints: ['scripts/finder-cases.ts'], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'warning' });
const r = spawnSync(process.execPath, [out, ...process.argv.slice(2)], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
process.exit(r.status ?? 1);
