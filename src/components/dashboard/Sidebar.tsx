"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { useDemoAuth } from "@/hooks/useAuth";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const navItems = [
  {
    title: "Home",
    href: "/",
    icon: "🏠",
    description: "Dashboard",
  },
  {
    title: "Chat",
    href: "/chat",
    icon: "💬",
    description: "Talk with DOST",
  },
  {
    title: "Study Plans",
    href: "/plans",
    icon: "📅",
    description: "Your study schedules",
  },
  {
    title: "Timer",
    href: "/timer",
    icon: "🍅",
    description: "Pomodoro focus",
  },
  {
    title: "Materials",
    href: "/materials",
    icon: "📚",
    description: "Uploaded content",
  },
  {
    title: "Flashcards",
    href: "/flashcards",
    icon: "📇",
    description: "Spaced repetition",
  },
  {
    title: "Quizzes",
    href: "/quiz",
    icon: "📝",
    description: "Test yourself",
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: "📊",
    description: "Track progress",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: "⚙️",
    description: "Preferences",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, signOut } = useDemoAuth();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b px-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎓</span>
            <span className="text-xl font-bold">DOST</span>
          </div>
          <NotificationBell />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className="text-lg">{item.icon}</span>
                <div>
                  <div className="font-medium">{item.title}</div>
                  <div className="text-xs opacity-70">{item.description}</div>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="border-t p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg">
                {user?.name?.charAt(0).toUpperCase() || "?"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.name || "Guest"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.email || "Not signed in"}
              </p>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                signOut();
                window.location.href = "/";
              }}
            >
              Sign out
            </Button>
            <ThemeToggle />
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Press <kbd className="px-1 py-0.5 bg-muted rounded text-[10px]">?</kbd> for shortcuts
          </p>
        </div>
      </div>
    </aside>
  );
}
