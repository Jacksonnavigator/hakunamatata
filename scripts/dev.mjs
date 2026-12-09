// Runs the server and client dev processes side by side (no extra dependency).
import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
// Extra options go to the client (Vite), e.g. `npm run dev -- --port 5174` or `-- --host`.
const clientArgs = process.argv.slice(2);
const procs = ['server', 'client'].map((ws) => {
  const args = ['run', 'dev', '-w', ws, ...(ws === 'client' && clientArgs.length ? ['--', ...clientArgs] : [])];
  const child = spawn(npm, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    // Show the same clean public copy as the share preview; explicitly set the variable to
    // true when working on content that still needs editorial review.
    env: { ...process.env, SHOW_DRAFT_LABELS: process.env.SHOW_DRAFT_LABELS ?? 'false' },
  });
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[dev] ${ws} exited with code ${code}`);
      shutdown(code);
    }
  });
  return child;
});

function shutdown(code = 0) {
  for (const p of procs) if (!p.killed) p.kill();
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
