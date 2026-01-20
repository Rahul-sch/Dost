import { HomeworkDetectionResult, HintDecision, ConversationState } from "@/types/chat";

/**
 * Patterns that indicate a direct homework/answer request
 */
const HOMEWORK_PATTERNS = [
  // Direct answer requests
  /what('s| is) the answer/i,
  /solve (this|the following|it)/i,
  /can you (just )?(tell|give) me/i,
  /give me the (answer|solution)/i,
  /what('s| is) the (solution|result)/i,
  /just tell me/i,

  // Homework dumps (question numbers)
  /^(question|problem|q\.?)\s*\d+/im,
  /^\d+\.\s+[A-Z]/m,

  // Essay/paper requests
  /write (me )?(an? )?(essay|paper|report)/i,
  /can you write/i,

  // Calculation requests without context
  /^(calculate|compute|find|determine)\s+/i,
  /^what is \d/i,

  // Lazy requests
  /do (this|it|my homework) for me/i,
  /finish (this|it) for me/i,
];

/**
 * Context signals that help determine intent
 */
const CONTEXT_SIGNALS = {
  learningIntent: [
    "help me understand",
    "can you explain",
    "why does",
    "how does",
    "what happens when",
    "i'm confused about",
    "i don't get",
    "what's the concept",
  ],
  homeworkIntent: [
    "due tomorrow",
    "need to submit",
    "homework",
    "assignment",
    "my teacher",
    "for class",
    "test tomorrow",
  ],
};

/**
 * Frustration signals from the student
 */
const FRUSTRATION_SIGNALS = [
  /^idk$/i,
  /i don'?t know/i,
  /just tell me/i,
  /this is (stupid|dumb|hard|impossible)/i,
  /i give up/i,
  /\?\?\?+/,
  /^ugh/i,
  /forget it/i,
  /i can'?t (do|figure)/i,
  /this (doesn'?t|does not) make sense/i,
];

/**
 * Detect if a message is a homework/direct answer request
 */
export function detectHomeworkRequest(message: string): HomeworkDetectionResult {
  const lowerMessage = message.toLowerCase();

  // Check direct patterns
  for (const pattern of HOMEWORK_PATTERNS) {
    if (pattern.test(message)) {
      return {
        isHomework: true,
        confidence: 0.85,
        reason: "Direct answer request pattern detected",
      };
    }
  }

  // Check context signals
  const hasHomeworkSignal = CONTEXT_SIGNALS.homeworkIntent.some((s) =>
    lowerMessage.includes(s)
  );

  const hasLearningSignal = CONTEXT_SIGNALS.learningIntent.some((s) =>
    lowerMessage.includes(s)
  );

  // Homework signal without learning signal = likely homework
  if (hasHomeworkSignal && !hasLearningSignal) {
    return {
      isHomework: true,
      confidence: 0.65,
      reason: "Homework context detected without learning intent",
    };
  }

  // Check for copy-pasted problems (long, formal language)
  if (
    message.length > 200 &&
    !hasLearningSignal &&
    /\d/.test(message) &&
    !/\?.*\?/g.test(message)
  ) {
    return {
      isHomework: true,
      confidence: 0.6,
      reason: "Possible copy-pasted problem",
    };
  }

  return { isHomework: false, confidence: 0 };
}

/**
 * Detect frustration level in a message
 */
export function detectFrustration(message: string): number {
  let score = 0;

  for (const pattern of FRUSTRATION_SIGNALS) {
    if (pattern.test(message)) {
      score += 1;
    }
  }

  // Short, low-effort responses also signal frustration
  if (message.length < 15 && !/thank|got it|okay|yes|yep/i.test(message)) {
    score += 0.5;
  }

  // All caps = frustration
  if (message === message.toUpperCase() && message.length > 5) {
    score += 0.5;
  }

  return Math.min(score, 5);
}

/**
 * Determine if we should give a hint based on conversation state
 */
export function shouldGiveHint(state: ConversationState): HintDecision {
  // Always hint after 5+ questions with no progress
  if (state.questionsAsked >= 5 && !state.partialProgress) {
    return {
      giveHint: true,
      hintLevel: "moderate",
      reason: "Multiple questions without progress",
    };
  }

  // Hint if frustration is high
  if (state.frustrationSignals >= 3) {
    return {
      giveHint: true,
      hintLevel: "strong",
      reason: "High frustration detected",
    };
  }

  // Hint if stuck for too long
  if (state.timeInConversation > 10 && state.studentAttempts < 2) {
    return {
      giveHint: true,
      hintLevel: "subtle",
      reason: "Extended time without attempts",
    };
  }

  // Moderate hint if some progress but stuck
  if (state.questionsAsked >= 3 && state.partialProgress && state.frustrationSignals >= 1) {
    return {
      giveHint: true,
      hintLevel: "subtle",
      reason: "Some progress but showing frustration",
    };
  }

  // If making progress, keep pushing
  if (state.partialProgress && state.frustrationSignals < 2) {
    return {
      giveHint: false,
      hintLevel: "subtle",
      reason: "Student is making progress",
    };
  }

  return {
    giveHint: false,
    hintLevel: "subtle",
    reason: "Continue Socratic questioning",
  };
}

/**
 * Detect if student shows partial understanding
 */
export function detectPartialProgress(message: string): boolean {
  const progressIndicators = [
    /so .* means/i,
    /oh,? (so|i see|that makes sense)/i,
    /i think .* because/i,
    /would (it|that) be/i,
    /is it .* \?/i,
    /let me try/i,
    /maybe .* \?/i,
    /if i .* then/i,
  ];

  return progressIndicators.some((pattern) => pattern.test(message));
}
