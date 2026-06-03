import { useState, useMemo } from 'react'
import type { EntryType } from '../types/workspace'
import { useWorkspace } from '../hooks/useWorkspace'
import WorkspaceEntryRow from './WorkspaceEntryRow'
import WorkspaceDetail from './WorkspaceDetail'
import WorkspaceAddForm from './WorkspaceAddForm'

type PanelMode = 'detail' | 'add' | 'empty'
type TypeFilter = EntryType | 'all'

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: 'all',      label: 'All' },
  { value: 'artifact', label: 'Artifacts' },
  { value: 'log',      label: 'Logs' },
  { value: 'note',     label: 'Notes' },
]

export default function Workspace() {
  const { data, loading, saving, error, addEntry, deleteEntry } = useWorkspace()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panelMode, setPanelMode] = useState<PanelMode>('empty')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [search, setSearch] = useState('')

  const entries = useMemo(() => {
    if (!data) return []
    return data.entries.filter(e => {
      if (typeFilter !== 'all' && e.type !== typeFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return e.title.toLowerCase().includes(q) || e.content.toLowerCase().includes(q)
      }
      return true
    })
  }, [data, typeFilter, search])

  const selectedEntry = data?.entries.find(e => e.id === selectedId) ?? null

  function handleSelect(id: string) {
    setSelectedId(id)
    setPanelMode('detail')
  }

  function handleAdd() {
    setSelectedId(null)
    setPanelMode('add')
  }

  async function handleDelete(id: string) {
    await deleteEntry(id)
    if (selectedId === id) {
      setSelectedId(null)
      setPanelMode('empty')
    }
  }

  if (loading) {
    return (
      <div className="placeholder">
        <div className="ws-loading-text">Loading workspace...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="placeholder">
        <div className="ws-error-text">Failed to load workspace: {error}</div>
      </div>
    )
  }

  return (
    <div className="ws-root">
      {/* toolbar */}
      <div className="ws-toolbar">
        <div className="ws-toolbar-left">
          <input
            className="ws-search"
            type="text"
            placeholder="Search entries..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="ws-type-filters">
            {TYPE_FILTERS.map(f => (
              <button
                key={f.value}
                className={`filter-pill${typeFilter === f.value ? ' filter-pill--active' : ''}`}
                onClick={() => setTypeFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="ws-toolbar-right">
          {saving && <span className="ws-saving-label">Saving...</span>}
          <button className="ws-add-btn" onClick={handleAdd}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M8 3v10M3 8h10" />
            </svg>
            Add entry
          </button>
        </div>
      </div>

      {/* body */}
      <div className="ws-body">
        {/* list */}
        <div className="ws-list">
          {entries.length === 0 ? (
            <div className="ws-list-empty">
              {search || typeFilter !== 'all' ? 'No entries match the filter.' : 'No entries yet.'}
            </div>
          ) : (
            entries.map(entry => (
              <WorkspaceEntryRow
                key={entry.id}
                entry={entry}
                isSelected={selectedId === entry.id}
                onClick={handleSelect}
              />
            ))
          )}
        </div>

        {/* right panel */}
        <div className="ws-panel">
          {panelMode === 'add' && (
            <WorkspaceAddForm
              onAdd={addEntry}
              onCancel={() => setPanelMode(selectedEntry ? 'detail' : 'empty')}
            />
          )}
          {panelMode === 'detail' && selectedEntry && (
            <WorkspaceDetail entry={selectedEntry} onDelete={handleDelete} />
          )}
          {panelMode === 'empty' && (
            <div className="ws-panel-empty">
              <div className="ws-panel-empty-text">Select an entry to view details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
