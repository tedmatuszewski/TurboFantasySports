// Starts the preview: runs the client dev server (`npm run serve`).
// Reliability: this environment wipes client/node_modules between sessions,
// which makes `vite` vanish and the preview hang/white-screen. If the dev
// server binary is missing, restore it from the in-project cache (~3s)
// before starting; fall back to npm install if the cache is gone.
const { existsSync, statSync } = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const clientDir = path.join(__dirname, '..', 'client');
const viteBin = path.join(clientDir, 'node_modules', '.bin', 'vite');
const cacheArchive = path.join(__dirname, '..', '.cache', 'client-node-modules.tar.gz');

if (!existsSync(viteBin)) {
  if (existsSync(cacheArchive) && statSync(cacheArchive).size > 1024) {
    console.log('client dependencies missing — restoring from cache...');
    const restore = spawnSync('tar', ['-xzf', cacheArchive, '-C', clientDir], { stdio: 'inherit' });
    if (restore.status !== 0) console.error('cache restore failed, falling back to install');
  }
  if (!existsSync(viteBin)) {
    console.log('installing client dependencies...');
    const install = spawnSync('npm', ['install'], { cwd: clientDir, stdio: 'inherit' });
    if (install.status !== 0) {
      console.error('dependency install failed');
      process.exit(install.status ?? 1);
    }
  }
}

// Dev server on port 3000 (pinned in client/vite.config.js).
const serve = spawnSync('npm', ['--prefix', clientDir, 'run', 'serve'], { stdio: 'inherit' });
process.exit(serve.status ?? 1);
