import { ae } from "./ae.ts";
import { caps } from "./caps.ts";
import { chh } from "./chh.ts";
import { nie } from "./nie.ts";
import { ou } from "./ou.ts";
import { pos } from "./pos.ts";
import { rzz } from "./rzz.ts";
import type { Item } from "./types.ts";
import { VOICE } from "./voice-index.ts";

export * from "./types.ts";
export { RULES, ruleById, rulesFor } from "./rules.ts";
export { TOPICS, topicById } from "./topics.ts";

export const ITEMS: readonly Item[] = [...ou, ...rzz, ...chh, ...ae, ...nie, ...caps, ...pos];

const byId = new Map(ITEMS.map((item) => [item.id, item]));

/** Undefined for a word that was removed from the lists after it was practised. */
export function itemById(id: string): Item | undefined {
  return byId.get(id);
}

/** Whether the word was recorded. Add recordings with scripts/generate-voice.py. */
export function hasVoice(word: string): boolean {
  return Object.hasOwn(VOICE, word);
}
