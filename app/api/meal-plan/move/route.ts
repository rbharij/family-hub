import { NextResponse } from "next/server"
import { moveMeal, getServerSupabase } from "@/lib/meal-planner-server"
import type { SlotKey } from "@/lib/meal-planner"

export const maxDuration = 90
export const dynamic = "force-dynamic"

const SLOTS: SlotKey[] = ["dinner", "lunch", "lunchbox", "car_dinner"]
const DATE = /^\d{4}-\d{2}-\d{2}$/

/** Move a meal to another day in the same week (swapping with whatever is there). */
export async function POST(req: Request) {
  try {
    const body = await req.json() as { weekStart?: string; slot?: SlotKey; from?: string; to?: string; origin?: "planner" | "calendar" }
    if (!body.weekStart || !body.slot || !SLOTS.includes(body.slot) || !body.from || !body.to || !DATE.test(body.from) || !DATE.test(body.to)) {
      return NextResponse.json({ error: "weekStart, slot, from and to are required" }, { status: 400 })
    }
    const { row, changed } = await moveMeal(
      getServerSupabase(), body.weekStart, body.slot, body.from, body.to, body.origin === "calendar" ? "calendar" : "planner",
    )
    return NextResponse.json({ plan: row, changed })
  } catch (err) {
    console.error("[meal-plan/move]", err)
    return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't move that meal" }, { status: 500 })
  }
}
