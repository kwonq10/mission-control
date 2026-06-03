import type { WorkspaceData } from '../types/workspace'

const ENDPOINT = '/api/workspace'

export async function fetchWorkspace(): Promise<WorkspaceData> {
  const res = await fetch(ENDPOINT)
  if (!res.ok) throw new Error(`workspace fetch failed: ${res.status}`)
  return res.json() as Promise<WorkspaceData>
}

export async function saveWorkspace(data: WorkspaceData): Promise<void> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data, null, 2),
  })
  if (!res.ok) throw new Error(`workspace save failed: ${res.status}`)
}
