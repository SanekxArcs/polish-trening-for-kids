# Słówko

Polish spelling and grammar practice for children in grades 2-4. Free, no ads, no accounts, works offline.

The child picks a topic (or "Trening na dziś", a mix of everything) and plays a round of about ten questions. A mistake shows the right answer with the rule behind it, and the same word comes back a few questions later. Weak words also turn up more often in later rounds.

| Topic           | What it trains                     |
| --------------- | ---------------------------------- |
| Ó czy U         | król, kura, zeszytów               |
| RZ czy Ż        | rzeka, żaba, lekarz                |
| CH czy H        | chleb, herbata, dach               |
| Ą, Ę czy OM, EN | ząb, komputer, zaczęła             |
| NIE             | together or apart                  |
| Capital letters | names, places, titles              |
| Parts of speech | rzeczownik, czasownik, przymiotnik |

Exercises: fill the gap, choose the right form, sort words into baskets, listen and build the word from letters.

## For parents

The person icon on the home screen opens the parent area. It has its own PIN, set on the first visit. There you see accuracy by topic and the most missed words, choose the grade and the topics, turn on rule hints in Ukrainian, and save or restore the progress.

All progress lives in the browser on that one device. There is no server and no analytics: nothing about the child is sent anywhere. Clearing the browser data deletes the progress, so make a copy from time to time.

## Run it

Node 24 and pnpm 12.

```sh
pnpm install
pnpm dev       # http://localhost:5173
pnpm check     # types, lint, tests
pnpm build     # production build in dist/
pnpm preview   # serve the production build, with offline support
```

## Add words

Each topic has one file in `src/content/`: `ou.ts`, `rzz.ts`, `chh.ts`, `ae.ts`, `nie.ts`, `caps.ts`, `pos.ts`. A word is one row under its grade:

```ts
["st[ó]ł", "ou-wymiana", "stół, bo stoły"],
```

- the letters in question go in square brackets, a phrase inside a sentence in curly ones: `"Ja {nie lubię} cebuli."`;
- then the id of a rule from `rules.ts`;
- then a short note: why this very word is spelled so;
- an optional last object adds a sentence or custom wrong answers. If the wrong spelling is a real word too (`morze` / `może`), a sentence that decides is required.

`src/content/build.ts` describes the format in full. Progress is stored under the word, so renaming a word starts it from zero.

`pnpm test` checks the shape of every row. To check the spelling as well, download the SJP.PL inflection dictionary (`sjp-odm-*.zip` from <https://sjp.pl/sl/odmiany/>), unpack it outside the repository and run:

```sh
pnpm check:words path/to/odm.txt
```

It reports answers that are not words, wrong answers that are, and possible typos in sentences and notes.

### Record new words

The listening exercise plays recordings made in advance, so it needs no voice on the device. A new word without a recording still appears in every other exercise. To record it:

```sh
pip install piper-tts faster-whisper numpy   # plus ffmpeg on the PATH
python scripts/generate-voice.py path/to/pl_PL-gosia-medium.onnx
```

The voice is a free download from [Piper voices](https://huggingface.co/rhasspy/piper-voices). The script makes several takes of each word and keeps only one that speech recognition understood. Words that never come out clearly are left without a recording.

## Sources

- Rules follow the spelling in force since 1 January 2026, as published by the [Polish Language Council](https://rjp.pan.pl/). Older textbooks can differ, mostly on capital letters and on "nie" with adjectives and adverbs.
- Word forms were checked against the [SJP.PL](https://sjp.pl/) dictionary (CC BY 4.0). The dictionary itself is not included.
- The recordings are synthetic: [Piper](https://github.com/OHF-Voice/piper1-gpl) voice "gosia", trained on a CC0 dataset from a base model that used [Hi-Fi TTS](https://www.openslr.org/109/) (CC BY 4.0).
- The words, sentences and notes were written for this app.

## Structure

- `src/content`: words, rules and topics as typed data
- `src/engine`: rounds, scoring, levels, streak and word strength, as pure functions
- `src/data`: progress (IndexedDB), settings, backup
- `src/game`, `src/home`, `src/parent`: the screens

## Inside a kiosk WebView

After every answer the app calls `window.KidMode?.answer(isCorrect)`, which a host app can provide. In an ordinary browser nothing happens.

Where files cannot be saved or opened, the parent area can copy and paste the progress as text instead.

## Deploy

It is a static site on Vercel at https://polish-trening.vercel.app; a push to `main` deploys it. To host your own copy, import the repository and keep the defaults: `vercel.json` has the security headers, the caching and the fallback for routes.
