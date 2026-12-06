// Starts the preview by serving the prebuilt app from client/dist.
// Zero dependencies needed at startup — the built output is self-contained,
// so wiped node_modules can never break or slow the preview.
// Rebuild only happens when dist is missing (rare, ~10s with cached deps).
const { existsSync, statSync } = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const clientDir = path.join(root, 'client');
const distIndex = path.join(clientDir, 'dist', 'index.html');
const viteBin = path.join(clientDir, 'node_modules', '.bin', 'vite');
const cacheArchive = path.join(root, '.cache', 'client-node-modules.tar.gz');

if (!existsSync(distIndex)) {
  console.log('No built app found — building once...');
  if (!existsSync(viteBin) && existsSync(cacheArchive) && statSync(cacheArchive).size > 1024) {
    spawnSync('tar', ['-xzf', cacheArchive, '-C', clientDir], { stdio: 'inherit' });
  }
  const build = spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });
  if (build.status !== 0) {
    console.error('Build failed');
    process.exit(build.status ?? 1);
  }
}

const server = spawnSync('node', [path.join(__dirname, 'serve-dist.js')], {
  stdio: 'inherit',
});
process.exit(server.status ?? 1);
