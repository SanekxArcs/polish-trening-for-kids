import type { Topic, TopicId } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  {
    id: "ou",
    title: "Ó czy U",
    badge: "ó/u",
    subtitle: "król, kura, zeszytów",
    groups: [
      { id: "ó", label: "ó" },
      { id: "u", label: "u" },
    ],
  },
  {
    id: "rzz",
    title: "RZ czy Ż",
    badge: "rz/ż",
    subtitle: "rzeka, żaba, lekarz",
    groups: [
      { id: "rz", label: "rz" },
      { id: "ż", label: "ż" },
    ],
  },
  {
    id: "chh",
    title: "CH czy H",
    badge: "ch/h",
    subtitle: "chleb, herbata, dach",
    groups: [
      { id: "ch", label: "ch" },
      { id: "h", label: "h" },
    ],
  },
  {
    id: "ae",
    title: "Ą, Ę czy OM, EN",
    badge: "ą/ę",
    subtitle: "ząb, komputer, zaczęła",
    groups: [
      { id: "nosowe", label: "ą, ę" },
      { id: "dwuznaki", label: "om, on, em, en" },
    ],
  },
  {
    id: "nie",
    title: "NIE razem czy osobno",
    badge: "nie",
    subtitle: "nie lubię, niemiły",
    groups: [
      { id: "razem", label: "razem" },
      { id: "osobno", label: "osobno" },
    ],
  },
  {
    id: "caps",
    title: "Wielka czy mała litera",
    badge: "Aa",
    subtitle: "Wisła, rzeka, wtorek",
    groups: [
      { id: "wielka", label: "wielką literą" },
      { id: "mala", label: "małą literą" },
    ],
  },
  {
    id: "pos",
    title: "Części mowy",
    badge: "?!",
    subtitle: "rzeczownik, czasownik, przymiotnik",
    groups: [
      { id: "rzeczownik", label: "rzeczownik" },
      { id: "czasownik", label: "czasownik" },
      { id: "przymiotnik", label: "przymiotnik" },
    ],
  },
];

const byId = new Map(TOPICS.map((topic) => [topic.id, topic]));

export function topicById(id: TopicId): Topic {
  return byId.get(id) as Topic;
}
