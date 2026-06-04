/**
 * Pre-populate the electron-builder winCodeSign cache on Windows,
 * excluding the darwin/ directory which contains macOS symlinks that
 * 7zip cannot extract without the "Create symbolic link" privilege.
 *
 * Run automatically via the predist npm script before electron-builder.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { createWriteStream } from 'node:fs'
import { get } from 'node:https'
import path from 'node:path'
import os from 'node:os'

if (process.platform !== 'win32') process.exit(0)

const VERSION    = 'winCodeSign-2.6.0'
const CACHE_DIR  = path.join(os.homedir(), 'AppData', 'Local', 'electron-builder', 'Cache', 'winCodeSign', VERSION)
const TOOL_MARKER = path.join(CACHE_DIR, 'windows-10', 'ia32', 'signtool.exe')
const ARCHIVE_URL = `https://github.com/electron-userland/electron-builder-binaries/releases/download/${VERSION}/${VERSION}.7z`
const TMP_ARCHIVE = path.join(os.tmpdir(), `${VERSION}.7z`)
const Z7A = path.join(import.meta.dirname, '..', 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe')

if (existsSync(TOOL_MARKER)) {
  console.log('[prepare-wincache] winCodeSign cache is ready.')
  process.exit(0)
}

console.log('[prepare-wincache] Preparing winCodeSign cache (first run only)...')

if (existsSync(CACHE_DIR)) rmSync(CACHE_DIR, { recursive: true, force: true })
mkdirSync(CACHE_DIR, { recursive: true })

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = createWriteStream(dest)
    const request = (u) => get(u, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        request(res.headers.location)
        return
      }
      res.pipe(file)
      file.on('finish', () => file.close(resolve))
    }).on('error', reject)
    request(url)
  })
}

await download(ARCHIVE_URL, TMP_ARCHIVE)
console.log('[prepare-wincache] Downloaded. Extracting...')

execFileSync(Z7A, ['x', TMP_ARCHIVE, `-o${CACHE_DIR}`, '-xr!darwin', '-y', '-bd'], { stdio: 'inherit' })
console.log('[prepare-wincache] Done.')
