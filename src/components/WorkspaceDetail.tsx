import type { WorkspaceEntry } from '../types/workspace'
import { TYPE_CONFIG } from './WorkspaceEntryRow'

function fullDate(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

interface WorkspaceDetailProps {
  entry: WorkspaceEntry
  onDelete: (id: string) => void
}

export default function WorkspaceDetail({ entry, onDelete }: WorkspaceDetailProps) {
  const { label, color } = TYPE_CONFIG[entry.type]

  return (
    <div className="ws-detail">
      <div className="ws-detail-header">
        <span className="ws-detail-type-badge" style={{ color, borderColor: `${color}40`, background: `${color}12` }}>
          {label}
        </span>
        {entry.agentName && (
          <span className="ws-detail-agent">{entry.agentName}</span>
        )}
      </div>

      <h2 className="ws-detail-title">{entry.title}</h2>

      <div className="ws-detail-meta">
        <span>{fullDate(entry.createdAt)}</span>
        {entry.tags.length > 0 && (
          <div className="ws-detail-tags">
            {entry.tags.map(t => (
              <span key={t} className="ws-tag">{t}</span>
            ))}
          </div>
        )}
      </div>

      <div className="ws-detail-content">{entry.content}</div>

      <div className="ws-detail-footer">
        <button
          className="ws-delete-btn"
          onClick={() => onDelete(entry.id)}
        >
          Delete entry
        </button>
      </div>
    </div>
  )
}
