export type AgentStatus = 'running' | 'idle' | 'error' | 'offline'

export type AgentRole =
  | 'orchestrator'
  | 'writer'
  | 'analyst'
  | 'security'
  | 'connector'
  | 'storage'
  | 'researcher'
  | 'executor'

export interface Agent {
  id: string
  name: string
  role: AgentRole
  status: AgentStatus
  description: string
  model: string
  taskCount: number
  lastActive: string
}
