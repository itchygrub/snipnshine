import { NextResponse } from "next/server"
import { processPendingReminders } from "@/actions/reminders"

export async function GET(request: Request) {
  // Verify cron secret header to prevent unauthorized calls
  const cronSecret = request.headers.get("X-Cron-Secret")

  if (!cronSecret || cronSecret !== process.env.CRON_SECRET) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const result = await processPendingReminders()

    return NextResponse.json(
      {
        processed: result.processed,
        errors: result.errors,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    )
  } catch (error) {
    console.error("Cron job failed:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        processed: 0,
        errors: [error instanceof Error ? error.message : "Unknown error"],
      },
      { status: 500 }
    )
  }
}