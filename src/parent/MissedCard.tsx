import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { itemById } from "@/content";
import type { WordStat } from "@/engine";
import { useParentText } from "@/i18n/texts";

const SHOWN = 12;

export function MissedCard({ words }: { words: readonly WordStat[] }) {
  const t = useParentText();
  const missed = words
    .flatMap((stat) => {
      const item = itemById(stat.id);
      const wrong = stat.attempts - stat.correct;
      return item && wrong > 0 ? [{ item, wrong, all: stat.attempts }] : [];
    })
    .toSorted((a, b) => b.wrong - a.wrong || b.wrong / b.all - a.wrong / a.all)
    .slice(0, SHOWN);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("missed")}</CardTitle>
      </CardHeader>
      <CardContent>
        {missed.length === 0 && <p className="text-muted-foreground">{t("noMissed")}</p>}
        <ol className="flex flex-col gap-2">
          {missed.map(({ item, wrong, all }) => (
            <li key={item.id} className="flex items-baseline justify-between gap-3">
              <span lang="pl">
                <span className="font-bold">{item.word}</span>
                {item.topic === "pos" && ` (${item.answer})`}
              </span>
              <span className="shrink-0 text-sm text-muted-foreground">
                {t("missedOf", { wrong, all })}
              </span>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
