import type { PrismaClient } from "@prisma/client";

export async function seedSettings(prisma: PrismaClient) {
  await prisma.restaurantSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: "AANGAN Gujarati Restaurant",
      description: "Premium Gujarati food, freshly prepared and delivered with care.",
      logoUrl: "/logo/aangan-logo-emerald-gold.png",
      phone: "+91 90000 00000",
      email: "hello@aangangujaratikitchen.example",
      addressLine: "12 Heritage Lane, Navrangpura",
      city: "Ahmedabad",
      openingHours: "Mon-Sun 8:00 AM - 10:30 PM",
      deliveryEnabled: true,
      pickupEnabled: true,
      taxPercent: 5,
      deliveryFee: 45,
      currency: "INR",
      paymentMethods: ["COD", "SANDBOX_ONLINE"],
    },
  });
}
