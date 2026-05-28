import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4">
      <h1 className="text-4xl font-bold text-slate-900">snipNshine</h1>
      <p className="mt-4 text-lg text-slate-500">
        Professional hair care, conveniently scheduled online
      </p>
      <Button className="mt-8 bg-violet-600 hover:bg-violet-700">
        Book Now
      </Button>
    </div>
  )
}
