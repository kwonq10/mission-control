import type { WorkspaceEntry } from '../types/workspace'

const ago = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

export const INITIAL_ENTRIES: WorkspaceEntry[] = [
  {
    id: 'init-1',
    type: 'artifact',
    title: 'Competitive Landscape Summary',
    content: `Executive Summary\n\nThis report covers the competitive landscape for AI-powered productivity tools as of Q2 2026.\n\nKey findings:\n- Market is consolidating around 3-4 dominant platforms\n- Agentic workflows are becoming the primary differentiator\n- SMB segment remains largely underserved\n\nRecommendation: Focus on vertical-specific agent configurations to capture underserved segments.`,
    agentId: 'analyst',
    agentName: 'Analyst',
    createdAt: ago(2),
    tags: ['report', 'market'],
  },
  {
    id: 'init-2',
    type: 'log',
    title: 'Task: Research API rate limits',
    content: `[09:14:02] Hermes -> Vanguard: Search for rate limit documentation across major AI APIs.\n[09:14:04] Vanguard: Starting search. Querying 3 sources.\n[09:14:11] Vanguard: Anthropic: 4000 req/min (Tier 3). OpenAI: 10000 RPM (Tier 5). Gemini: 2000 req/min.\n[09:14:12] Hermes: Task complete. Saving to workspace.`,
    agentId: 'vanguard',
    agentName: 'Vanguard',
    createdAt: ago(4),
    tags: ['research', 'api'],
  },
  {
    id: 'init-3',
    type: 'artifact',
    title: 'Agent OS Architecture Overview',
    content: `Architecture consists of four layers:\n\n1. Orchestration Layer (Hermes)\n   - Goal decomposition\n   - Agent selection and routing\n   - Result aggregation\n\n2. Specialist Agents\n   - Each agent owns a single domain\n   - Communicate via structured messages\n\n3. Storage Layer (Archivist)\n   - Persistent JSON store\n   - Session context retrieval\n\n4. UI Layer (Mission Control)\n   - Real-time agent status\n   - Chat interface\n   - Workspace management`,
    agentId: 'scribe',
    agentName: 'Scribe',
    createdAt: ago(6),
    tags: ['architecture', 'documentation'],
  },
  {
    id: 'init-4',
    type: 'note',
    title: 'Follow-up: Security audit scope',
    content: `Priority areas for next Sentinel audit:\n- API key exposure in execution logs\n- Sandbox escape vectors\n- Rate limit bypass detection`,
    createdAt: ago(9),
    tags: ['todo', 'security'],
  },
  {
    id: 'init-5',
    type: 'log',
    title: 'Task: Generate onboarding checklist',
    content: `[07:30:01] Hermes -> Scribe: Generate onboarding checklist for new agent configurations.\n[07:30:03] Scribe: Drafting. ETA 45 seconds.\n[07:30:47] Scribe: Draft complete. Saved to artifact store.\n[07:30:48] Hermes: Artifact registered. Task closed.`,
    agentId: 'hermes',
    agentName: 'Hermes',
    createdAt: ago(12),
    tags: ['task', 'onboarding'],
  },
]
