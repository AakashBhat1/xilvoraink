import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(scriptDir, '..');
const distDir = path.join(serverDir, 'dist');
const migrationsSrcDir = path.join(serverDir, 'migrations');
const migrationsDistDir = path.join(distDir, 'migrations');

rmSync(distDir, { recursive: true, force: true });
mkdirSync(migrationsDistDir, { recursive: true });

await build({
  absWorkingDir: serverDir,
  entryPoints: {
    index: 'src/index.ts',
    migrate: 'src/cli/migrate.ts',
    seed: 'src/cli/seed.ts',
    staff: 'src/cli/staff.ts',
    mail: 'src/cli/mail.ts',
  },
  outdir: distDir,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  sourcemap: true,
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
});

if (existsSync(migrationsSrcDir)) {
  const sqlFiles = readdirSync(migrationsSrcDir)
    .filter((name) => name.endsWith('.sql'))
    .sort();

  for (const fileName of sqlFiles) {
    cpSync(
      path.join(migrationsSrcDir, fileName),
      path.join(migrationsDistDir, fileName),
    );
  }
}
