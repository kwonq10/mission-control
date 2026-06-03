import { useState, useEffect, useRef } from 'react'
import type { Message } from '../types/message'
import type { Agent } from '../types/agent'
import { MOCK_AGENTS } from '../data/mockAgents'
import { getWelcomeMessage } from '../utils/mockResponses'
import { hermesClient } from '../lib/hermesClient'
import { buildOllamaMessages } from '../lib/agentPrompts'
import { useModelPreference } from '../hooks/useModelPreference'
import { getModelDesc } from '../lib/modelMeta'
import AgentIcon from './AgentIcon'
import AgentStatusBadge from './AgentStatusBadge'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import ModelPullPanel from './ModelPullPanel'

function formatSize(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)}GB`
  if (bytes >= 1024 ** 2) return `${Math.round(bytes / 1024 ** 2)}MB`
  return `${Math.round(bytes / 1024)}KB`
}

interface ChatViewProps {
  selectedAgentId: string | null
  onNavigateToAgents: () => void
}

type ChatState = 'idle' | 'loading' | 'streaming'

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

function describeError(err: unknown): string {
  if (err instanceof Error) return err.message
  return 'An unknown error occurred.'
}

function TypingIndicator({ agent }: { agent: Agent }) {
  return (
    <div className="chat-msg chat-msg--agent">
      <AgentIcon role={agent.role} size={28} />
      <div className="chat-typing">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  )
}

function StreamingBubble({ agent, content }: { agent: Agent; content: string }) {
  return (
    <div className="chat-msg chat-msg--agent">
      <AgentIcon role={agent.role} size={28} />
      <div className="chat-msg-body">
        <div className="chat-bubble chat-bubble--agent">
          {content}
          <span className="stream-cursor" />
        </div>
      </div>
    </div>
  )
}

export default function ChatView({ selectedAgentId, onNavigateToAgents }: ChatViewProps) {
  const [conversations, setConversations] = useState<Record<string, Message[]>>({})
  const [chatState, setChatState] = useState<ChatState>('idle')
  const [streamBuffer, setStreamBuffer] = useState('')
  const { model, setModel, models, loadingModels, refreshModels, isVision } = useModelPreference()
  const [showPullPanel, setShowPullPanel] = useState(false)

  const bottomRef    = useRef<HTMLDivElement>(null)
  const initializedRef = useRef<Set<string>>(new Set())
  const abortRef     = useRef<AbortController | null>(null)

  const agent: Agent | null = selectedAgentId
    ? (MOCK_AGENTS.find(a => a.id === selectedAgentId) ?? null)
    : null

  const messages: Message[] = agent ? (conversations[agent.id] ?? []) : []

  // Cleanup on unmount
  useEffect(() => () => { abortRef.current?.abort() }, [])

  // Welcome message — shown once per agent, not sent to LLM
  useEffect(() => {
    if (!agent || initializedRef.current.has(agent.id)) return
    initializedRef.current.add(agent.id)
    const welcome: Message = {
      id: uid(),
      role: 'agent',
      content: getWelcomeMessage(agent),
      timestamp: new Date().toISOString(),
      isWelcome: true,
    }
    setConversations(prev => ({ ...prev, [agent.id]: [welcome] }))
  }, [agent])

  // Scroll to bottom on new committed messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  // Keep up with stream in real-time (instant, not smooth)
  useEffect(() => {
    if (chatState === 'streaming') {
      bottomRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
    }
  }, [streamBuffer, chatState])

  async function handlePullDone(name: string) {
    setShowPullPanel(false)
    await refreshModels()
    await setModel(name)
  }

  async function handleSend(text: string, images: string[] = []) {
    if (!agent || chatState !== 'idle') return

    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl

    const userMsg: Message = {
      id: uid(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      ...(images.length > 0 ? { images } : {}),
    }

    const nextHistory = [...(conversations[agent.id] ?? []), userMsg]
    setConversations(prev => ({ ...prev, [agent.id]: nextHistory }))
    setChatState('loading')
    setStreamBuffer('')

    let accumulated = ''

    try {
      await hermesClient.stream(
        buildOllamaMessages(agent, nextHistory),
        {
          model,
          signal: ctrl.signal,
          onToken: (token) => {
            accumulated += token
            setStreamBuffer(accumulated)
            setChatState('streaming')
          },
        },
      )

      if (accumulated) {
        const agentMsg: Message = {
          id: uid(),
          role: 'agent',
          content: accumulated,
          timestamp: new Date().toISOString(),
        }
        setConversations(prev => ({
          ...prev,
          [agent.id]: [...(prev[agent.id] ?? []), agentMsg],
        }))
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return

      const errMsg: Message = {
        id: uid(),
        role: 'agent',
        content: describeError(err),
        timestamp: new Date().toISOString(),
        isError: true,
      }
      setConversations(prev => ({
        ...prev,
        [agent.id]: [...(prev[agent.id] ?? []), errMsg],
      }))
    } finally {
      setChatState('idle')
      setStreamBuffer('')
    }
  }

  if (!agent) {
    return (
      <div className="placeholder">
        <div className="placeholder-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <div className="placeholder-title">No agent selected</div>
        <div className="placeholder-desc">
          Select an agent from the grid to open a conversation.
        </div>
        <button className="placeholder-nav-btn" onClick={onNavigateToAgents}>
          Open Agent Grid
        </button>
      </div>
    )
  }

  return (
    <div className="chat-root">
      <div className="chat-header">
        <AgentIcon role={agent.role} size={32} />
        <div className="chat-header-info">
          <span className="chat-header-name">{agent.name}</span>
          <AgentStatusBadge status={agent.status} />
        </div>
        <div className="model-selector-wrap">
          <select
            className="model-select"
            value={model}
            onChange={e => setModel(e.target.value)}
            disabled={chatState !== 'idle' || loadingModels}
          >
            {models.length === 0 ? (
              <option value={model}>{model}</option>
            ) : (
              models.map(m => {
                const desc = getModelDesc(m.name)
                return (
                  <option key={m.name} value={m.name}>
                    {m.name}
                    {m.size > 0 ? ` · ${formatSize(m.size)}` : ''}
                    {desc ? ` · ${desc}` : ''}
                  </option>
                )
              })
            )}
          </select>
          <button
            className={`model-add-btn${showPullPanel ? ' model-add-btn--active' : ''}`}
            onClick={() => setShowPullPanel(p => !p)}
            title="モデルを追加"
          >
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M6 1v10M1 6h10" />
            </svg>
          </button>
          {showPullPanel && (
            <ModelPullPanel
              installedModels={models.map(m => m.name)}
              onDone={handlePullDone}
              onClose={() => setShowPullPanel(false)}
            />
          )}
        </div>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <ChatMessage key={msg.id} message={msg} agent={agent} />
        ))}

        {chatState === 'loading' && <TypingIndicator agent={agent} />}
        {chatState === 'streaming' && (
          <StreamingBubble agent={agent} content={streamBuffer} />
        )}

        <div ref={bottomRef} />
      </div>

      <ChatInput
        onSend={handleSend}
        disabled={chatState !== 'idle'}
        placeholder={`Message ${agent.name}...`}
        isVision={isVision}
      />
    </div>
  )
}
