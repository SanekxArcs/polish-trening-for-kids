import type { Topic } from "@/content";
import { cn } from "@/lib/utils";

export function TopicBadge({ topic, className }: { topic: Topic; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-14 shrink-0 place-items-center rounded-2xl text-lg font-extrabold",
        className,
      )}
      style={{ background: `var(--topic-${topic.id})` }}
    >
      {topic.badge}
    </span>
  );
}
