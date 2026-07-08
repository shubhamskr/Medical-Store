import { prisma } from "@/lib/prisma";
import { SERVICES } from "@/lib/constants";

export type ServiceRatingSummary = {
  slug: string;
  name: string;
  description: string;
  averageRating: number | null;
  reviewCount: number;
};

export async function getServiceRatingSummaries(): Promise<ServiceRatingSummary[]> {
  const ratingMap = new Map<string, { average: number; count: number }>();

  try {
    const aggregated = await prisma.serviceOrder.groupBy({
      by: ["serviceSlug"],
      where: {
        status: "COMPLETED",
        rating: { not: null },
      },
      _avg: { rating: true },
      _count: { rating: true },
    });

    for (const row of aggregated) {
      if (row._avg.rating !== null) {
        ratingMap.set(row.serviceSlug, {
          average: row._avg.rating,
          count: row._count.rating,
        });
      }
    }
  } catch (error) {
    console.error("service ratings error:", error);
  }

  const summaries = SERVICES.map((service) => {
    const stats = ratingMap.get(service.slug);
    return {
      slug: service.slug,
      name: service.name,
      description: service.description,
      averageRating: stats?.average ?? null,
      reviewCount: stats?.count ?? 0,
    };
  });

  return summaries.sort((a, b) => {
    if (a.averageRating === null && b.averageRating === null) {
      return a.name.localeCompare(b.name);
    }
    if (a.averageRating === null) return 1;
    if (b.averageRating === null) return -1;
    if (b.averageRating !== a.averageRating) return b.averageRating - a.averageRating;
    return b.reviewCount - a.reviewCount;
  });
}
