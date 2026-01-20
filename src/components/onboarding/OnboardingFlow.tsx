"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { useGoalStore } from "@/stores/goalStore";

const steps = [
  {
    id: "welcome",
    title: "Welcome to DOST! 🎓",
    description: "Your AI study companion using the Socratic method",
  },
  {
    id: "name",
    title: "What should I call you?",
    description: "Let's personalize your experience",
  },
  {
    id: "goal",
    title: "What are you studying for?",
    description: "This helps me tailor my guidance",
  },
  {
    id: "time",
    title: "When do you prefer to study?",
    description: "I'll optimize your schedule accordingly",
  },
  {
    id: "complete",
    title: "You're all set! 🎉",
    description: "Let's start your learning journey",
  },
];

export function OnboardingFlow() {
  const {
    currentStep,
    userName,
    studyGoal,
    preferredTime,
    setUserName,
    setStudyGoal,
    setPreferredTime,
    nextStep,
    prevStep,
    completeOnboarding,
  } = useOnboardingStore();

  const setDailyMinutesGoal = useGoalStore((state) => state.setDailyMinutesGoal);

  const [localName, setLocalName] = useState(userName);
  const [localGoal, setLocalGoal] = useState(studyGoal);

  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep === 1) {
      setUserName(localName);
    } else if (currentStep === 2) {
      setStudyGoal(localGoal);
    }
    nextStep();
  };

  const handleComplete = () => {
    // Set some defaults based on preferences
    if (preferredTime === "morning" || preferredTime === "evening") {
      setDailyMinutesGoal(60); // More focused time slots
    } else {
      setDailyMinutesGoal(90); // Flexible learners often study longer
    }
    completeOnboarding();
  };

  const canProceed = () => {
    if (currentStep === 1) return localName.trim().length > 0;
    if (currentStep === 2) return localGoal.trim().length > 0;
    return true;
  };

  const goalOptions = [
    { value: "exam", label: "Preparing for an exam", icon: "📝" },
    { value: "skill", label: "Learning a new skill", icon: "💡" },
    { value: "course", label: "Taking a course", icon: "📚" },
    { value: "general", label: "General learning", icon: "🎯" },
  ];

  const timeOptions = [
    { value: "morning", label: "Morning Person", desc: "6am - 12pm", icon: "🌅" },
    { value: "afternoon", label: "Afternoon", desc: "12pm - 6pm", icon: "☀️" },
    { value: "evening", label: "Night Owl", desc: "6pm - 12am", icon: "🌙" },
    { value: "flexible", label: "Flexible", desc: "Any time works", icon: "🕐" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
      <Card className="w-full max-w-lg">
        {/* Progress indicator */}
        <div className="flex gap-1 p-4 pb-0">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= currentStep ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        <CardHeader className="text-center pt-6">
          <CardTitle className="text-2xl">{step.title}</CardTitle>
          <CardDescription>{step.description}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Welcome Step */}
          {currentStep === 0 && (
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">🎓</div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center justify-center gap-2">
                  <span>💬</span> Learn through questions, not answers
                </p>
                <p className="flex items-center justify-center gap-2">
                  <span>📅</span> Smart study plans for your exams
                </p>
                <p className="flex items-center justify-center gap-2">
                  <span>📇</span> Flashcards with spaced repetition
                </p>
                <p className="flex items-center justify-center gap-2">
                  <span>📊</span> Track your progress & streaks
                </p>
              </div>
            </div>
          )}

          {/* Name Step */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <Input
                placeholder="Enter your name"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                className="text-center text-lg"
                autoFocus
              />
            </div>
          )}

          {/* Goal Step */}
          {currentStep === 2 && (
            <div className="grid grid-cols-2 gap-3">
              {goalOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setLocalGoal(option.value)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    localGoal === option.value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <span className="text-2xl block mb-2">{option.icon}</span>
                  <span className="text-sm font-medium">{option.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Time Step */}
          {currentStep === 3 && (
            <div className="grid grid-cols-2 gap-3">
              {timeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setPreferredTime(option.value as any)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    preferredTime === option.value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <span className="text-2xl block mb-2">{option.icon}</span>
                  <span className="text-sm font-medium block">{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.desc}</span>
                </button>
              ))}
            </div>
          )}

          {/* Complete Step */}
          {currentStep === 4 && (
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">🚀</div>
              <p className="text-muted-foreground">
                {userName ? `Great to meet you, ${userName}!` : "Great to meet you!"}
                You're ready to start learning with DOST.
              </p>
              <div className="bg-muted/50 rounded-lg p-4 text-sm">
                <p className="font-medium mb-2">Quick tips:</p>
                <ul className="text-muted-foreground space-y-1 text-left">
                  <li>• Start by creating a study plan</li>
                  <li>• Chat with DOST when you get stuck</li>
                  <li>• Review flashcards daily for best retention</li>
                </ul>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 pt-4">
            {currentStep > 0 && currentStep < 4 && (
              <Button variant="outline" onClick={prevStep} className="flex-1">
                Back
              </Button>
            )}
            {currentStep < 4 && (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex-1"
              >
                {currentStep === 0 ? "Get Started" : "Continue"}
              </Button>
            )}
            {currentStep === 4 && (
              <Button onClick={handleComplete} className="flex-1">
                Start Learning
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
