import wordsUrl from "@/assets/words.bin?url";
import { VOICE } from "@/content/voice-index";
import { audioContext } from "./sound.ts";

/**
 * The recorded words of the listening exercise.
 *
 * Recordings rather than the device's own speech: many tablets have no Polish
 * voice, and an Android WebView has no speech at all.
 */
let pack: Promise<ArrayBuffer> | null = null;

function loadPack(): Promise<ArrayBuffer> {
  pack ??= fetch(wordsUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`words: ${response.status}`);
      return response.arrayBuffer();
    })
    .catch((error: unknown) => {
      // The next tap on the button tries again.
      pack = null;
      throw error;
    });
  return pack;
}

let playing: AudioBufferSourceNode | null = null;
let latest = 0;

/** Silences the word being said, and any word still on its way. */
export function stopVoice(): void {
  latest += 1;
  playing?.stop();
  playing = null;
}

async function play(word: string): Promise<void> {
  const place = VOICE[word];
  const audio = audioContext();
  if (!place || !audio) return;
  const mine = latest;
  const [offset, length] = place;
  const bytes = (await loadPack()).slice(offset, offset + length);
  const buffer = await audio.decodeAudioData(bytes);
  if (mine !== latest) return;
  playing = audio.createBufferSource();
  playing.buffer = buffer;
  playing.connect(audio.destination);
  playing.start();
}

export function speakWord(word: string): void {
  stopVoice();
  play(word).catch((error: unknown) => console.warn("[polish-master] no sound", error));
}
