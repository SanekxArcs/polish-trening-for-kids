import { useSyncExternalStore } from "react";
import { GRADES, TOPIC_IDS, type Grade, type TopicId } from "@/content";

export interface Settings {
  grade: Grade;
  topics: TopicId[];
  /** Rule hints in Ukrainian next to the Polish ones. */
  ukHints: boolean;
  sound: boolean;
  /** Language of the parent area only. The child's screens are always Polish. */
  parentLang: "pl" | "uk";
}

const KEY = "polish_master_settings";

function defaults(): Settings {
  const lang = typeof navigator === "undefined" ? "pl" : navigator.language.slice(0, 2);
  return {
    grade: 3,
    topics: [...TOPIC_IDS],
    ukHints: false,
    sound: true,
    parentLang: lang === "uk" ? "uk" : "pl",
  };
}

/** Whatever is stored or imported, only values this version knows get through. */
export function cleanSettings(raw: unknown): Settings {
  const base = defaults();
  if (typeof raw !== "object" || raw === null) return base;
  const from = raw as Record<string, unknown>;
  const topics = Array.isArray(from["topics"])
    ? TOPIC_IDS.filter((id) => (from["topics"] as unknown[]).includes(id))
    : [];
  return {
    grade: GRADES.find((grade) => grade === from["grade"]) ?? base.grade,
    // With no topics there would be nothing to play.
    topics: topics.length > 0 ? topics : base.topics,
    ukHints: from["ukHints"] === true,
    sound: from["sound"] !== false,
    parentLang:
      from["parentLang"] === "uk" || from["parentLang"] === "pl"
        ? from["parentLang"]
        : base.parentLang,
  };
}

function read(): Settings {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    return defaults();
  }
}

let current: Settings | null = null;
const listeners = new Set<() => void>();

export function getSettings(): Settings {
  current ??= read();
  return current;
}

export function saveSettings(change: Partial<Settings>): void {
  current = cleanSettings({ ...getSettings(), ...change });
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Private mode: the choice holds until the page is closed.
  }
  for (const listener of listeners) listener();
}

/** For tests, which clear localStorage between cases. */
export function forgetSettings(): void {
  current = null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings);
}
