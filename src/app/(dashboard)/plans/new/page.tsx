"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { usePlanStore } from "@/stores/planStore";

interface Topic {
  id: string;
  name: string;
  confidence: number;
}

const DAYS_OF_WEEK = [
  { id: "mon", label: "Mon" },
  { id: "tue", label: "Tue" },
  { id: "wed", label: "Wed" },
  { id: "thu", label: "Thu" },
  { id: "fri", label: "Fri" },
  { id: "sat", label: "Sat" },
  { id: "sun", label: "Sun" },
];

export default function NewPlanPage() {
  const router = useRouter();
  const createPlan = usePlanStore((state) => state.createPlan);

  const [title, setTitle] = useState("");
  const [examDate, setExamDate] = useState("");
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [availableDays, setAvailableDays] = useState<string[]>(["mon", "tue", "wed", "thu", "fri"]);
  const [topics, setTopics] = useState<Topic[]>([
    { id: "1", name: "", confidence: 3 },
  ]);
  const [isCreating, setIsCreating] = useState(false);

  const addTopic = () => {
    setTopics([
      ...topics,
      { id: Date.now().toString(), name: "", confidence: 3 },
    ]);
  };

  const updateTopic = (id: string, field: keyof Topic, value: string | number) => {
    setTopics(
      topics.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    );
  };

  const removeTopic = (id: string) => {
    if (topics.length > 1) {
      setTopics(topics.filter((t) => t.id !== id));
    }
  };

  const toggleDay = (dayId: string) => {
    setAvailableDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((d) => d !== dayId)
        : [...prev, dayId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validTopics = topics.filter((t) => t.name.trim());
    if (validTopics.length === 0) {
      alert("Please add at least one topic");
      return;
    }

    if (availableDays.length === 0) {
      alert("Please select at least one available day");
      return;
    }

    setIsCreating(true);

    try {
      const plan = createPlan({
        title,
        examDate: new Date(examDate),
        topics: validTopics.map((t) => ({
          name: t.name,
          confidence: t.confidence,
        })),
        hoursPerDay,
        availableDays,
      });

      router.push(`/plans/${plan.id}`);
    } catch (error) {
      console.error("Failed to create plan:", error);
      alert("Failed to create plan. Please try again.");
      setIsCreating(false);
    }
  };

  const confidenceLabels = [
    "No idea",
    "Very shaky",
    "Somewhat okay",
    "Pretty good",
    "Very confident",
  ];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Create Study Plan</h1>
        <p className="text-muted-foreground">
          Set up a personalized study schedule for your exam
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Exam Details</CardTitle>
            <CardDescription>
              What are you studying for?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Plan Name</Label>
              <Input
                id="title"
                placeholder="e.g., Calculus Final Exam"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="examDate">Exam Date</Label>
              <Input
                id="examDate"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Hours Available Per Day: {hoursPerDay}h</Label>
              <Slider
                value={[hoursPerDay]}
                onValueChange={([v]) => setHoursPerDay(v)}
                min={0.5}
                max={6}
                step={0.5}
              />
              <p className="text-xs text-muted-foreground">
                Be realistic - it's better to underestimate
              </p>
            </div>
            <div className="space-y-2">
              <Label>Available Days</Label>
              <div className="flex gap-2 flex-wrap">
                {DAYS_OF_WEEK.map((day) => (
                  <Button
                    key={day.id}
                    type="button"
                    variant={availableDays.includes(day.id) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleDay(day.id)}
                  >
                    {day.label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Select the days you can study
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Topics */}
        <Card>
          <CardHeader>
            <CardTitle>Topics to Study</CardTitle>
            <CardDescription>
              List the topics and rate your current confidence (1-5)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topics.map((topic, index) => (
              <div key={topic.id} className="space-y-2 p-4 bg-muted/50 rounded-lg">
                <div className="flex gap-2">
                  <Input
                    placeholder={`Topic ${index + 1}`}
                    value={topic.name}
                    onChange={(e) => updateTopic(topic.id, "name", e.target.value)}
                  />
                  {topics.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTopic(topic.id)}
                    >
                      ×
                    </Button>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Confidence: {confidenceLabels[topic.confidence - 1]}</span>
                    <span className="text-muted-foreground">{topic.confidence}/5</span>
                  </div>
                  <Slider
                    value={[topic.confidence]}
                    onValueChange={([v]) => updateTopic(topic.id, "confidence", v)}
                    min={1}
                    max={5}
                    step={1}
                  />
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={addTopic} className="w-full">
              + Add Topic
            </Button>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isCreating}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={isCreating}>
            {isCreating ? "Generating..." : "Generate Study Plan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
