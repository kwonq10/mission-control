import type { WorkspaceEntry, EntryType } from '../types/workspace'

const TYPE_CONFIG: Record<EntryType, { label: string; color: string }> = {
  artifact: { label: 'Artifact', color: '#a78bfa' },
  log:      { label: 'Log',      color: '#4d7fff' },
  note:     { label: 'Note',     color: '#34d399' },
}

function shortDate(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffH = (now.getTime() - d.getTime()) / 3_600_000
  if (diffH < 1) return `${Math.round(diffH * 60)}m ago`
  if (diffH < 24) return `${Math.round(diffH)}h ago`
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

interface WorkspaceEntryRowProps {
  entry: WorkspaceEntry
  isSelected: boolean
  onClick: (id: string) => void
}

export default function WorkspaceEntryRow({ entry, isSelected, onClick }: WorkspaceEntryRowProps) {
  const { color } = TYPE_CONFIG[entry.type]

  return (
    <button
      className={`ws-entry-row${isSelected ? ' ws-entry-row--selected' : ''}`}
      onClick={() => onClick(entry.id)}
    >
      <span className="ws-entry-dot" style={{ background: color }} />
      <span className="ws-entry-row-body">
        <span className="ws-entry-row-title">{entry.title}</span>
        <span className="ws-entry-row-meta">
          {shortDate(entry.createdAt)}
          {entry.agentName && <> · {entry.agentName}</>}
        </span>
      </span>
    </button>
  )
}

export { TYPE_CONFIG }
