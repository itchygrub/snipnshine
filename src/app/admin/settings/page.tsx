import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { updateBusinessHours } from "@/actions/business-hours"

const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const hours = await prisma.businessHours.findMany({
    orderBy: { day: "asc" },
  })

  return (
    <div>
      <h1 className="text-2xl font-semibold">Business Hours</h1>
      <p className="mt-1 text-sm text-slate-500">
        Configure your salon&apos;s operating hours
      </p>

      <form action={updateBusinessHours} className="mt-6 space-y-4">
        {dayNames.map((dayName, index) => {
          const dayHours = hours.find((h) => h.day === index)
          const isClosed = dayHours?.isClosed ?? (index === 0) // Sunday closed by default

          return (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <span>{dayName}</span>
                  <label className="flex items-center gap-2 text-sm font-normal text-slate-500">
                    <input
                      type="checkbox"
                      name={`day-${index}-isClosed`}
                      defaultChecked={isClosed}
                      className="rounded"
                    />
                    Closed
                  </label>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="text-sm text-slate-500">Open</label>
                    <input
                      type="time"
                      name={`day-${index}-open`}
                      defaultValue={dayHours?.open ?? "09:00"}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-slate-500">Close</label>
                    <input
                      type="time"
                      name={`day-${index}-close`}
                      defaultValue={dayHours?.close ?? "17:00"}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}

        <Button type="submit" className="bg-violet-600 hover:bg-violet-700">
          Save Changes
        </Button>
      </form>
    </div>
  )
}