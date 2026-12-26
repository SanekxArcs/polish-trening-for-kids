import { ArrowLeft, Ear, LayoutGrid, ListChecks, Play, SquarePen } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { rulesFor, TOPIC_IDS, topicById } from "@/content";
import { useSettings } from "@/data/settings";
import { availableKinds, type Kind } from "@/engine";
import { kid, KIND_LABELS } from "@/i18n/texts";
import { useSpeaker } from "@/lib/useSpeaker";
import { poolFor } from "./pool.ts";
import { TopicBadge } from "./TopicBadge.tsx";

const KIND_ICONS: Record<Kind, typeof Ear> = {
  gap: SquarePen,
  choose: ListChecks,
  sort: LayoutGrid,
  listen: Ear,
};

export function TopicScreen() {
  const { topicId } = useParams();
  const settings = useSettings();
  const canListen = useSpeaker() !== null;
  const id = TOPIC_IDS.find((known) => known === topicId);
  if (!id || !settings.topics.includes(id)) return <Navigate to="/" replace />;

  const topic = topicById(id);
  const kinds = availableKinds(poolFor(settings, id), canListen);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" aria-label={kid.back}>
          <Link to="/">
            <ArrowLeft />
          </Link>
        </Button>
        <TopicBadge topic={topic} />
        <h1 className="text-2xl leading-tight font-black">{topic.title}</h1>
      </header>

      <section className="flex flex-col gap-3">
        <Button asChild size="lg" className="h-16 text-xl">
          <Link to={`/play?topic=${id}`}>
            <Play className="size-6 fill-current" />
            {kid.play}
          </Link>
        </Button>
        <h2 className="text-sm font-bold text-muted-foreground">{kid.chooseKind}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kinds.map((kind) => {
            const Icon = KIND_ICONS[kind];
            return (
              <Button key={kind} asChild variant="outline" size="lg" className="bg-card px-3">
                <Link to={`/play?topic=${id}&kind=${kind}`}>
                  <Icon className="size-5" />
                  {KIND_LABELS[kind]}
                </Link>
              </Button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">{kid.rules}</h2>
        <ul className="grid items-start gap-3 md:grid-cols-2">
          {rulesFor(id, settings.grade).map((rule) => (
            <li key={rule.id} className="rounded-3xl bg-card p-5 shadow-xs">
              <h3 className="text-lg leading-snug font-extrabold">{rule.title}</h3>
              <p className="mt-1">{rule.text}</p>
              {settings.ukHints && (
                <p lang="uk" className="mt-2 text-sm text-muted-foreground">
                  {rule.uk}
                </p>
              )}
              <ul className="mt-3 flex flex-wrap gap-2">
                {rule.examples.map((example) => (
                  <li
                    key={example}
                    className="rounded-full px-3 py-1 font-bold"
                    style={{ background: `var(--topic-${id})` }}
                  >
                    {example}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
