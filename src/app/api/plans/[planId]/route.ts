import { NextRequest, NextResponse } from "next/server";

// Shared in-memory storage (in production, use database)
// This is a simplified demo - in real app, import from a shared store
const plans: Map<string, unknown> = new Map();
const sessions: Map<string, unknown[]> = new Map();

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ planId: string }> }
) {
  try {
    const { planId } = await params;

    const plan = plans.get(planId);
    if (!plan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    const planSessions = sessions.get(planId) || [];

    return NextResponse.json({
      plan: { id: planId, ...plan as object },
      sessions: planSessions,
    });
  } catch (error) {
    console.error("Error fetching plan:", error);
    return NextResponse.json(
      { error: "Failed to fetch plan" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ planId: string }> }
) {
  try {
    const { planId } = await params;
    const body = await req.json();

    const existingPlan = plans.get(planId) as Record<string, unknown> | undefined;
    if (!existingPlan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    // Update plan
    const updatedPlan = {
      ...existingPlan,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    plans.set(planId, updatedPlan);

    return NextResponse.json({
      plan: { id: planId, ...updatedPlan },
    });
  } catch (error) {
    console.error("Error updating plan:", error);
    return NextResponse.json(
      { error: "Failed to update plan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ planId: string }> }
) {
  try {
    const { planId } = await params;

    if (!plans.has(planId)) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    plans.delete(planId);
    sessions.delete(planId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting plan:", error);
    return NextResponse.json(
      { error: "Failed to delete plan" },
      { status: 500 }
    );
  }
}
