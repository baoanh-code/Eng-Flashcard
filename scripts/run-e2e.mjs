import { spawn } from 'node:child_process'
import process from 'node:process'

const server = spawn(process.execPath, ['scripts/start-e2e-server.mjs'], {
  cwd: process.cwd(),
  stdio: 'inherit',
})

async function waitForServer() {
  const deadline = Date.now() + 20_000
  while (Date.now() < deadline) {
    try {
      const response = await fetch('http://127.0.0.1:4173')
      if (response.ok) return
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error('Timed out waiting for the E2E server.')
}

function stopServer() {
  if (server.exitCode !== null) return
  server.kill('SIGTERM')
  server.unref()
}

try {
  await waitForServer()
  const runner = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)], {
    cwd: process.cwd(),
    env: { ...process.env, PLAYWRIGHT_EXTERNAL_SERVER: '1' },
    stdio: 'inherit',
  })
  const exitCode = await new Promise((resolve) => runner.once('exit', (code) => resolve(code ?? 1)))
  process.exitCode = exitCode
} finally {
  stopServer()
}
