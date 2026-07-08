import { PrismaClient } from "@prisma/client";
import { SERVICES } from "../src/lib/constants";

const prisma = new PrismaClient();

const DEFAULT_SERVICE_PRICES: Record<string, number> = {
  electrician: 499,
  plumber: 449,
  "home-builder": 999,
  "house-plumber": 799,
  "tile-worker": 549,
  painter: 399,
  "putty-worker": 449,
  "marble-installer": 699,
};

const MATERIALS = [
  {
    slug: "gitti",
    name: "Coarse Aggregate (Gitti)",
    description:
      "IS-grade coarse aggregate for foundations, sub-base layers, and concrete mixing. Clean, graded stone chips suitable for RCC and general civil work.",
    unitPrice: 850,
    unit: "per ton",
    imageUrl: "/catalog/gitti.svg",
    sortOrder: 1,
  },
  {
    slug: "balu",
    name: "Fine Aggregate (Balu / Sand)",
    description:
      "Washed fine aggregate for plastering, masonry mortar, and concrete applications. Consistent grading for professional site finishing.",
    unitPrice: 650,
    unit: "per ton",
    imageUrl: "/catalog/balu.svg",
    sortOrder: 2,
  },
  {
    slug: "mitti",
    name: "Fill Soil (Mitti)",
    description:
      "Quality engineered fill soil for site levelling, backfilling, and ground preparation before structural construction begins.",
    unitPrice: 350,
    unit: "per ton",
    imageUrl: "/catalog/mitti.svg",
    sortOrder: 3,
  },
  {
    slug: "rubble",
    name: "Hardcore Rubble (Malba)",
    description:
      "Hardcore rubble for base filling, compaction layers, and structural groundwork. Ideal for load-bearing sub-base requirements.",
    unitPrice: 450,
    unit: "per ton",
    imageUrl: "/catalog/rubble.svg",
    sortOrder: 4,
  },
  {
    slug: "bricks",
    name: "Clay Bricks (Itta)",
    description:
      "Standard first-class construction bricks for wall masonry and residential building work. Consistent dimensions and compressive strength.",
    unitPrice: 4200,
    unit: "per 1000 bricks",
    imageUrl: "/catalog/bricks.svg",
    sortOrder: 5,
  },
  {
    slug: "cement",
    name: "Cement (Building Cement / Bori)",
    description:
      "Standard building cement bags (bori) for house construction — concrete, plastering, and masonry. Choose your preferred brand: JSW, JK, ACC Super, ACC Plain, or Ultratech.",
    unitPrice: 380,
    unit: "per bag",
    imageUrl: "/catalog/cement.svg",
    sortOrder: 6,
  },
  {
    slug: "charcoal",
    name: "Steel & Iron (Saria / TMT Bars)",
    description:
      "TMT steel bars and iron reinforcement (saria) for RCC foundations, columns, beams, slabs, and structural construction on site.",
    unitPrice: 1200,
    unit: "per quintal",
    imageUrl: "/catalog/charcoal.svg",
    sortOrder: 7,
  },
];

async function main() {
  for (const [index, service] of SERVICES.entries()) {
    await prisma.serviceCatalog.upsert({
      where: { slug: service.slug },
      update: {
        name: service.name,
        description: service.description,
        basePrice: DEFAULT_SERVICE_PRICES[service.slug] ?? 499,
        priceUnit: "starting price per visit",
        sortOrder: index + 1,
        active: true,
      },
      create: {
        slug: service.slug,
        name: service.name,
        description: service.description,
        basePrice: DEFAULT_SERVICE_PRICES[service.slug] ?? 499,
        priceUnit: "starting price per visit",
        sortOrder: index + 1,
        active: true,
      },
    });
  }

  for (const material of MATERIALS) {
    await prisma.constructionMaterial.upsert({
      where: { slug: material.slug },
      update: material,
      create: material,
    });
  }

  console.log("Nestro catalog seeded — services and construction materials ready.");
  console.log("Admin login: 9876543210 (Development OTP: 123456)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
