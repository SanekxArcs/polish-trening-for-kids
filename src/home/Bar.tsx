import { cn } from "@/lib/utils";

/** A share from 0 to 1. Scaled rather than resized, which is free on a weak GPU. */
export function Bar({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const share = Math.max(0, Math.min(1, value));
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(share * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("block h-3 overflow-hidden rounded-full bg-muted", className)}
    >
      <span
        className="block h-full origin-left rounded-full bg-primary transition-transform duration-300"
        style={{ transform: `scaleX(${share})` }}
      />
    </span>
  );
}
