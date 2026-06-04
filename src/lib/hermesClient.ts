// ---------------------------------------------------------------------------
// Backend-agnostic interface
// Swap out OllamaClient for a real Hermes endpoint without touching UI code.
// ---------------------------------------------------------------------------

export interface HermesMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
  images?: string[]  // raw base64 (no data-URL prefix) for multimodal models
}

export interface StreamOptions {
  model?: string
  onToken: (token: string) => void
  signal?: AbortSignal
}

export interface HermesClientInterface {
  stream(messages: HermesMessage[], opts: StreamOptions): Promise<void>
}

export interface OllamaModel {
  name: string
  size: number
}

// ---------------------------------------------------------------------------
// Configuration — driven by .env (VITE_ prefix exposes to browser bundle)
// ---------------------------------------------------------------------------

const BASE  = (import.meta.env.VITE_OLLAMA_BASE  as string | undefined) ?? 'http://localhost:11434'
const MODEL = (import.meta.env.VITE_OLLAMA_MODEL as string | undefined) ?? 'gemma3:4b'

// ---------------------------------------------------------------------------
// Connectivity check — returns true if Ollama responds on its API port
// ---------------------------------------------------------------------------

export async function checkOllamaAlive(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/api/version`, {
      signal: AbortSignal.timeout(4000),
    })
    return res.ok
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Fetch installed models from Ollama — silent fallback on error
// ---------------------------------------------------------------------------

export interface PullProgress {
  status: string
  percent: number | null
  done: boolean
}

export async function pullModel(
  name: string,
  onProgress: (p: PullProgress) => void,
  signal?: AbortSignal,
): Promise<void> {
  let res: Response
  try {
    res = await fetch(`${BASE}/api/pull`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, stream: true }),
      signal,
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new OllamaConnectionError()
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new OllamaResponseError(res.status, body, name)
  }

  if (!res.body) throw new Error('Empty response body from Ollama.')

  const reader  = res.body.getReader()
  const decoder = new TextDecoder()
  let   buffer  = ''

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue
        let data: Record<string, unknown>
        try { data = JSON.parse(trimmed) } catch { continue }

        const status    = typeof data.status    === 'string' ? data.status : ''
        const completed = typeof data.completed === 'number' ? data.completed : null
        const total     = typeof data.total     === 'number' ? data.total     : null
        const percent   = completed !== null && total !== null && total > 0
          ? Math.min(100, Math.round((completed / total) * 100))
          : null
        const isDone = status === 'success'

        onProgress({ status, percent, done: isDone })
        if (isDone) return
      }
    }
  } finally {
    reader.releaseLock()
  }
}

export async function checkVision(name: string): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/api/show`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    if (!res.ok) return false
    const data = await res.json() as { capabilities?: string[] }
    return (data.capabilities ?? []).includes('vision')
  } catch {
    return false
  }
}

export async function fetchModels(): Promise<OllamaModel[]> {
  try {
    const res = await fetch(`${BASE}/api/tags`)
    if (!res.ok) return []
    const data = await res.json() as { models?: { name: string; size: number }[] }
    return (data.models ?? []).map(m => ({ name: m.name, size: m.size }))
  } catch {
    return []
  }
}

// ---------------------------------------------------------------------------
// Ollama implementation
// ---------------------------------------------------------------------------

class OllamaClient implements HermesClientInterface {
  async stream(messages: HermesMessage[], opts: StreamOptions): Promise<void> {
    const { model, onToken, signal } = opts
    const resolvedModel = model ?? MODEL
    let res: Response
    try {
      res = await fetch(`${BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: resolvedModel, messages, stream: true }),
        signal,
      })
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err
      throw new OllamaConnectionError()
    }

    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new OllamaResponseError(res.status, body, resolvedModel)
    }

    if (!res.body) throw new Error('Empty response body from Ollama.')

    const reader  = res.body.getReader()
    const decoder = new TextDecoder()
    let   buffer  = ''

    try {
      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed) continue
          let data: Record<string, unknown>
          try { data = JSON.parse(trimmed) } catch { continue }
          const token = (data.message as { content?: string } | undefined)?.content
          if (token) onToken(token)
          if (data.done === true) return
        }
      }
    } finally {
      reader.releaseLock()
    }
  }
}

// ---------------------------------------------------------------------------
// Error types — let callers present context-specific messages
// ---------------------------------------------------------------------------

export class OllamaConnectionError extends Error {
  constructor() {
    super('Could not connect to Ollama. Make sure it is running on localhost:11434.')
    this.name = 'OllamaConnectionError'
  }
}

export class OllamaResponseError extends Error {
  status: number
  constructor(status: number, body: string, model = MODEL) {
    let detail: string
    if (status === 502 || status === 503 || status === 504) {
      detail = 'Could not reach Ollama (HTTP ' + status + '). Make sure Ollama is running on localhost:11434.'
    } else if (status === 404) {
      detail = `Model "${model}" not found. Run: ollama pull ${model}`
    } else {
      detail = `Ollama returned HTTP ${status}${body ? ': ' + body.slice(0, 120) : ''}`
    }
    super(detail)
    this.status = status
    this.name = 'OllamaResponseError'
  }
}

// ---------------------------------------------------------------------------
// Singleton — import this in components
// ---------------------------------------------------------------------------

export const hermesClient: HermesClientInterface = new OllamaClient()
