import { NextRequest, NextResponse } from "next/server";
import { generateStudyPlan } from "@/lib/scheduler/generatePlan";

// In-memory storage for demo (replace with database later)
const plans: Map<string, unknown> = new Map();
const sessions: Map<string, unknown[]> = new Map();

export async function GET(req: NextRequest) {
  try {
    // Get user ID from session (demo: use query param or default)
    const userId = req.nextUrl.searchParams.get("userId") || "demo-user";

    // Get plans for user
    const userPlans = Array.from(plans.entries())
      .filter(([_, plan]: [string, any]) => plan.userId === userId)
      .map(([id, plan]) => ({ id, ...plan as object }));

    return NextResponse.json({ plans: userPlans });
  } catch (error) {
    console.error("Error fetching plans:", error);
    return NextResponse.json(
      { error: "Failed to fetch plans" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      examDate,
      topics,
      hoursPerDay = 2,
      availableDays = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      userId = "demo-user",
    } = body;

    // Validate required fields
    if (!title || !examDate || !topics || topics.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields: title, examDate, topics" },
        { status: 400 }
      );
    }

    // Generate plan ID
    const planId = `plan-${Date.now()}`;

    // Generate study sessions
    const generatedPlan = generateStudyPlan({
      title,
      examDate: new Date(examDate),
      startDate: new Date(),
      topics: topics.map((t: any, i: number) => ({
        id: `topic-${planId}-${i}`,
        name: t.name,
        confidence: t.confidence || 3,
        estimatedHours: t.estimatedHours,
      })),
      hoursPerDay,
      availableDays,
    });

    // Create plan object
    const plan = {
      userId,
      title,
      examDate,
      status: "active",
      hoursPerDay,
      availableDays,
      topics: topics.map((t: any, i: number) => ({
        id: `topic-${planId}-${i}`,
        name: t.name,
        confidence: t.confidence || 3,
        estimatedHours: t.estimatedHours || (6 - (t.confidence || 3)) * 1.5,
        hoursStudied: 0,
        status: "pending",
      })),
      totalSessionsPlanned: generatedPlan.summary.totalSessions,
      sessionsCompleted: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Store plan
    plans.set(planId, plan);

    // Store sessions
    const planSessions = generatedPlan.sessions.map((s, i) => ({
      id: `session-${planId}-${i}`,
      planId,
      ...s,
      userId,
      scheduledDate: s.scheduledDate.toISOString(),
    }));
    sessions.set(planId, planSessions);

    return NextResponse.json({
      plan: { id: planId, ...plan },
      sessions: planSessions,
      summary: generatedPlan.summary,
    });
  } catch (error) {
    console.error("Error creating plan:", error);
    return NextResponse.json(
      { error: "Failed to create plan" },
      { status: 500 }
    );
  }
}
