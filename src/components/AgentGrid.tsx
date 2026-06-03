import { useMemo } from 'react'
import type { AgentStatus } from '../types/agent'
import { MOCK_AGENTS } from '../data/mockAgents'
import AgentCard from './AgentCard'

type FilterStatus = AgentStatus | 'all'

const FILTER_OPTIONS: { value: FilterStatus; label: string }[] = [
  { value: 'all',     label: 'All' },
  { value: 'running', label: 'Running' },
  { value: 'idle',    label: 'Idle' },
  { value: 'error',   label: 'Error' },
  { value: 'offline', label: 'Offline' },
]

interface AgentGridProps {
  selectedId: string | null
  onSelect: (id: string | null) => void
  filter: FilterStatus
  onFilterChange: (f: FilterStatus) => void
}

export default function AgentGrid({ selectedId, onSelect, filter, onFilterChange }: AgentGridProps) {
  const filtered = useMemo(
    () => filter === 'all' ? MOCK_AGENTS : MOCK_AGENTS.filter(a => a.status === filter),
    [filter],
  )

  const counts = useMemo(() => {
    const map: Partial<Record<FilterStatus, number>> = { all: MOCK_AGENTS.length }
    for (const a of MOCK_AGENTS) {
      map[a.status] = (map[a.status] ?? 0) + 1
    }
    return map
  }, [])

  function handleSelect(id: string) {
    onSelect(selectedId === id ? null : id)
  }

  return (
    <div className="agent-grid-root">
      <div className="agent-grid-toolbar">
        <div className="agent-grid-filters">
          {FILTER_OPTIONS.map(opt => (
            <button
              key={opt.value}
              className={`filter-pill${filter === opt.value ? ' filter-pill--active' : ''}`}
              onClick={() => onFilterChange(opt.value)}
            >
              {opt.label}
              {counts[opt.value] != null && (
                <span className="filter-pill-count">{counts[opt.value]}</span>
              )}
            </button>
          ))}
        </div>

        {selectedId && (
          <button className="clear-selection" onClick={() => onSelect(null)}>
            Clear selection
          </button>
        )}
      </div>

      <div className="agent-grid">
        {filtered.map(agent => (
          <AgentCard
            key={agent.id}
            agent={agent}
            isSelected={selectedId === agent.id}
            onClick={handleSelect}
          />
        ))}
        {filtered.length === 0 && (
          <div className="agent-grid-empty">No agents match this filter.</div>
        )}
      </div>
    </div>
  )
}
