import { useState } from 'react'
import type { JSX } from 'react'
import './App.css'
import AgentGrid from './components/AgentGrid'
import ChatView from './components/ChatView'
import Workspace from './components/Workspace'
import OllamaSetup from './components/OllamaSetup'
import NoModels from './components/NoModels'
import { useOllamaStatus } from './hooks/useOllamaStatus'
import type { AgentStatus } from './types/agent'

type ViewId = 'agents' | 'chat' | 'workspace'
type FilterStatus = AgentStatus | 'all'

const VIEWS: { id: ViewId; label: string; icon: JSX.Element }[] = [
  {
    id: 'agents',
    label: 'Agent Grid',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 'chat',
    label: 'Chat',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: 'workspace',
    label: 'Workspace',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 7h18M3 12h18M3 17h12" />
      </svg>
    ),
  },
]

const VIEW_TITLES: Record<ViewId, string> = {
  agents:    'Agent Grid',
  chat:      'Chat',
  workspace: 'Workspace',
}

export default function App() {
  const { status, recheck } = useOllamaStatus()
  const [activeView, setActiveView]       = useState<ViewId>('agents')
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)
  const [agentFilter, setAgentFilter]     = useState<FilterStatus>('all')

  // --- full-screen states (replace entire layout) ---

  if (status === 'checking') {
    return (
      <div className="setup-screen">
        <div className="setup-checking">
          <span className="setup-spinner" />
          Connecting to Ollama…
        </div>
      </div>
    )
  }

  if (status === 'disconnected') {
    return <OllamaSetup recheck={recheck} />
  }

  // --- normal layout (ready | no-models) ---

  function handleAgentSelect(id: string | null) {
    setSelectedAgentId(id)
    if (id !== null) setActiveView('chat')
  }

  function renderMain() {
    if (status === 'no-models') {
      return <NoModels onModelAdded={recheck} />
    }
    switch (activeView) {
      case 'agents':
        return (
          <AgentGrid
            selectedId={selectedAgentId}
            onSelect={handleAgentSelect}
            filter={agentFilter}
            onFilterChange={setAgentFilter}
          />
        )
      case 'chat':
        return (
          <ChatView
            selectedAgentId={selectedAgentId}
            onNavigateToAgents={() => setActiveView('agents')}
          />
        )
      case 'workspace':
        return <Workspace />
    }
  }

  return (
    <div className="layout">
      <nav className="nav">
        <div className="nav-logo">
          <div className="nav-logo-mark">
            <svg viewBox="0 0 12 12">
              <polygon points="6,1 11,9 1,9" />
            </svg>
          </div>
          <span className="nav-logo-text">Mission Control</span>
        </div>

        <div className="nav-section">
          <div className="nav-label">Views</div>
          {VIEWS.map(v => (
            <button
              key={v.id}
              className={`nav-item${activeView === v.id ? ' active' : ''}`}
              onClick={() => setActiveView(v.id)}
              disabled={status === 'no-models'}
            >
              {v.icon}
              {v.label}
              {v.id === 'chat' && selectedAgentId && (
                <span className="nav-item-dot" />
              )}
            </button>
          ))}
        </div>

        <div className="nav-footer">
          <div className="nav-status">
            <span className="status-dot" />
            Ollama online
          </div>
        </div>
      </nav>

      <header className="header">
        <span className="header-title">
          {status === 'no-models' ? 'Setup' : VIEW_TITLES[activeView]}
        </span>
        <div className="header-meta">
          <span className="header-meta-badge">v0.1.0</span>
        </div>
      </header>

      <main className="main">
        {renderMain()}
      </main>
    </div>
  )
}
