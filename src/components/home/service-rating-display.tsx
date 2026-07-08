import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function ServiceRatingDisplay({
  averageRating,
  reviewCount,
  size = "md",
}: {
  averageRating: number | null;
  reviewCount: number;
  size?: "sm" | "md";
}) {
  if (averageRating === null || reviewCount === 0) {
    return (
      <p className={cn("font-medium text-amber-700", size === "sm" ? "text-xs" : "text-sm")}>
        Available
      </p>
    );
  }

  const starSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const rounded = averageRating.toFixed(1);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              starSize,
              star <= Math.round(averageRating)
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            )}
          />
        ))}
      </div>
      <span className={cn("font-semibold text-amber-800", size === "sm" ? "text-xs" : "text-sm")}>
        {rounded}/5
      </span>
      <span className={cn("text-gray-500", size === "sm" ? "text-xs" : "text-sm")}>
        ({reviewCount} review{reviewCount !== 1 ? "s" : ""})
      </span>
    </div>
  );
}
