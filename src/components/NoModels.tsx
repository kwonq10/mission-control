import { useState, useRef } from 'react'
import { pullModel } from '../lib/hermesClient'
import type { PullProgress } from '../lib/hermesClient'

const PRESETS = [
  { name: 'gemma3:4b',        hint: '~3.3 GB · General / 汎用' },
  { name: 'qwen2.5-coder:7b', hint: '~4.7 GB · Code / コード' },
  { name: 'moondream',        hint: '~1.7 GB · Vision / 画像認識' },
]

interface Props {
  onModelAdded: () => void
}

export default function NoModels({ onModelAdded }: Props) {
  const [input, setInput]       = useState('')
  const [pulling, setPulling]   = useState(false)
  const [progress, setProgress] = useState<PullProgress | null>(null)
  const [error, setError]       = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  async function startPull(name: string) {
    const trimmed = name.trim()
    if (!trimmed || pulling) return
    setInput(trimmed)
    setPulling(true)
    setProgress(null)
    setError(null)
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    try {
      await pullModel(trimmed, p => setProgress(p), ctrl.signal)
      onModelAdded()
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      setError((err as Error).message)
      setPulling(false)
    }
  }

  const pct = progress?.percent ?? null

  return (
    <div className="setup-screen">
      <div className="setup-card">

        <div className="setup-logo">
          <div className="setup-logo-mark">
            <svg viewBox="0 0 12 12"><polygon points="6,1 11,9 1,9" /></svg>
          </div>
          <span className="setup-logo-text">Mission Control</span>
        </div>

        <div className="setup-icon setup-icon--ok">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div>
          <div className="setup-title">Ollama is connected</div>
          <div className="setup-sub">次にAIモデルをインストールしてください</div>
        </div>

        <div className="setup-desc">
          No AI models are installed yet. Select a model below to download it and get started.
          <br />
          <span className="setup-desc-ja">
            モデルをクリックしてダウンロードを開始してください。
          </span>
        </div>

        <div className="nm-presets">
          {PRESETS.map(p => (
            <button
              key={p.name}
              className="nm-preset-btn"
              onClick={() => startPull(p.name)}
              disabled={pulling}
            >
              <span className="nm-preset-name">{p.name}</span>
              <span className="nm-preset-hint">{p.hint}</span>
            </button>
          ))}
        </div>

        <div className="nm-input-row">
          <input
            className="nm-input"
            type="text"
            placeholder="Custom model (e.g. llama3.2:3b)"
            value={input}
            onChange={e => { setInput(e.target.value); setError(null) }}
            onKeyDown={e => e.key === 'Enter' && startPull(input)}
            disabled={pulling}
          />
          <button
            className={`nm-pull-btn${pulling ? ' nm-pull-btn--busy' : ''}`}
            onClick={() => startPull(input)}
            disabled={pulling || !input.trim()}
          >
            {pulling ? 'Downloading…' : 'Add'}
          </button>
        </div>

        {(pulling || progress) && (
          <div className="nm-progress-wrap">
            <div className="nm-progress-bar">
              <div
                className={`nm-progress-fill${pct === null ? ' nm-progress-fill--indeterminate' : ''}`}
                style={pct !== null ? { width: `${pct}%` } : undefined}
              />
            </div>
            <span className="nm-progress-label">
              {pct !== null ? `${pct}%  ` : ''}
              {progress?.status ?? 'Connecting to Ollama…'}
            </span>
          </div>
        )}

        {error && (
          <div className="setup-error">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="8" cy="8" r="7" />
              <path d="M8 5v3.5M8 11v.5" strokeLinecap="round" />
            </svg>
            {error}
          </div>
        )}

      </div>
    </div>
  )
}
