import { useState, useEffect, useCallback } from 'react'
import type { WorkspaceData, WorkspaceEntry, EntryType } from '../types/workspace'
import { fetchWorkspace, saveWorkspace } from '../api/workspace'
import { INITIAL_ENTRIES } from '../data/initialWorkspace'

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

export type NewEntryInput = {
  type: EntryType
  title: string
  content: string
  agentId?: string
  agentName?: string
  tags?: string[]
}

export interface WorkspaceState {
  data: WorkspaceData | null
  loading: boolean
  saving: boolean
  error: string | null
  addEntry: (input: NewEntryInput) => Promise<void>
  deleteEntry: (id: string) => Promise<void>
}

export function useWorkspace(): WorkspaceState {
  const [data, setData] = useState<WorkspaceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchWorkspace()
      .then(d => {
        if (d.entries.length === 0) {
          const seeded: WorkspaceData = { ...d, entries: INITIAL_ENTRIES }
          setData(seeded)
          saveWorkspace(seeded).catch(console.error)
        } else {
          setData(d)
        }
      })
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [])

  const persist = useCallback(async (next: WorkspaceData) => {
    setData(next)
    setSaving(true)
    try {
      await saveWorkspace(next)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }, [])

  const addEntry = useCallback(async (input: NewEntryInput) => {
    if (!data) return
    const entry: WorkspaceEntry = {
      ...input,
      id: uid(),
      tags: input.tags ?? [],
      createdAt: new Date().toISOString(),
    }
    await persist({ ...data, entries: [entry, ...data.entries] })
  }, [data, persist])

  const deleteEntry = useCallback(async (id: string) => {
    if (!data) return
    await persist({ ...data, entries: data.entries.filter(e => e.id !== id) })
  }, [data, persist])

  return { data, loading, saving, error, addEntry, deleteEntry }
}
