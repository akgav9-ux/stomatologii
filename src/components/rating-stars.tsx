import { Star } from "lucide-react";

export default function RatingStars({
  rating,
  className = "h-3.5 w-3.5",
}: {
  rating: number;
  className?: string;
}) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Рейтинг ${rating}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${className} ${i <= full ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
        />
      ))}
    </span>
  );
}
