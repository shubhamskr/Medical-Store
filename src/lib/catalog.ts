import { prisma } from "@/lib/prisma";
import { SERVICES } from "@/lib/constants";

export type CatalogServiceItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  basePrice: number;
  priceUnit: string;
  imageUrl: string | null;
};

export type ConstructionMaterialItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  unitPrice: number;
  unit: string;
  imageUrl: string;
};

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

export async function getActiveServiceCatalog(): Promise<CatalogServiceItem[]> {
  try {
    const rows = await prisma.serviceCatalog.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length > 0) return rows;
  } catch (error) {
    console.error("service catalog fetch error:", error);
  }

  return SERVICES.map((service, index) => ({
    id: service.slug,
    slug: service.slug,
    name: service.name,
    description: service.description,
    basePrice: DEFAULT_SERVICE_PRICES[service.slug] ?? 499,
    priceUnit: "starting price per visit",
    imageUrl: null,
  })).sort((a, b) => {
    const ai = SERVICES.findIndex((s) => s.slug === a.slug);
    const bi = SERVICES.findIndex((s) => s.slug === b.slug);
    return ai - bi;
  });
}

export async function getActiveConstructionMaterials(): Promise<ConstructionMaterialItem[]> {
  try {
    return await prisma.constructionMaterial.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch (error) {
    console.error("construction materials fetch error:", error);
    return [];
  }
}

export async function getServiceBySlug(slug: string) {
  try {
    const row = await prisma.serviceCatalog.findFirst({ where: { slug, active: true } });
    if (row) return row;
  } catch (error) {
    console.error("service by slug error:", error);
  }

  const fallback = SERVICES.find((s) => s.slug === slug);
  if (!fallback) return null;

  return {
    id: fallback.slug,
    slug: fallback.slug,
    name: fallback.name,
    description: fallback.description,
    basePrice: DEFAULT_SERVICE_PRICES[fallback.slug] ?? 499,
    priceUnit: "starting price per visit",
    imageUrl: null,
    active: true,
    sortOrder: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function getMaterialBySlug(slug: string) {
  try {
    return await prisma.constructionMaterial.findFirst({ where: { slug, active: true } });
  } catch (error) {
    console.error("material by slug error:", error);
    return null;
  }
}
