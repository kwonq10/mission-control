import type { Agent } from '../types/agent'
import AgentIcon, { ROLE_COLORS } from './AgentIcon'
import AgentStatusBadge from './AgentStatusBadge'

interface AgentCardProps {
  agent: Agent
  isSelected: boolean
  onClick: (id: string) => void
}

const ROLE_LABELS: Record<Agent['role'], string> = {
  orchestrator: 'Orchestrator',
  writer:       'Writer',
  analyst:      'Analyst',
  security:     'Security',
  connector:    'Connector',
  storage:      'Storage',
  researcher:   'Researcher',
  executor:     'Executor',
}

export default function AgentCard({ agent, isSelected, onClick }: AgentCardProps) {
  const accentColor = ROLE_COLORS[agent.role]
  const isOffline = agent.status === 'offline'

  return (
    <button
      className={`agent-card${isSelected ? ' agent-card--selected' : ''}${isOffline ? ' agent-card--offline' : ''}`}
      onClick={() => onClick(agent.id)}
      style={isSelected ? { '--card-accent': accentColor } as React.CSSProperties : undefined}
      aria-pressed={isSelected}
    >
      <div className="agent-card-header">
        <AgentIcon role={agent.role} size={38} />
        <AgentStatusBadge status={agent.status} />
      </div>

      <div className="agent-card-body">
        <div className="agent-card-name">{agent.name}</div>
        <div className="agent-card-role">{ROLE_LABELS[agent.role]}</div>
        <div className="agent-card-desc">{agent.description}</div>
      </div>

      <div className="agent-card-footer">
        <span className="agent-card-model">{agent.model}</span>
        <span className="agent-card-tasks">
          {agent.taskCount > 0 ? `${agent.taskCount} tasks` : 'no tasks'}
        </span>
      </div>
    </button>
  )
}
