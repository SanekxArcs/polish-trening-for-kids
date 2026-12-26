import type { Grade, Item, LetterTopicId } from "./types.ts";

/**
 * Short forms the word lists are written in, so that a list reads like a list.
 *
 * Everything a child sees is built here from them once, and the tests check the
 * built items rather than the shorthand.
 */

interface LetterExtra {
  /** Tiles that replace the usual wrong letters of the topic. */
  alt?: readonly string[];
  /** A sentence with `{}`. Needed whenever the word alone does not decide. */
  in?: string;
}

/** `["st[ó]ł", "ou-wymiana", "stół, bo stoły"]`: the brackets mark the gap. */
export type LetterRow = readonly [mask: string, rule: string, note: string, extra?: LetterExtra];

/** `["Ja {nie lubię} cebuli.", "nie-czasownik", "…"]`: the braces hold the answer. */
export type SentenceRow = readonly [
  sentence: string,
  rule: string,
  note: string,
  extra?: { wrong?: readonly string[]; context?: true },
];

const MASK = /^([^[\]]*)\[([^[\]]+)\]([^[\]]*)$/;
const BRACES = /\{([^{}]+)\}/;

function wrongLetters(topic: LetterTopicId, before: string, right: string): readonly string[] {
  switch (`${topic}:${right}`) {
    case "ou:ó":
      return ["u"];
    case "ou:u":
      return ["ó"];
    case "rzz:rz":
      // After a voiceless consonant "rz" sounds like "sz", so that is the
      // mistake a child really makes there.
      return /(p|t|k|ch)$/.test(before) ? ["ż", "sz"] : ["ż"];
    case "rzz:ż":
      return ["rz"];
    case "rzz:sz":
      return ["rz", "ż"];
    case "chh:ch":
      return ["h"];
    case "chh:h":
      return ["ch"];
    case "ae:om":
    case "ae:on":
      return ["ą"];
    case "ae:em":
    case "ae:en":
      return ["ę"];
    default:
      throw new Error(`${topic}: "${right}" needs its own wrong letters`);
  }
}

function letterGroup(topic: LetterTopicId, right: string): string | null {
  if (topic === "ae")
    return /^[ąę]$/.test(right) ? "nosowe" : /^[oe][mn]$/.test(right) ? "dwuznaki" : null;
  return right === "sz" || right === "rż" ? null : right;
}

export function letterItems(
  topic: LetterTopicId,
  grade: Grade,
  rows: readonly LetterRow[],
): Item[] {
  return rows.map(([mask, rule, note, extra = {}]) => {
    const [, before, right, after] = MASK.exec(mask) ?? [];
    if (before === undefined || right === undefined || after === undefined)
      throw new Error(`${topic}: bad mask "${mask}"`);
    const wrong = extra.alt ?? wrongLetters(topic, before, right);
    const word = before + right + after;
    const context = extra.in !== undefined;
    return {
      id: `${topic}:${word}`,
      topic,
      grade,
      rule,
      word,
      answer: word,
      wrong: wrong.map((letters) => before + letters + after),
      note,
      sentence: extra.in ?? null,
      gap: { before, after, answer: right, wrong },
      group: context ? null : letterGroup(topic, right),
      context,
    };
  });
}

function split(topic: string, row: string): { sentence: string; word: string } {
  const word = BRACES.exec(row)?.[1];
  if (!word) throw new Error(`${topic}: no {word} in "${row}"`);
  return { word, sentence: row.replace(BRACES, "{}") };
}

export function nieItems(grade: Grade, rows: readonly SentenceRow[]): Item[] {
  return rows.map(([row, rule, note, extra = {}]) => {
    const { sentence, word } = split("nie", row);
    const apart = word.startsWith("nie ");
    const rest = apart ? word.slice(4) : word.slice(3);
    return {
      id: `nie:${word}`,
      topic: "nie",
      grade,
      rule,
      word,
      answer: word,
      wrong: [apart ? `nie${rest}` : `nie ${rest}`],
      note,
      sentence,
      gap: null,
      group: extra.context ? null : apart ? "osobno" : "razem",
      context: extra.context ?? false,
    };
  });
}

const upper = (char: string) => char.toLocaleUpperCase("pl");
const lower = (char: string) => char.toLocaleLowerCase("pl");

export function capsItems(grade: Grade, rows: readonly SentenceRow[]): Item[] {
  return rows.map(([row, rule, note, extra = {}]) => {
    const { sentence, word } = split("caps", row);
    const first = word.charAt(0);
    const rest = word.slice(1);
    const isBig = first === upper(first);
    const other = isBig ? lower(first) : upper(first);
    const single = !word.includes(" ");
    const context = extra.context ?? false;
    return {
      id: `caps:${word}`,
      topic: "caps",
      grade,
      rule,
      word,
      answer: word,
      wrong: extra.wrong ?? [other + rest],
      note,
      sentence,
      gap: single ? { before: "", after: rest, answer: first, wrong: [other] } : null,
      group: single && !context ? (isBig ? "wielka" : "mala") : null,
      context,
    };
  });
}

export const POS = ["rzeczownik", "czasownik", "przymiotnik"] as const;
export type Pos = (typeof POS)[number];

export function posItems(
  grade: Grade,
  pos: Pos,
  rows: readonly (readonly [sentence: string, rule: string, note: string])[],
): Item[] {
  return rows.map(([row, rule, note]) => {
    const { sentence, word } = split("pos", row);
    return {
      id: `pos:${word}`,
      topic: "pos",
      grade,
      rule,
      word,
      answer: pos,
      wrong: POS.filter((other) => other !== pos),
      note,
      sentence,
      gap: null,
      group: pos,
      context: false,
    };
  });
}
