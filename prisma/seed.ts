import { PrismaClient } from "@prisma/client"
import bcryptjs from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Create admin user (single admin per D-02) — upsert on unique email
  const hashedPassword = await bcryptjs.hash("admin123", 12)
  const admin = await prisma.user.upsert({
    where: { email: "admin@snipnshine.hair" },
    update: {},
    create: {
      email: "admin@snipnshine.hair",
      name: "Salon Owner",
      password: hashedPassword,
    },
  })

  // Create the owner as a specialist (D-09)
  // Use a fixed ID so the upsert is idempotent across re-runs
  const specialist = await prisma.specialist.upsert({
    where: { id: "specialist-owner" },
    update: {},
    create: {
      id: "specialist-owner",
      name: "Salon Owner",
      bio: "Professional hair stylist with years of experience",
      isActive: true,
      workingHours: {
        tue: { start: "09:00", end: "17:00" },
        wed: { start: "09:00", end: "17:00" },
        thu: { start: "09:00", end: "17:00" },
        fri: { start: "09:00", end: "17:00" },
        sat: { start: "10:00", end: "15:00" },
      },
    },
  })

  // Create service categories — findFirst by name for idempotency
  const haircuts = (await prisma.serviceCategory.findFirst({ where: { name: "Haircuts" } })) ??
    await prisma.serviceCategory.create({
      data: { name: "Haircuts", description: "Professional hair cutting services", sortOrder: 0 },
    })
  const coloring = (await prisma.serviceCategory.findFirst({ where: { name: "Coloring" } })) ??
    await prisma.serviceCategory.create({
      data: { name: "Coloring", description: "Hair coloring and highlights", sortOrder: 1 },
    })
  const treatments = (await prisma.serviceCategory.findFirst({ where: { name: "Treatments" } })) ??
    await prisma.serviceCategory.create({
      data: { name: "Treatments", description: "Hair treatments and conditioning", sortOrder: 2 },
    })

  // Create sample services (D-09: realistic prices) — findFirst by name for idempotency
  const haircutService = (await prisma.service.findFirst({ where: { name: "Women's Haircut" } })) ??
    await prisma.service.create({
      data: { name: "Women's Haircut", durationMinutes: 60, price: 35, categoryId: haircuts.id },
    })
  const mensHaircut = (await prisma.service.findFirst({ where: { name: "Men's Haircut" } })) ??
    await prisma.service.create({
      data: { name: "Men's Haircut", durationMinutes: 30, price: 25, categoryId: haircuts.id },
    })
  const colorService = (await prisma.service.findFirst({ where: { name: "Full Color" } })) ??
    await prisma.service.create({
      data: { name: "Full Color", durationMinutes: 120, price: 85, categoryId: coloring.id },
    })
  const highlightsService = (await prisma.service.findFirst({ where: { name: "Highlights" } })) ??
    await prisma.service.create({
      data: { name: "Highlights", durationMinutes: 90, price: 75, categoryId: coloring.id },
    })
  const deepConditioning = (await prisma.service.findFirst({ where: { name: "Deep Conditioning" } })) ??
    await prisma.service.create({
      data: { name: "Deep Conditioning", durationMinutes: 45, price: 40, categoryId: treatments.id },
    })

  // Assign all services to the specialist — upsert on composite key
  for (const service of [haircutService, mensHaircut, colorService, highlightsService, deepConditioning]) {
    await prisma.specialistService.upsert({
      where: { specialistId_serviceId: { specialistId: specialist.id, serviceId: service.id } },
      update: {},
      create: { specialistId: specialist.id, serviceId: service.id },
    })
  }

  // Create business hours (CAL-02) — upsert on unique day
  const days = [
    { day: 0, open: "00:00", close: "00:00", isClosed: true },       // Sunday - closed
    { day: 1, open: "09:00", close: "17:00", isClosed: false },      // Monday
    { day: 2, open: "09:00", close: "17:00", isClosed: false },      // Tuesday
    { day: 3, open: "09:00", close: "17:00", isClosed: false },      // Wednesday
    { day: 4, open: "09:00", close: "17:00", isClosed: false },      // Thursday
    { day: 5, open: "09:00", close: "17:00", isClosed: false },      // Friday
    { day: 6, open: "10:00", close: "15:00", isClosed: false },      // Saturday
  ]
  for (const { day, open, close, isClosed } of days) {
    await prisma.businessHours.upsert({
      where: { day },
      update: { open, close, isClosed },
      create: { day, open, close, isClosed },
    })
  }

  console.log("Seed data created successfully")
  console.log("Admin login: admin@snipnshine.hair / admin123")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
