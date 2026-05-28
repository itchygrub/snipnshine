import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { UserCircle } from "lucide-react"

type SpecialistService = {
  service: {
    id: string
    name: string
    durationMinutes: number
    price: number
  }
}

type Specialist = {
  id: string
  name: string
  bio: string | null
  photoUrl: string | null
  services: SpecialistService[]
}

interface SpecialistSectionProps {
  specialists: Specialist[]
}

export function SpecialistSection({ specialists }: SpecialistSectionProps) {
  if (specialists.length === 0) {
    return (
      <section className="mt-16 py-16 px-6 bg-violet-50 rounded-xl">
        <h2 className="text-2xl font-semibold text-center mb-8">
          Meet Our Specialists
        </h2>
        <p className="text-center text-muted-foreground">
          Our specialists will be listed here soon.
        </p>
      </section>
    )
  }

  return (
    <section className="mt-16 py-16 px-6 bg-violet-50 rounded-xl">
      <h2 className="text-2xl font-semibold text-center mb-8">
        Meet Our Specialists
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {specialists.map((specialist) => (
          <Card key={specialist.id}>
            <CardHeader className="flex flex-row items-center gap-4">
              <Avatar size="lg">
                {specialist.photoUrl ? (
                  <AvatarImage src={specialist.photoUrl} alt={specialist.name} />
                ) : null}
                <AvatarFallback>
                  <UserCircle className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>
              <CardTitle className="text-lg font-semibold">
                {specialist.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {specialist.bio && (
                <p className="text-sm text-muted-foreground mb-3">
                  {specialist.bio}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {specialist.services.map((ss) => (
                  <Badge key={ss.service.id} variant="secondary">
                    {ss.service.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
