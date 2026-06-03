import { useState } from 'react'
import type { EntryType } from '../types/workspace'
import type { NewEntryInput } from '../hooks/useWorkspace'

const TYPES: { value: EntryType; label: string }[] = [
  { value: 'artifact', label: 'Artifact' },
  { value: 'log',      label: 'Log' },
  { value: 'note',     label: 'Note' },
]

interface WorkspaceAddFormProps {
  onAdd: (input: NewEntryInput) => Promise<void>
  onCancel: () => void
}

export default function WorkspaceAddForm({ onAdd, onCancel }: WorkspaceAddFormProps) {
  const [type, setType] = useState<EntryType>('note')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit() {
    if (!title.trim() || !content.trim()) return
    setSaving(true)
    await onAdd({ type, title: title.trim(), content: content.trim() })
    setSaving(false)
    onCancel()
  }

  const isValid = title.trim().length > 0 && content.trim().length > 0

  return (
    <div className="ws-add-form">
      <div className="ws-add-form-header">
        <span className="ws-add-form-heading">New entry</span>
        <button className="ws-add-form-close" onClick={onCancel} aria-label="Close">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      </div>

      <div className="ws-add-form-type-row">
        {TYPES.map(t => (
          <button
            key={t.value}
            className={`ws-type-option${type === t.value ? ' ws-type-option--active' : ''}`}
            onClick={() => setType(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="ws-field">
        <label className="ws-field-label">Title</label>
        <input
          className="ws-field-input"
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Entry title"
          autoFocus
        />
      </div>

      <div className="ws-field ws-field--grow">
        <label className="ws-field-label">Content</label>
        <textarea
          className="ws-field-textarea"
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Write content..."
        />
      </div>

      <div className="ws-add-form-actions">
        <button className="ws-btn-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button
          className={`ws-btn-primary${!isValid || saving ? ' ws-btn--disabled' : ''}`}
          onClick={handleSubmit}
          disabled={!isValid || saving}
        >
          {saving ? 'Saving...' : 'Save entry'}
        </button>
      </div>
    </div>
  )
}
