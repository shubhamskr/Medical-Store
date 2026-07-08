import { prisma } from "@/lib/prisma";

export type PublicReview = {
  id: string;
  title: string;
  rating: number;
  reviewText: string;
  customerName: string;
  createdAt: Date;
};

export async function getRecentServiceReviews(limit = 6): Promise<PublicReview[]> {
  try {
    const rows = await prisma.serviceOrder.findMany({
      where: {
        status: "COMPLETED",
        rating: { not: null },
        reviewText: { not: null },
      },
      include: {
        customer: { select: { firstName: true, lastName: true } },
      },
      orderBy: { ratedAt: "desc" },
      take: limit,
    });

    return rows.map((row) => ({
      id: row.id,
      title: row.serviceName,
      rating: row.rating!,
      reviewText: row.reviewText!,
      customerName: `${row.customer.firstName} ${row.customer.lastName.charAt(0)}.`,
      createdAt: row.ratedAt ?? row.updatedAt,
    }));
  } catch (error) {
    console.error("service reviews error:", error);
    return [];
  }
}

export async function getRecentMaterialReviews(limit = 6): Promise<PublicReview[]> {
  try {
    const rows = await prisma.materialOrder.findMany({
      where: {
        status: "COMPLETED",
        rating: { not: null },
        reviewText: { not: null },
      },
      include: {
        customer: { select: { firstName: true, lastName: true } },
      },
      orderBy: { ratedAt: "desc" },
      take: limit,
    });

    return rows.map((row) => ({
      id: row.id,
      title: row.materialName,
      rating: row.rating!,
      reviewText: row.reviewText!,
      customerName: `${row.customer.firstName} ${row.customer.lastName.charAt(0)}.`,
      createdAt: row.ratedAt ?? row.updatedAt,
    }));
  } catch (error) {
    console.error("material reviews error:", error);
    return [];
  }
}
