"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, DollarSign } from "lucide-react"
import Link from "next/link"

type Service = {
  id: string
  name: string
  description: string | null
  durationMinutes: number
  price: number
  isActive: boolean
  categoryId: string
}

type Category = {
  id: string
  name: string
  description: string | null
  sortOrder: number
  services: Service[]
}

interface ServiceCatalogProps {
  categories: Category[]
}

export function ServiceCatalog({ categories }: ServiceCatalogProps) {
  // If no categories, show empty state
  if (categories.length === 0) {
    return (
      <div className="py-16 px-6 text-center">
        <p className="text-muted-foreground">
          No services available yet. Check back soon!
        </p>
      </div>
    )
  }

  const defaultTab = categories[0].id

  return (
    <section className="py-16 px-6">
      <Tabs defaultValue={defaultTab} className="w-full">
        <div className="flex justify-center mb-8">
          <TabsList>
            {categories.map((category) => (
              <TabsTrigger key={category.id} value={category.id}>
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {categories.map((category) => (
          <TabsContent key={category.id} value={category.id}>
            {category.services.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No services available in this category yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.services.map((service) => (
                  <Card key={service.id}>
                    <CardHeader>
                      <CardTitle>{service.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {service.description && (
                        <p className="text-sm text-muted-foreground mb-4">
                          {service.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mb-4">
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {service.durationMinutes} min
                        </Badge>
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          ${service.price}
                        </Badge>
                      </div>
                      <Button
                        render={<Link href={`/book?service=${service.id}`} />}
                        className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                      >
                        Book Now
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
