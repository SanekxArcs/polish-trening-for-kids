import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TOPICS } from "@/content";
import type { DayTotal } from "@/data/db";
import { dayKey } from "@/engine";
import { Bar } from "@/home/Bar";
import { useParentText } from "@/i18n/texts";

const DAY_MS = 86_400_000;

function share(days: readonly DayTotal[]): { answers: number; accuracy: number } | null {
  const answers = days.reduce((sum, day) => sum + day.answers, 0);
  if (answers === 0) return null;
  return { answers, accuracy: days.reduce((sum, day) => sum + day.correct, 0) / answers };
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

export function AccuracyCard({ days }: { days: readonly DayTotal[] }) {
  const t = useParentText();
  const [now] = useState(Date.now);
  const since = dayKey(now - 6 * DAY_MS);
  const rows = TOPICS.map((topic) => {
    const all = days.filter((day) => day.topic === topic.id);
    return { topic, all: share(all), week: share(all.filter((day) => day.date >= since)) };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("accuracy")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {days.length === 0 && <p className="text-muted-foreground">{t("noAnswers")}</p>}
        {rows.map(
          ({ topic, all, week }) =>
            all && (
              <div key={topic.id}>
                <p className="flex justify-between gap-3 font-bold">
                  <span>{topic.title}</span>
                  <span>{percent(all.accuracy)}</span>
                </p>
                <Bar value={all.accuracy} label={topic.title} className="my-1" />
                <p className="text-sm text-muted-foreground">
                  {t("allTime")}: {all.answers}
                  {week && ` · ${t("week")}: ${percent(week.accuracy)} (${week.answers})`}
                </p>
              </div>
            ),
        )}
      </CardContent>
    </Card>
  );
}
