export type AIProvider = 'anthropic' | 'groq'

export interface AIMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIResponse {
  content: string
  model: string
  tokens: number
}

export interface AIClientConfig {
  provider: AIProvider
  apiKey: string
}

export interface ChatRequest {
  message: string
  conversationId?: string
  topicId?: string
}

export interface ChatResponse {
  response: string
  conversationId: string
  isHomeworkRequest: boolean
}
