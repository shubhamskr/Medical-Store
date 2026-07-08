import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { PublicReview } from "@/lib/reviews";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`}
        />
      ))}
    </div>
  );
}

export function HomepageReviewsSection({
  title,
  subtitle,
  reviews,
}: {
  title: string;
  subtitle: string;
  reviews: PublicReview[];
}) {
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <Card key={review.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-gray-900">{review.title}</p>
              <Stars rating={review.rating} />
            </div>
            <p className="mt-2 line-clamp-4 text-sm text-gray-600">{review.reviewText}</p>
            <p className="mt-3 text-xs font-medium text-gray-500">{review.customerName}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
