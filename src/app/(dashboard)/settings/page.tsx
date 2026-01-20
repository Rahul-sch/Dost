"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useSettingsStore } from "@/stores/settingsStore";
import { useChatStore } from "@/stores/chatStore";
import { usePlanStore } from "@/stores/planStore";
import { useMaterialStore } from "@/stores/materialStore";
import { useQuizStore } from "@/stores/quizStore";
import { useStatsStore } from "@/stores/statsStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useGoalStore } from "@/stores/goalStore";
import { useDemoAuth } from "@/hooks/useAuth";
import { ExportModal } from "@/components/export/ExportModal";

export default function SettingsPage() {
  const [showExportModal, setShowExportModal] = useState(false);
  const { user } = useDemoAuth();
  const { settings, updateSettings, resetSettings } = useSettingsStore();

  const clearAllConversations = useChatStore((state) => state.clearAllConversations);
  const conversationCount = useChatStore((state) => state.conversations.length);

  const planCount = usePlanStore((state) => state.plans.length);
  const materialCount = useMaterialStore((state) => state.materials.length);
  const quizCount = useQuizStore((state) => state.quizzes.length);
  const statsCount = useStatsStore((state) => state.dailyStats.length);

  const notificationSettings = useNotificationStore((state) => state.settings);
  const updateNotificationSettings = useNotificationStore((state) => state.updateSettings);
  const requestPermission = useNotificationStore((state) => state.requestPermission);
  const hasPermission = useNotificationStore((state) => state.hasPermission);

  const dailyMinutesGoal = useGoalStore((state) => state.dailyMinutesGoal);
  const weeklySessionsGoal = useGoalStore((state) => state.weeklySessionsGoal);
  const setDailyMinutesGoal = useGoalStore((state) => state.setDailyMinutesGoal);
  const setWeeklySessionsGoal = useGoalStore((state) => state.setWeeklySessionsGoal);

  const handleClearChats = () => {
    if (confirm("Delete all chat conversations? This cannot be undone.")) {
      clearAllConversations();
    }
  };

  const handleResetAll = () => {
    if (confirm("Reset ALL data including plans, materials, and chats? This cannot be undone.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Customize your DOST experience
        </p>
      </div>

      <div className="space-y-6">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Profile</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Display Name</Label>
              <Input
                id="name"
                value={user?.name || ""}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={user?.email || ""}
                disabled
                className="bg-muted"
              />
            </div>
          </CardContent>
        </Card>

        {/* Study Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Study Goals</CardTitle>
            <CardDescription>
              Set your daily and weekly targets
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Daily Study Goal: {dailyMinutesGoal} minutes</Label>
              <Slider
                value={[dailyMinutesGoal]}
                onValueChange={([v]) => setDailyMinutesGoal(v)}
                min={15}
                max={180}
                step={15}
              />
              <p className="text-xs text-muted-foreground">
                {Math.floor(dailyMinutesGoal / 60)}h {dailyMinutesGoal % 60}m per day
              </p>
            </div>

            <div className="space-y-2">
              <Label>Weekly Sessions Goal: {weeklySessionsGoal} sessions</Label>
              <Slider
                value={[weeklySessionsGoal]}
                onValueChange={([v]) => setWeeklySessionsGoal(v)}
                min={1}
                max={14}
                step={1}
              />
            </div>
          </CardContent>
        </Card>

        {/* AI Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Settings</CardTitle>
            <CardDescription>
              Configure how DOST responds to you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>AI Provider</Label>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { value: "auto", label: "Auto", desc: "Use available" },
                  { value: "anthropic", label: "Claude", desc: "Best quality" },
                  { value: "groq", label: "Groq", desc: "Faster" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      updateSettings({
                        preferredProvider: option.value as "auto" | "anthropic" | "groq",
                      })
                    }
                    className={`p-3 rounded-lg border-2 text-left transition-colors ${
                      settings.preferredProvider === option.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="font-medium text-sm">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Response Style</Label>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { value: "concise", label: "Concise", desc: "Short & sweet" },
                  { value: "balanced", label: "Balanced", desc: "Just right" },
                  { value: "detailed", label: "Detailed", desc: "In-depth" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      updateSettings({
                        responseLength: option.value as "concise" | "balanced" | "detailed",
                      })
                    }
                    className={`p-3 rounded-lg border-2 text-left transition-colors ${
                      settings.responseLength === option.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="font-medium text-sm">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pomodoro Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Timer Settings</CardTitle>
            <CardDescription>
              Customize your Pomodoro timer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Study Session: {settings.pomodoroLength} min</Label>
              <Slider
                value={[settings.pomodoroLength]}
                onValueChange={([v]) => updateSettings({ pomodoroLength: v })}
                min={15}
                max={60}
                step={5}
              />
            </div>

            <div className="space-y-2">
              <Label>Short Break: {settings.shortBreakLength} min</Label>
              <Slider
                value={[settings.shortBreakLength]}
                onValueChange={([v]) => updateSettings({ shortBreakLength: v })}
                min={3}
                max={15}
                step={1}
              />
            </div>

            <div className="space-y-2">
              <Label>Long Break: {settings.longBreakLength} min</Label>
              <Slider
                value={[settings.longBreakLength]}
                onValueChange={([v]) => updateSettings({ longBreakLength: v })}
                min={10}
                max={30}
                step={5}
              />
            </div>

            <div className="space-y-2">
              <Label>
                Sessions before long break: {settings.pomodorosBeforeLongBreak}
              </Label>
              <Slider
                value={[settings.pomodorosBeforeLongBreak]}
                onValueChange={([v]) =>
                  updateSettings({ pomodorosBeforeLongBreak: v })
                }
                min={2}
                max={6}
                step={1}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Notifications & Reminders</CardTitle>
            <CardDescription>
              Control when DOST reaches out to you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!hasPermission && (
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm mb-2">Enable browser notifications to get study reminders</p>
                <Button size="sm" onClick={requestPermission}>
                  Enable Notifications
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <Label>Study Reminders</Label>
                <p className="text-xs text-muted-foreground">
                  Get daily reminders to study
                </p>
              </div>
              <input
                type="checkbox"
                checked={notificationSettings.enableReminders}
                onChange={(e) =>
                  updateNotificationSettings({ enableReminders: e.target.checked })
                }
                className="h-5 w-5 rounded"
              />
            </div>

            {notificationSettings.enableReminders && (
              <div className="space-y-2 pl-4 border-l-2">
                <Label>Reminder Time</Label>
                <Input
                  type="time"
                  value={notificationSettings.studyReminderTime}
                  onChange={(e) =>
                    updateNotificationSettings({ studyReminderTime: e.target.value })
                  }
                  className="w-32"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <Label>Streak Warnings</Label>
                <p className="text-xs text-muted-foreground">
                  Remind me if my streak is at risk
                </p>
              </div>
              <input
                type="checkbox"
                checked={notificationSettings.enableStreakReminders}
                onChange={(e) =>
                  updateNotificationSettings({ enableStreakReminders: e.target.checked })
                }
                className="h-5 w-5 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Flashcard Reminders</Label>
                <p className="text-xs text-muted-foreground">
                  Notify when cards are due for review
                </p>
              </div>
              <input
                type="checkbox"
                checked={notificationSettings.enableFlashcardReminders}
                onChange={(e) =>
                  updateNotificationSettings({ enableFlashcardReminders: e.target.checked })
                }
                className="h-5 w-5 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Daily Check-ins</Label>
                <p className="text-xs text-muted-foreground">
                  Show study buddy messages
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableCheckIns}
                onChange={(e) =>
                  updateSettings({ enableCheckIns: e.target.checked })
                }
                className="h-5 w-5 rounded"
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Data Management</CardTitle>
            <CardDescription>
              Manage your stored data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium text-sm">Chat History</p>
                <p className="text-xs text-muted-foreground">
                  {conversationCount} conversation{conversationCount !== 1 ? "s" : ""}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleClearChats}>
                Clear All
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium text-sm">Study Plans</p>
                <p className="text-xs text-muted-foreground">
                  {planCount} plan{planCount !== 1 ? "s" : ""}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                Manage in Plans
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium text-sm">Study Materials</p>
                <p className="text-xs text-muted-foreground">
                  {materialCount} file{materialCount !== 1 ? "s" : ""}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                Manage in Materials
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Export Data */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Export & Backup</CardTitle>
            <CardDescription>
              Export your data to Notion or create a backup
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium text-sm">Export to Notion</p>
                <p className="text-xs text-muted-foreground">
                  Download markdown files for Notion import
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowExportModal(true)}>
                <span className="mr-2">📤</span>
                Export
              </Button>
            </div>
            <div className="text-xs text-muted-foreground">
              Your export will include: {planCount} plan{planCount !== 1 ? "s" : ""}, {quizCount} quiz{quizCount !== 1 ? "zes" : ""}, {statsCount} days of stats
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-lg text-red-600">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Reset Settings</p>
                <p className="text-xs text-muted-foreground">
                  Restore defaults
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={resetSettings}>
                Reset
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm text-red-600">Delete All Data</p>
                <p className="text-xs text-muted-foreground">
                  Remove everything
                </p>
              </div>
              <Button variant="destructive" size="sm" onClick={handleResetAll}>
                Delete All
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">About DOST</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              DOST (Digital Open Study Tutor) is an AI-powered study companion
              using the Socratic method. Version 0.1.0
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Export Modal */}
      <ExportModal isOpen={showExportModal} onClose={() => setShowExportModal(false)} />
    </div>
  );
}
