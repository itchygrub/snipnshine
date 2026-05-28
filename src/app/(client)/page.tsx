import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Scissors, Palette, Sparkles, Droplets } from "lucide-react"

const services = [
  {
    name: "Haircut",
    description: "Precision cuts tailored to your style",
    price: "From $35",
    icon: Scissors,
  },
  {
    name: "Color",
    description: "Full color and highlights to refresh your look",
    price: "From $85",
    icon: Palette,
  },
  {
    name: "Highlights",
    description: "Dimensional color for a natural or bold effect",
    price: "From $75",
    icon: Sparkles,
  },
  {
    name: "Treatment",
    description: "Deep conditioning and repair for healthy hair",
    price: "From $40",
    icon: Droplets,
  },
]

export default function HomePage() {
  return (
    <>
      {/* Hero section */}
      <section className="bg-gradient-to-r from-violet-600 to-violet-800 py-24 px-6 text-white">
        <div className="mx-auto max-w-7xl text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Book Your Appointment
          </h1>
          <p className="mt-4 text-lg text-violet-100">
            Professional hair care, conveniently scheduled online
          </p>
          <Button
            render={<Link href="/book" />}
            className="mt-8 bg-white text-violet-600 hover:bg-violet-50"
          >
            Book Now
          </Button>
        </div>
      </section>

      {/* Services preview section */}
      <section id="services" className="py-16 px-6">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-semibold text-center">Our Services</h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <Card key={service.name}>
                <CardHeader>
                  <service.icon className="h-8 w-8 text-violet-600" />
                  <CardTitle className="mt-2">{service.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-500">
                    {service.description}
                  </p>
                  <p className="mt-2 text-sm font-medium text-violet-600">
                    {service.price}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button
              render={<Link href="/services" />}
              variant="outline"
              className="border-violet-600 text-violet-600 hover:bg-violet-50"
            >
              View All Services
            </Button>
          </div>
        </div>
      </section>

      {/* Gallery preview section */}
      <section id="gallery" className="bg-violet-50 py-16 px-6">
        <div className="mx-auto max-w-7xl text-center">
          <h2 className="text-2xl font-semibold">Our Work</h2>
          <p className="mt-4 text-slate-500">Gallery coming soon</p>
        </div>
      </section>

      {/* Reviews preview section */}
      <section id="reviews" className="py-16 px-6">
        <div className="mx-auto max-w-7xl text-center">
          <h2 className="text-2xl font-semibold">What Clients Say</h2>
          <p className="mt-4 text-slate-500">Reviews coming soon</p>
        </div>
      </section>
    </>
  )
}