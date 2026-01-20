"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { CheckinBanner } from "@/components/checkin/CheckinBanner";
import { ShortcutsProvider } from "@/components/shortcuts/ShortcutsProvider";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { Toaster } from "@/components/ui/toaster";
import { useDemoAuth } from "@/hooks/useAuth";
import { useOnboardingStore } from "@/stores/onboardingStore";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useDemoAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const hasCompletedOnboarding = useOnboardingStore((state) => state.hasCompletedOnboarding);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isLoading && !user) {
      router.push("/login");
    }
  }, [mounted, isLoading, user, router]);

  // Show loading state
  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2">
          <span className="text-2xl animate-bounce">🎓</span>
          <span className="text-lg">Loading DOST...</span>
        </div>
      </div>
    );
  }

  // If no user after loading, don't render (redirect will happen)
  if (!user) {
    return null;
  }

  // Show onboarding for new users
  if (!hasCompletedOnboarding) {
    return <OnboardingFlow />;
  }

  return (
    <ShortcutsProvider>
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="pl-64">
          <CheckinBanner />
          <div className="min-h-screen">
            {children}
          </div>
        </main>
        <Toaster />
      </div>
    </ShortcutsProvider>
  );
}
