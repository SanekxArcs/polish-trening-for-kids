import { ITEMS, type Item, type TopicId } from "@/content";
import type { Settings } from "@/data/settings";

/** The words a round draws from: one topic, or every topic the parent left on. */
export function poolFor(settings: Settings, topic: TopicId | null): Item[] {
  return ITEMS.filter(
    (item) =>
      item.grade <= settings.grade &&
      (topic ? item.topic === topic : settings.topics.includes(item.topic)),
  );
}
