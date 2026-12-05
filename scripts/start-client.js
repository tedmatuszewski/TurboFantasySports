// Ensures client dependencies are installed before launching the dev server.
// node_modules is wiped between sessions, so npm run dev fails with
// "vite: command not found" unless this check runs first.
const { existsSync } = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const clientDir = path.join(__dirname, '..', 'client');
const viteBin = path.join(clientDir, 'node_modules', '.bin', 'vite');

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

const result = spawnSync('npx', ['vite'], {
  cwd: clientDir,
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
