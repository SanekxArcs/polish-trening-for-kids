import { useLiveQuery } from "dexie-react-hooks";
import { Flame, Play, Star, UserRound } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { TOPICS } from "@/content";
import { loadOverview } from "@/data/progress";
import { useSettings } from "@/data/settings";
import { dayStreak, levelFor, strengthNow } from "@/engine";
import { kid, plural } from "@/i18n/texts";
import { Bar } from "./Bar.tsx";
import { poolFor } from "./pool.ts";
import { TopicBadge } from "./TopicBadge.tsx";

export function HomeScreen() {
  const settings = useSettings();
  const overview = useLiveQuery(loadOverview, []);
  const [now] = useState(Date.now);
  const level = levelFor(overview?.points ?? 0);
  const streak = overview ? dayStreak(overview.correctByDay, now) : 0;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <h1 className="mr-auto font-display text-3xl font-black text-primary">Słówko</h1>
        <p className="flex h-11 items-center gap-1.5 rounded-full bg-card px-4 font-bold shadow-xs">
          <Flame className="size-5 text-combo" aria-hidden />
          <span className="sr-only">{kid.streakTitle}:</span>
          {plural(streak, "dzień", "dni", "dni")}
        </p>
        <Link
          to="/parent"
          aria-label={kid.parent}
          className="grid size-11 place-items-center rounded-full bg-card text-muted-foreground shadow-xs"
        >
          <UserRound className="size-5" aria-hidden />
        </Link>
      </header>

      <section className="flex flex-col gap-4 rounded-3xl bg-primary p-5 text-primary-foreground sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        <div className="flex-1">
          <p className="flex items-center gap-2 text-xl font-extrabold">
            <Star className="size-6 fill-current" aria-hidden />
            {kid.level} {level.level}
          </p>
          <Bar
            value={level.into / level.need}
            label={kid.points}
            className="my-2 bg-primary-foreground/25 [&>*]:bg-primary-foreground"
          />
          <p className="text-sm font-semibold">
            {level.into} / {plural(level.need, "punkt", "punkty", "punktów")}
          </p>
        </div>
        <Link
          to="/play"
          className="flex min-h-20 items-center gap-4 rounded-2xl bg-card px-6 py-3 text-card-foreground transition-transform active:scale-[0.98]"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Play className="size-6 fill-current" aria-hidden />
          </span>
          <span>
            <span className="block text-xl font-extrabold">{kid.daily}</span>
            <span className="block text-sm text-muted-foreground">{kid.dailyHint}</span>
          </span>
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">{kid.topicsHint}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.filter((topic) => settings.topics.includes(topic.id)).map((topic) => {
            const pool = poolFor(settings, topic.id);
            const known = pool.reduce((sum, item) => {
              const stat = overview?.stats.get(item.id);
              return sum + (stat ? strengthNow(stat, now) : 0);
            }, 0);
            return (
              <li key={topic.id}>
                <Link
                  to={`/topic/${topic.id}`}
                  className="flex h-full items-center gap-4 rounded-3xl bg-card p-4 shadow-xs transition-transform active:scale-[0.98]"
                >
                  <TopicBadge topic={topic} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-tight font-extrabold">
                      {topic.title}
                    </span>
                    <span className="block text-sm text-muted-foreground">{topic.subtitle}</span>
                    <Bar
                      value={pool.length > 0 ? known / pool.length : 0}
                      label={topic.title}
                      className="mt-2 h-2"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
