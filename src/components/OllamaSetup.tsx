import { useState } from 'react'
import { checkOllamaAlive } from '../lib/hermesClient'

function openExternal(url: string) {
  if (window.electronAPI?.openExternal) {
    window.electronAPI.openExternal(url)
  } else {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

interface Props {
  recheck: () => Promise<void>
}

export default function OllamaSetup({ recheck }: Props) {
  const [checking, setChecking] = useState(false)
  const [failed, setFailed]     = useState(false)

  async function handleCheck() {
    setChecking(true)
    setFailed(false)
    const alive = await checkOllamaAlive()
    if (!alive) {
      setChecking(false)
      setFailed(true)
      return
    }
    await recheck()
    setChecking(false)
  }

  return (
    <div className="setup-screen">
      <div className="setup-card">

        <div className="setup-logo">
          <div className="setup-logo-mark">
            <svg viewBox="0 0 12 12"><polygon points="6,1 11,9 1,9" /></svg>
          </div>
          <span className="setup-logo-text">Mission Control</span>
        </div>

        <div className="setup-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" strokeLinecap="round" />
          </svg>
        </div>

        <div>
          <div className="setup-title">Ollama is not running</div>
          <div className="setup-sub">オラマが起動していません</div>
        </div>

        <div className="setup-desc">
          Mission Control requires <strong>Ollama</strong> — a local AI engine
          that runs models privately on your computer. No data is sent to the cloud.
          <br />
          <span className="setup-desc-ja">
            このアプリにはローカルAIエンジン「Ollama」が必要です。
          </span>
        </div>

        <button
          className="setup-btn-primary"
          onClick={() => openExternal('https://ollama.com/download')}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M8 2v9M4 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 14h12" strokeLinecap="round" />
          </svg>
          Download Ollama — ollama.com/download
        </button>

        <div className="setup-steps-box">
          <div className="setup-step">
            <span className="setup-step-num">1</span>
            <span>
              Download and install Ollama from the link above
              <span className="setup-step-ja">上のボタンからダウンロード・インストール</span>
            </span>
          </div>
          <div className="setup-step">
            <span className="setup-step-num">2</span>
            <span>
              Ollama starts automatically after installation
              <span className="setup-step-ja">インストール後に自動で起動します</span>
            </span>
          </div>
          <div className="setup-step">
            <span className="setup-step-num">3</span>
            <span>Click "Check Connection" below</span>
          </div>
        </div>

        <div className="setup-actions">
          <button
            className="setup-btn-secondary"
            onClick={handleCheck}
            disabled={checking}
          >
            {checking ? (
              <>
                <span className="setup-spinner" />
                Checking...
              </>
            ) : (
              <>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M14 8A6 6 0 1 1 8 2" strokeLinecap="round" />
                  <path d="M14 2v4h-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Check Connection · 接続を確認
              </>
            )}
          </button>

          {failed && (
            <div className="setup-error">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="8" cy="8" r="7" />
                <path d="M8 5v3.5M8 11v.5" strokeLinecap="round" />
              </svg>
              Could not connect to Ollama on localhost:11434.
              Make sure Ollama is running and try again.
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
