// Ensures client dependencies are available before launching the dev server.
// node_modules is wiped between sessions; installing from scratch takes ~55s,
// which exceeds the preview's startup window. Restoring a tarball cached in
// the project takes ~10s instead.
const { existsSync, statSync } = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const clientDir = path.join(__dirname, '..', 'client');
const viteBin = path.join(clientDir, 'node_modules', '.bin', 'vite');
const cacheArchive = path.join(__dirname, '..', '.cache', 'client-node-modules.tar.gz');

if (!existsSync(viteBin)) {
  if (existsSync(cacheArchive) && statSync(cacheArchive).size > 1024) {
    console.log('Restoring client dependencies from cache...');
    const restore = spawnSync('tar', ['-xzf', cacheArchive, '-C', clientDir], {
      stdio: 'inherit',
    });
    if (restore.status === 0 && existsSync(viteBin)) {
      console.log('Client dependencies restored.');
    } else {
      console.error('Cache restore failed, falling back to npm install...');
    }
  }
  if (!existsSync(viteBin)) {
    console.log('Installing client dependencies...');
    const result = spawnSync('npm', ['install', '--no-audit', '--no-fund'], {
      cwd: clientDir,
      stdio: 'inherit',
    });
    if (result.status !== 0) {
      console.error('Client dependency install failed');
      process.exit(result.status ?? 1);
    }
  }
}

const result = spawnSync('npx', ['vite'], {
  cwd: clientDir,
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
