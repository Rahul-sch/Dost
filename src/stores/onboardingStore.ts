import { create } from "zustand";
import { persist } from "zustand/middleware";

interface OnboardingStore {
  hasCompletedOnboarding: boolean;
  currentStep: number;
  userName: string;
  studyGoal: string;
  preferredTime: "morning" | "afternoon" | "evening" | "flexible";

  // Actions
  setUserName: (name: string) => void;
  setStudyGoal: (goal: string) => void;
  setPreferredTime: (time: "morning" | "afternoon" | "evening" | "flexible") => void;
  nextStep: () => void;
  prevStep: () => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
}

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      currentStep: 0,
      userName: "",
      studyGoal: "",
      preferredTime: "flexible",

      setUserName: (name) => set({ userName: name }),
      setStudyGoal: (goal) => set({ studyGoal: goal }),
      setPreferredTime: (time) => set({ preferredTime: time }),

      nextStep: () => {
        set((state) => ({ currentStep: state.currentStep + 1 }));
      },

      prevStep: () => {
        set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) }));
      },

      completeOnboarding: () => {
        set({ hasCompletedOnboarding: true });
      },

      resetOnboarding: () => {
        set({
          hasCompletedOnboarding: false,
          currentStep: 0,
          userName: "",
          studyGoal: "",
          preferredTime: "flexible",
        });
      },
    }),
    {
      name: "dost-onboarding",
    }
  )
);
