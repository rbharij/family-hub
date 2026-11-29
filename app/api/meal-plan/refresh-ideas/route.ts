import { NextResponse } from "next/server"
import { refreshIdeas, getServerSupabase } from "@/lib/meal-planner-server"

export const maxDuration = 120
export const dynamic = "force-dynamic"

/** New options for every unlocked meal in the week; the chosen meals stay as they are. */
export async function POST(req: Request) {
  try {
    const body = await req.json() as { weekStart?: string }
    if (!body.weekStart || !/^\d{4}-\d{2}-\d{2}$/.test(body.weekStart)) {
      return NextResponse.json({ error: "weekStart (YYYY-MM-DD) is required" }, { status: 400 })
    }
    const plan = await refreshIdeas(getServerSupabase(), body.weekStart)
    return NextResponse.json({ plan })
  } catch (err) {
    console.error("[meal-plan/refresh-ideas]", err)
    return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't refresh the ideas" }, { status: 500 })
  }
}
