const { spawn } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '../..');

console.log('Starting CampusConnect AI (Backend + Frontend)...');

const server = spawn(process.execPath, ['server/index.js'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env, PORT: process.env.PORT || '5000' }
});

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const client = spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true
});

function cleanup() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
