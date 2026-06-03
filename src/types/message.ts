export type MessageRole = 'user' | 'agent'

export interface Message {
  id: string
  role: MessageRole
  content: string
  timestamp: string
  isError?: boolean
  isWelcome?: boolean
  images?: string[]  // full data URLs (data:image/...;base64,...) for display
}
