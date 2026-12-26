/**
 * Checks the Polish content against the SJP.PL dictionary of inflected forms.
 *
 *   pnpm check:words path/to/odm.txt
 *
 * The dictionary (72 MB, CC BY 4.0) is not in the repository. Download
 * sjp-odm-*.zip from https://sjp.pl/sl/odmiany/ and unpack it anywhere.
 *
 * It answers three questions the unit tests cannot:
 *  1. is every right answer a real word?
 *  2. is a wrong answer also a real word? Then the item needs a sentence that
 *     decides, and is listed so that a person can check that it does;
 *  3. is there a typo in any sentence, note or rule?
 */
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { ITEMS, RULES, TOPICS } from "../src/content/index.ts";

const path = process.argv[2];
if (!path) {
  console.error("Usage: pnpm check:words path/to/odm.txt");
  process.exit(2);
}

const forms = new Set();
for await (const line of createInterface({ input: createReadStream(path, "utf8") }))
  for (const form of line.split(",")) forms.add(form.trim());

const low = (text) => text.toLocaleLowerCase("pl");
/** Known as written, or as an ordinary word at the start of a sentence. */
const known = (word) => forms.has(word) || forms.has(low(word));
const words = (text) => text.match(/[\p{L}]+/gu) ?? [];

const errors = [];
const review = [];

for (const item of ITEMS) {
  if (item.topic === "nie") {
    // "nie" joined must be a word when it is the answer. When it is not, the
    // joined form must be unknown, or the sentence has to decide.
    const joined = item.word.replace("nie ", "nie").split(" ")[0];
    if (!item.word.startsWith("nie ")) {
      if (!known(joined)) review.push(`${item.id}: "${joined}" is not in the dictionary`);
    } else if (known(joined)) review.push(`${item.id}: "${joined}" is a word too`);
  } else if (item.topic === "caps") {
    if (item.word.includes(" ")) continue;
    const [right, wrong] = [item.answer, item.wrong[0]];
    if (!forms.has(right) && !item.context) errors.push(`${item.id}: "${right}" not found`);
    if (forms.has(wrong) && !item.context) review.push(`${item.id}: "${wrong}" is a word too`);
  } else if (item.topic !== "pos") {
    for (const word of words(item.word))
      if (!known(word)) errors.push(`${item.id}: "${word}" not found`);
    for (const wrong of item.wrong)
      if (known(wrong.split(" ")[0])) {
        if (item.context) review.push(`${item.id}: "${wrong}" is a word too: "${item.sentence}"`);
        else errors.push(`${item.id}: "${wrong}" is a word too, add a sentence`);
      }
  }
}

const prose = [
  ...ITEMS.map((item) => [
    item.id,
    `${(item.sentence ?? "").replace("{}", item.word)} ${item.note}`,
  ]),
  ...RULES.map((rule) => [rule.id, [rule.title, rule.text, ...rule.examples].join(" ")]),
  ...TOPICS.map((topic) => [topic.id, topic.subtitle]),
];
const typos = prose.flatMap(([id, text]) =>
  // Endings are quoted as "-ówka", so a word glued to a hyphen is not checked.
  words(text.replace(/-\p{L}+|\p{L}+-/gu, " "))
    .filter((word) => word.length > 1 && !known(word))
    .map((word) => `${id}: "${word}"`),
);

const print = (title, lines) => console.log(`\n${title}: ${lines.length}\n${lines.join("\n")}`);
for (const topic of TOPICS)
  console.log(topic.id, ITEMS.filter((item) => item.topic === topic.id).length);
print("Errors", errors);
print("Not in the dictionary, check by eye", typos);
print("A person has to confirm that the sentence or the rule decides", review);
process.exit(errors.length > 0 ? 1 : 0);
