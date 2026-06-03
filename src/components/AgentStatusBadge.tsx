import type { AgentStatus } from '../types/agent'

const STATUS_CONFIG: Record<AgentStatus, { label: string; color: string; glow: boolean }> = {
  running: { label: 'Running',  color: '#3ddc84', glow: true  },
  idle:    { label: 'Idle',     color: '#4a5470', glow: false },
  error:   { label: 'Error',    color: '#f87171', glow: false },
  offline: { label: 'Offline',  color: '#2a3347', glow: false },
}

interface AgentStatusBadgeProps {
  status: AgentStatus
}

export default function AgentStatusBadge({ status }: AgentStatusBadgeProps) {
  const { label, color, glow } = STATUS_CONFIG[status]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        fontSize: 10,
        fontWeight: 500,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color,
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          background: color,
          flexShrink: 0,
          boxShadow: glow ? `0 0 6px ${color}` : 'none',
        }}
      />
      {label}
    </span>
  )
}
