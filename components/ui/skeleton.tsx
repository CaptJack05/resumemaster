import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "line" | "circle" | "card" | "text";
  lines?: number;
}

export function Skeleton({ className, variant = "line", lines = 1, ...props }: SkeletonProps) {
  if (variant === "text") {
    return (
      <div className="space-y-2" {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "skeleton h-4",
              i === lines - 1 && lines > 1 && "w-3/4",
            )}
          />
        ))}
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        className={cn("card animate-pulse space-y-3", className)}
        {...props}
      >
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-4/5" />
      </div>
    );
  }

  if (variant === "circle") {
    return (
      <div
        className={cn("skeleton aspect-square rounded-full", className)}
        {...props}
      />
    );
  }

  return <div className={cn("skeleton h-4", className)} {...props} />;
}
