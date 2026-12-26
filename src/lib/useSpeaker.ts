import { useCallback, useEffect, useState } from "react";

function synth(): SpeechSynthesis | null {
  return typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis
    : null;
}

/**
 * A Polish voice that can speak right now. One that lives on the device comes
 * first; one that needs a server is only good while there is a connection.
 */
function polishVoice(): SpeechSynthesisVoice | null {
  const voices = (synth()?.getVoices() ?? []).filter((voice) => /^pl\b|^pl_/i.test(voice.lang));
  return (
    voices.find((voice) => voice.localService) ?? (navigator.onLine ? voices[0] : null) ?? null
  );
}

/**
 * Says a word with the device's own Polish voice, or null when it has none.
 *
 * Another language's voice would teach the wrong sounds, so without a Polish one
 * the listening exercise is not offered. Android WebView has no speech at all.
 */
export function useSpeaker(): ((word: string) => void) | null {
  const [voice, setVoice] = useState(polishVoice);

  useEffect(() => {
    const engine = synth();
    if (!engine) return;
    // Browsers load the list late and announce it.
    const refresh = () => setVoice(polishVoice());
    refresh();
    engine.addEventListener?.("voiceschanged", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      engine.removeEventListener?.("voiceschanged", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      engine.cancel();
    };
  }, []);

  const speak = useCallback(
    (word: string) => {
      const engine = synth();
      if (!engine || !voice) return;
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.voice = voice;
      utterance.lang = "pl-PL";
      utterance.rate = 0.8;
      engine.cancel();
      engine.speak(utterance);
    },
    [voice],
  );

  return voice ? speak : null;
}
