export interface Topic {
  id: string
  name: string
  description?: string
  confidenceLevel: number // 1-5
  priority: number
  estimatedHours: number
  hoursStudied: number
  status: 'pending' | 'in_progress' | 'completed'
}

export interface StudySession {
  id: string
  planId: string
  topicId?: string
  topicName?: string
  scheduledDate: Date
  durationMinutes: number
  status: 'scheduled' | 'in_progress' | 'completed' | 'skipped' | 'rescheduled'
  type: 'new_material' | 'review' | 'practice'
  completedAt?: Date
}

export interface StudyPlan {
  id: string
  title: string
  description?: string
  examDate: Date
  status: 'active' | 'completed' | 'paused' | 'abandoned'
  availableDays: string[]
  hoursPerDay: number
  preferredTime: 'morning' | 'afternoon' | 'evening' | 'flexible'
  topics: Topic[]
  sessions: StudySession[]
  totalSessionsPlanned: number
  sessionsCompleted: number
}

export interface GeneratePlanInput {
  title: string
  examDate: Date
  startDate: Date
  topics: {
    id: string
    name: string
    confidence: number
    estimatedHours?: number
  }[]
  hoursPerDay: number
  availableDays: string[]
}

export interface GeneratedPlan {
  sessions: Omit<StudySession, 'id' | 'planId'>[]
  summary: {
    totalSessions: number
    totalHours: number
    daysUsed: number
    bufferDays: number
  }
}
