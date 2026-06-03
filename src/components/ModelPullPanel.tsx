import { useState, useRef, useEffect } from 'react'
import { pullModel } from '../lib/hermesClient'
import type { PullProgress } from '../lib/hermesClient'

const PRESETS = [
  { name: 'qwen2.5-coder:7b', hint: '~4.7 GB · コード特化' },
  { name: 'gemma3:4b',        hint: '~3.3 GB · 汎用' },
  { name: 'qwen3.5:9b',       hint: '~6.2 GB · 汎用・高性能' },
  { name: 'moondream',        hint: '~1.7 GB · ビジョン' },
]

interface Props {
  installedModels: string[]
  onDone: (modelName: string) => void
  onClose: () => void
}

export default function ModelPullPanel({ installedModels, onDone, onClose }: Props) {
  const [input, setInput]     = useState('')
  const [pulling, setPulling] = useState(false)
  const [progress, setProgress] = useState<PullProgress | null>(null)
  const [error, setError]     = useState<string | null>(null)
  const abortRef  = useRef<AbortController | null>(null)
  const inputRef  = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => () => { abortRef.current?.abort() }, [])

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
      onDone(trimmed)
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      setError((err as Error).message)
      setPulling(false)
    }
  }

  const statusLabel = progress
    ? (progress.done ? '完了' : progress.status)
    : null

  const progressPct = progress?.percent ?? null

  return (
    <div className="model-pull-panel">
      <div className="mpp-header">
        <span className="mpp-title">モデルを追加</span>
        <button className="mpp-close" onClick={onClose} title="閉じる">
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
      </div>

      <div className="mpp-presets">
        {PRESETS.map(p => {
          const installed = installedModels.includes(p.name)
          return (
            <button
              key={p.name}
              className={`mpp-preset${installed ? ' mpp-preset--installed' : ''}`}
              onClick={() => startPull(p.name)}
              disabled={pulling || installed}
              title={installed ? 'インストール済み' : `${p.name} をダウンロード`}
            >
              <span className="mpp-preset-name">{p.name}</span>
              <span className="mpp-preset-hint">{installed ? '✓ 済' : p.hint}</span>
            </button>
          )
        })}
      </div>

      <div className="mpp-divider" />

      <div className="mpp-input-row">
        <input
          ref={inputRef}
          className="mpp-input"
          type="text"
          placeholder="モデル名 (例: llama3.2:3b)"
          value={input}
          onChange={e => { setInput(e.target.value); setError(null) }}
          onKeyDown={e => e.key === 'Enter' && startPull(input)}
          disabled={pulling}
        />
        <button
          className={`mpp-pull-btn${pulling ? ' mpp-pull-btn--busy' : ''}`}
          onClick={() => startPull(input)}
          disabled={pulling || !input.trim()}
        >
          {pulling ? '取得中' : '取得'}
        </button>
      </div>

      {(pulling || progress) && (
        <div className="mpp-progress-wrap">
          <div className="mpp-progress-bar">
            <div
              className={`mpp-progress-fill${progressPct === null ? ' mpp-progress-fill--indeterminate' : ''}`}
              style={progressPct !== null ? { width: `${progressPct}%` } : undefined}
            />
          </div>
          <span className="mpp-progress-label">
            {progressPct !== null ? `${progressPct}%  ` : ''}
            {statusLabel ?? '接続中...'}
          </span>
        </div>
      )}

      {error && (
        <div className="mpp-error">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="8" cy="8" r="7" />
            <path d="M8 5v3.5M8 11v.5" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
