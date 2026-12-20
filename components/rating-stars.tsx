import { Star } from "lucide-react";

export function RatingStars({
  rating,
  size = 14,
  showValue = false,
  reviewCount,
}: {
  rating: number;
  size?: number;
  showValue?: boolean;
  reviewCount?: number;
}) {
  const value = Number(rating || 0);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            style={{ width: size, height: size }}
            className={
              value >= star - 0.25
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-muted-foreground/40"
            }
          />
        ))}
      </span>
      {showValue && (
        <span className="text-xs font-semibold text-foreground">
          {value > 0 ? value.toFixed(1) : "New"}
        </span>
      )}
      {typeof reviewCount === "number" && (
        <span className="text-xs text-muted-foreground">({reviewCount})</span>
      )}
    </span>
  );
}
