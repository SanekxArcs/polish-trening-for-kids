import { useEffect } from "react";
import { Home, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { Item } from "@/content";
import { levelFor, type ScoreState } from "@/engine";
import { Bar } from "@/home/Bar";
import { kid } from "@/i18n/texts";
import { celebrateWin } from "@/lib/celebrate";
import { playSound } from "@/lib/sound";

export function RoundSummary({
  score,
  missed,
  pointsBefore,
  sound,
  onAgain,
}: {
  score: ScoreState;
  missed: readonly Item[];
  pointsBefore: number;
  sound: boolean;
  onAgain: () => void;
}) {
  const level = levelFor(pointsBefore + score.points);
  const levelUp = level.level > levelFor(pointsBefore).level;

  useEffect(() => {
    playSound("win", sound);
    if (levelUp) celebrateWin();
  }, [levelUp, sound]);

  const stats = [
    [kid.score, `+${score.points}`],
    [kid.correct, `${score.correct} / ${score.correct + score.wrong}`],
    [kid.bestCombo, score.bestCombo],
  ] as const;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center gap-6 p-4 sm:p-6">
      <h1 className="animate-pop text-center text-3xl font-black text-primary sm:text-4xl">
        {levelUp ? kid.levelUp : kid.done}
      </h1>

      <div className="rounded-3xl bg-card p-5 shadow-xs">
        <p className="mb-2 text-lg font-extrabold">
          {kid.level} {level.level}
        </p>
        <Bar value={level.into / level.need} label={kid.level} />
        <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
          {stats.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm leading-tight text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-black sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {missed.length === 0 ? (
        <p className="text-center text-xl font-extrabold text-correct">{kid.perfect}</p>
      ) : (
        <div className="rounded-3xl bg-card p-5 shadow-xs">
          <h2 className="font-extrabold">{kid.toRepeat}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {missed.map((item) => (
              <li key={item.id} className="rounded-2xl bg-muted px-4 py-2">
                <span className="block text-lg font-extrabold">{item.word}</span>
                <span className="block text-sm text-muted-foreground">{item.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild variant="outline" size="lg" className="h-16 bg-card text-lg">
          <Link to="/">
            <Home className="size-5" />
            {kid.home}
          </Link>
        </Button>
        <Button size="lg" className="h-16 text-lg" onClick={onAgain}>
          <RotateCcw className="size-5" />
          {kid.again}
        </Button>
      </div>
    </main>
  );
}
