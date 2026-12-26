import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GRADES, ITEMS, RULES, TOPICS, ruleById, topicById } from "./index.ts";
import { VOICE } from "./voice-index.ts";

const label = (item: (typeof ITEMS)[number]) => item.id;

const repeated = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i);

describe("content", () => {
  it("has at least 60 items per topic and 20 per grade", () => {
    for (const topic of TOPICS) {
      const items = ITEMS.filter((item) => item.topic === topic.id);
      expect(items.length, topic.id).toBeGreaterThanOrEqual(60);
      for (const grade of GRADES)
        expect(
          items.filter((item) => item.grade === grade).length,
          `${topic.id} grade ${grade}`,
        ).toBeGreaterThanOrEqual(20);
    }
  });

  it("has no duplicate item ids, sentences or rule ids", () => {
    expect(repeated(ITEMS.map(label))).toEqual([]);
    expect(repeated(ITEMS.flatMap((item) => item.sentence ?? []))).toEqual([]);
    expect(repeated(RULES.map((rule) => rule.id))).toEqual([]);
  });

  it("uses every rule, so no rule card describes something never practised", () => {
    const used = new Set(ITEMS.map((item) => item.rule));
    expect(RULES.map((rule) => rule.id).filter((id) => !used.has(id))).toEqual([]);
  });

  describe.each(ITEMS.map((item) => [item.id, item] as const))("%s", (_, item) => {
    it("is sound", () => {
      const rule = ruleById(item.rule);
      expect(rule.topic).toBe(item.topic);
      // A child in grade 2 must not be shown a rule their card does not have.
      expect(rule.grade).toBeLessThanOrEqual(item.grade);

      // Exactly one right answer.
      const options = [item.answer, ...item.wrong];
      expect(item.wrong.length).toBeGreaterThan(0);
      expect(new Set(options).size).toBe(options.length);

      if (item.gap) {
        const { before, after, answer, wrong } = item.gap;
        expect(before + answer + after).toBe(item.word);
        expect(wrong).not.toContain(answer);
        expect(new Set(wrong).size).toBe(wrong.length);
        expect(wrong.map((letters) => before + letters + after)).toEqual(item.wrong);
      }

      if (item.sentence !== null) {
        expect(item.sentence.split("{}")).toHaveLength(2);
        expect(item.sentence).toMatch(/[.!?]$/);
      }
      if (item.context) expect(item.sentence).not.toBeNull();
      if (item.group !== null)
        expect(topicById(item.topic).groups.map((group) => group.id)).toContain(item.group);

      expect(item.note.length).toBeGreaterThan(0);
      const text = [item.word, item.note, item.sentence ?? "", ...item.wrong].join("|");
      expect(text).not.toMatch(/ {2}|^ | $|\[|\]|undefined/);
    });
  });

  it("fills both or all baskets in every topic and grade", () => {
    for (const topic of TOPICS)
      for (const grade of GRADES)
        for (const group of topic.groups) {
          const count = ITEMS.filter(
            (item) => item.topic === topic.id && item.grade <= grade && item.group === group.id,
          ).length;
          // Loanwords with om/en are taught from grade 3 on.
          const min = topic.id === "ae" && grade === 2 && group.id === "dwuznaki" ? 0 : 3;
          expect(count, `${topic.id} ${grade} ${group.id}`).toBeGreaterThanOrEqual(min);
        }
  });

  it("has a whole recording for every place in the index", () => {
    const pack = readFileSync(join(import.meta.dirname, "../assets/words.bin"));
    let end = 0;
    for (const [word, [offset, length]] of Object.entries(VOICE)) {
      expect(offset, word).toBe(end);
      // Every MP3 frame starts with eleven set bits.
      expect(pack.readUInt16BE(offset) & 0xffe0, word).toBe(0xffe0);
      expect(length, word).toBeGreaterThan(1000);
      end = offset + length;
    }
    expect(end).toBe(pack.length);
  });
});
