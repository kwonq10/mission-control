const { spawn } = require('child_process')
const net = require('node:net')
const path = require('node:path')

const root = path.resolve(__dirname, '..')

function waitForPort(port, retries = 60, interval = 500) {
  return new Promise((resolve, reject) => {
    let attempts = 0
    const check = () => {
      const sock = net.createConnection({ port, host: 'localhost' })
      sock.once('connect', () => { sock.destroy(); resolve() })
      sock.once('error', () => {
        sock.destroy()
        if (++attempts >= retries) reject(new Error(`localhost:${port} not ready after ${retries} attempts`))
        else setTimeout(check, interval)
      })
    }
    check()
  })
}

const vite = spawn('npm', ['run', 'dev'], { stdio: 'inherit', shell: true, cwd: root })

vite.on('error', err => { console.error('Vite failed to start:', err); process.exit(1) })

waitForPort(5173)
  .then(() => {
    const electron = spawn('npx', ['electron', '.'], { stdio: 'inherit', shell: true, cwd: root })
    electron.on('close', () => { vite.kill(); process.exit(0) })
  })
  .catch(err => { console.error(err.message); vite.kill(); process.exit(1) })

process.on('SIGINT', () => { vite.kill(); process.exit(0) })
