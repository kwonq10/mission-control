export type EntryType = 'artifact' | 'log' | 'note'

export interface WorkspaceEntry {
  id: string
  type: EntryType
  title: string
  content: string
  agentId?: string
  agentName?: string
  createdAt: string
  tags: string[]
}

export interface WorkspaceData {
  version: number
  entries: WorkspaceEntry[]
  selectedModel?: string
}
