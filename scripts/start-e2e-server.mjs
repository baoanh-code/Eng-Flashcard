import process from 'node:process'
import { createServer } from 'vite'

const server = await createServer({
  server: { host: '127.0.0.1', port: 4173 },
})

await server.listen()

let closing = false
async function close() {
  if (closing) return
  closing = true
  await server.close()
  process.exit(0)
}

process.on('SIGINT', close)
process.on('SIGTERM', close)
