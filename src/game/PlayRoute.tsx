import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TOPIC_IDS } from "@/content";
import { loadOverview, type Overview } from "@/data/progress";
import { useSettings } from "@/data/settings";
import { availableKinds, KINDS } from "@/engine";
import { poolFor } from "@/home/pool";
import { kid } from "@/i18n/texts";
import { useSpeaker } from "@/lib/useSpeaker";
import { GameScreen } from "./GameScreen.tsx";
import type { RoundSetup } from "./useRound.ts";

interface Ready {
  run: number;
  setup: RoundSetup;
  points: number;
}

const EMPTY: Overview = { points: 0, bestCombo: 0, stats: new Map(), correctByDay: new Map() };

/** Reads what to play from the address and what the child knows from the device. */
export function PlayRoute() {
  const [params] = useSearchParams();
  const settings = useSettings();
  const speak = useSpeaker();
  /** Goes up with "once more", which is what makes a new round. */
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState<Ready | null>(null);

  const topic = TOPIC_IDS.find((id) => id === params.get("topic")) ?? null;
  const wanted = KINDS.find((kind) => kind === params.get("kind"));
  const canListen = speak !== null;

  useEffect(() => {
    let stale = false;
    const start = (known: Overview) => {
      if (stale) return;
      const pool = poolFor(settings, topic);
      const kinds = availableKinds(pool, canListen);
      const setup: RoundSetup = {
        pool,
        grade: settings.grade,
        kinds: wanted && kinds.includes(wanted) ? [wanted] : kinds,
        stats: known.stats,
      };
      // A round in progress stays as it is, even if a voice turns up late.
      setReady((current) =>
        current?.run === run ? current : { run, setup, points: known.points },
      );
    };
    // With storage refused the game still works, it only starts from zero.
    loadOverview().then(start, () => start(EMPTY));
    return () => {
      stale = true;
    };
  }, [settings, topic, wanted, canListen, run]);

  if (ready?.run !== run)
    return <p className="p-8 text-center text-muted-foreground">{kid.loading}</p>;

  if (ready.setup.kinds.length === 0)
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center">
        <p>{kid.nothing}</p>
        <Button asChild size="lg">
          <Link to="/">{kid.back}</Link>
        </Button>
      </main>
    );

  return (
    <GameScreen
      key={run}
      setup={ready.setup}
      pointsBefore={ready.points}
      speak={speak}
      sound={settings.sound}
      ukHints={settings.ukHints}
      onAgain={() => setRun((value) => value + 1)}
    />
  );
}
