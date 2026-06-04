import type { JSX } from 'react'
import type { AgentRole } from '../types/agent'

const ROLE_COLORS: Record<AgentRole, string> = {
  orchestrator: '#4d7fff',
  writer:       '#a78bfa',
  analyst:      '#34d399',
  security:     '#f59e0b',
  connector:    '#22d3ee',
  storage:      '#818cf8',
  researcher:   '#f472b6',
  executor:     '#94a3b8',
}

const ROLE_ICONS: Record<AgentRole, JSX.Element> = {
  orchestrator: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="8" cy="8" r="2.5" />
      <line x1="8" y1="1.5" x2="8" y2="5.5" />
      <line x1="8" y1="10.5" x2="8" y2="14.5" />
      <line x1="1.5" y1="8" x2="5.5" y2="8" />
      <line x1="10.5" y1="8" x2="14.5" y2="8" />
    </svg>
  ),
  writer: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M9.5 2.5l4 4-7 7H2.5V9.5l7-7z" />
    </svg>
  ),
  analyst: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="2" y="9" width="3" height="5" rx="0.5" />
      <rect x="6.5" y="6" width="3" height="8" rx="0.5" />
      <rect x="11" y="3" width="3" height="11" rx="0.5" />
    </svg>
  ),
  security: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M8 1.5L2.5 4v4.5c0 3 2.5 5.5 5.5 6 3-0.5 5.5-3 5.5-6V4L8 1.5z" />
    </svg>
  ),
  connector: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="3.5" cy="8" r="2" />
      <circle cx="12.5" cy="8" r="2" />
      <path d="M5.5 8h5" />
    </svg>
  ),
  storage: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <ellipse cx="8" cy="5" rx="5.5" ry="2" />
      <path d="M2.5 5v6c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2V5" />
      <path d="M2.5 8c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2" />
    </svg>
  ),
  researcher: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="6.5" cy="6.5" r="4" />
      <line x1="9.5" y1="9.5" x2="13.5" y2="13.5" />
    </svg>
  ),
  executor: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <polyline points="2.5,4.5 6,8 2.5,11.5" />
      <line x1="8" y1="11.5" x2="13.5" y2="11.5" />
    </svg>
  ),
}

interface AgentIconProps {
  role: AgentRole
  size?: number
}

export default function AgentIcon({ role, size = 36 }: AgentIconProps) {
  const color = ROLE_COLORS[role]
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        background: `${color}18`,
        border: `1px solid ${color}30`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color,
        flexShrink: 0,
      }}
    >
      <div style={{ width: size * 0.5, height: size * 0.5 }}>
        {ROLE_ICONS[role]}
      </div>
    </div>
  )
}

export { ROLE_COLORS }
