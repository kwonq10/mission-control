import type { Message } from '../types/message'
import type { Agent } from '../types/agent'
import AgentIcon from './AgentIcon'

interface ChatMessageProps {
  message: Message
  agent: Agent
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatMessage({ message, agent }: ChatMessageProps) {
  const isUser = message.role === 'user'

  if (isUser) {
    const hasImages = message.images && message.images.length > 0
    return (
      <div className="chat-msg chat-msg--user">
        <div className="chat-bubble chat-bubble--user">
          {hasImages && (
            <div className="chat-bubble-imgs">
              {message.images!.map((src, i) => (
                <img key={i} className="chat-bubble-img" src={src} alt={`画像 ${i + 1}`} />
              ))}
            </div>
          )}
          {message.content && <span>{message.content}</span>}
        </div>
        <div className="chat-msg-time">{formatTime(message.timestamp)}</div>
      </div>
    )
  }

  if (message.isError) {
    return (
      <div className="chat-msg chat-msg--agent">
        <AgentIcon role={agent.role} size={28} />
        <div className="chat-msg-body">
          <div className="chat-bubble chat-bubble--error">
            <span className="chat-error-icon">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M8 5v3.5M8 11h.01" />
              </svg>
            </span>
            {message.content}
          </div>
          <div className="chat-msg-time">{formatTime(message.timestamp)}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-msg chat-msg--agent">
      <AgentIcon role={agent.role} size={28} />
      <div className="chat-msg-body">
        <div className="chat-bubble chat-bubble--agent">{message.content}</div>
        <div className="chat-msg-time">{formatTime(message.timestamp)}</div>
      </div>
    </div>
  )
}
