import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'

function workspaceApiPlugin(): Plugin {
  return {
    name: 'workspace-api',
    configureServer(server) {
      const dataFile = path.join(server.config.root, 'data', 'workspace.json')

      function ensureDir() {
        const dir = path.dirname(dataFile)
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      }

      function readBody(req: IncomingMessage): Promise<string> {
        return new Promise((resolve, reject) => {
          let body = ''
          req.on('data', chunk => { body += chunk.toString() })
          req.on('end', () => resolve(body))
          req.on('error', reject)
        })
      }

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        if (req.url !== '/api/workspace') { next(); return }

        res.setHeader('Content-Type', 'application/json')
        ensureDir()

        if (req.method === 'GET') {
          if (fs.existsSync(dataFile)) {
            res.end(fs.readFileSync(dataFile, 'utf-8'))
          } else {
            res.end(JSON.stringify({ version: 1, entries: [] }))
          }
          return
        }

        if (req.method === 'POST') {
          try {
            const body = await readBody(req)
            JSON.parse(body) // validate
            fs.writeFileSync(dataFile, body, 'utf-8')
            res.end(JSON.stringify({ ok: true }))
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'invalid json' }))
          }
          return
        }

        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), workspaceApiPlugin()],
  base: './',
  server: {
    proxy: {
      '/ollama': {
        target: 'http://localhost:11434',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/ollama/, ''),
      },
    },
  },
})
