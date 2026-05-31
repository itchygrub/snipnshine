"use client"

import Image from "next/image"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import type { GalleryItemWithRelations } from "@/components/admin/gallery/gallery-columns"

interface GalleryCarouselProps {
  items: GalleryItemWithRelations[]
}

export function GalleryCarousel({ items }: GalleryCarouselProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <Carousel className="w-full max-w-4xl mx-auto">
      <CarouselContent>
        {items.map((item) => (
          <CarouselItem key={item.id} className="basis-full md:basis-1/2">
            <div className="relative aspect-[3/4] flex gap-2 p-4 bg-white rounded-xl shadow">
              {/* Before Image */}
              <div className="relative flex-1 rounded-lg overflow-hidden bg-slate-100">
                <Image
                  src={item.beforeImageUrl}
                  alt={`${item.title || "Gallery item"} - Before`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
                <span className="absolute top-2 left-2 bg-violet-600/80 text-white text-xs font-medium px-2 py-1 rounded">
                  Before
                </span>
              </div>

              {/* After Image */}
              <div className="relative flex-1 rounded-lg overflow-hidden bg-slate-100">
                <Image
                  src={item.afterImageUrl}
                  alt={`${item.title || "Gallery item"} - After`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
                <span className="absolute top-2 right-2 bg-violet-600/80 text-white text-xs font-medium px-2 py-1 rounded">
                  After
                </span>
              </div>

              {/* Caption */}
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-sm font-medium text-slate-700 truncate">
                  {item.title || "Untitled"}
                </p>
                {(item.service || item.specialist) && (
                  <p className="text-xs text-slate-500 truncate">
                    {[item.service?.name, item.specialist?.name].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="-left-6" />
      <CarouselNext className="-right-6" />
    </Carousel>
  )
}