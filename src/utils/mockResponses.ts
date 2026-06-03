import type { Agent } from '../types/agent'

const WELCOME: Record<Agent['role'], string> = {
  orchestrator: 'Hermes online. Ready to coordinate. What is the objective?',
  writer:       'Scribe ready. Give me a topic, format, or draft to work with.',
  analyst:      'Analyst standing by. Send me a dataset, question, or hypothesis.',
  security:     'Sentinel monitoring. System posture is nominal. Any concerns to investigate?',
  connector:    'Nexus connected. Specify an endpoint or service to interface with.',
  storage:      'Archivist ready. I can retrieve prior context or persist new data.',
  researcher:   'Vanguard ready to search. What topic should I investigate?',
  executor:     'Forge offline. Initialize the sandbox environment to enable execution.',
}

const RESPONSES: Record<Agent['role'], string[]> = {
  orchestrator: [
    "Understood. I'll decompose this into subtasks and route each to the appropriate specialist.",
    'Analyzing the request. I see three components — let me assign them now. ETA: 2 minutes.',
    'Task queued. Current load is low, so I can prioritize this immediately.',
    'Delegating the data pass to Analyst and the output draft to Scribe. I will supervise and merge results.',
  ],
  writer: [
    'I can draft that for you. Should I use a formal or conversational tone?',
    "Here is a first pass — let me know if you want to adjust the structure or length.",
    "I'll structure this as an executive summary with supporting detail below the fold.",
    "I've written three angle variations. Which resonates most with your intended audience?",
  ],
  analyst: [
    'Running the analysis now. I will flag any statistical anomalies in the output.',
    'There is a 73% correlation between those two variables. Want the full breakdown?',
    'I need a data source to proceed. Can you point me to the relevant file or endpoint?',
    'Preliminary results look normal. Running a second pass to confirm before surfacing findings.',
  ],
  security: [
    'No active threats detected in the current session. All policy constraints are within bounds.',
    'Flagging this action for review — it touches a protected resource boundary.',
    'Security posture: nominal. Last scan completed 4 minutes ago with zero anomalies.',
    "I've logged this request. If it matches a known pattern, I'll escalate to Hermes automatically.",
  ],
  connector: [
    'API endpoint is responding with 200. Latency is within range at 142ms.',
    'Webhook fired successfully. Received a 2xx acknowledgment from the remote service.',
    'Rate limit is at 68% of the hourly cap. Throttling non-critical calls to stay within budget.',
    'Connection error on last attempt. Retrying with exponential backoff. Will update you shortly.',
  ],
  storage: [
    'Saved to workspace.json. The record is now indexed and searchable.',
    'Retrieved 12 matching entries from the archive. Returning the 3 most relevant.',
    'File persisted successfully. Path: ./data/output.json',
    'Context from the previous session has been restored. 4 prior exchanges are now in scope.',
  ],
  researcher: [
    'Found 8 relevant sources. The most authoritative is from 2025 — shall I summarize it?',
    'The literature is mixed on this. Two major studies conflict directly. Want me to surface both?',
    'Current data suggests this approach is gaining traction — 3 major organizations adopted it last quarter.',
    'Cross-referencing with recent publications. One moment.',
  ],
  executor: [
    'Command queued. I will execute in the sandbox and return the output.',
    'Execution complete. Exit code: 0. No errors detected.',
    'Script ran successfully. Output piped to ./data/result.txt',
    'Execution halted — a safety constraint was triggered. Review the policy log for details.',
  ],
}

export function getWelcomeMessage(agent: Agent): string {
  return WELCOME[agent.role]
}

export function getMockResponse(agent: Agent): string {
  const pool = RESPONSES[agent.role]
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getMockDelay(): number {
  return 600 + Math.random() * 900
}
