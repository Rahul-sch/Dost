export interface Message {
  id: string
  conversationId: string
  role: 'user' | 'assistant' | 'system'
  content: string
  modelUsed?: string
  tokensUsed?: number
  isHomeworkRequest: boolean
  socraticDepth: number
  createdAt: Date
}

export interface Conversation {
  id: string
  userId: string
  sessionId?: string
  topicId?: string
  title?: string
  contextType: 'general' | 'topic_study' | 'check_in' | 'planning'
  messageCount: number
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export interface ConversationState {
  questionsAsked: number
  studentAttempts: number
  frustrationSignals: number
  partialProgress: boolean
  timeInConversation: number // minutes
}

export interface HomeworkDetectionResult {
  isHomework: boolean
  confidence: number
  reason?: string
}

export interface HintDecision {
  giveHint: boolean
  hintLevel: 'subtle' | 'moderate' | 'strong'
  reason: string
}
