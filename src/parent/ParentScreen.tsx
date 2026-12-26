import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { GRADES, TOPICS } from "@/content";
import { db } from "@/data/db";
import { saveSettings, useSettings } from "@/data/settings";
import { useParentText } from "@/i18n/texts";
import { useSpeaker } from "@/lib/useSpeaker";
import { AccuracyCard } from "./AccuracyCard.tsx";
import { BackupCard } from "./BackupCard.tsx";
import { MissedCard } from "./MissedCard.tsx";
import { PinCard } from "./PinCard.tsx";

export function ParentScreen() {
  const t = useParentText();
  const settings = useSettings();
  const canListen = useSpeaker() !== null;
  const days = useLiveQuery(() => db.days.toArray(), []) ?? [];
  const words = useLiveQuery(() => db.words.toArray(), []) ?? [];

  return (
    <main
      lang={settings.parentLang}
      className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-4 p-4 sm:p-6"
    >
      <header className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" aria-label={t("back")}>
          <Link to="/">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="mr-auto text-2xl font-black">{t("parentTitle")}</h1>
        <div role="group" aria-label={t("language")} className="flex gap-2">
          {(["pl", "uk"] as const).map((lang) => (
            <Button
              key={lang}
              size="sm"
              variant={settings.parentLang === lang ? "default" : "outline"}
              aria-pressed={settings.parentLang === lang}
              onClick={() => saveSettings({ parentLang: lang })}
            >
              {lang === "pl" ? "PL" : "УКР"}
            </Button>
          ))}
        </div>
      </header>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <AccuracyCard days={days} />
        <MissedCard words={words} />

        <Card>
          <CardHeader>
            <CardTitle>{t("settings")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div role="group" aria-label={t("grade")}>
              <p className="mb-2 font-bold">{t("grade")}</p>
              <div className="grid grid-cols-3 gap-2">
                {GRADES.map((grade) => (
                  <Button
                    key={grade}
                    variant={settings.grade === grade ? "default" : "outline"}
                    aria-pressed={settings.grade === grade}
                    onClick={() => saveSettings({ grade })}
                  >
                    {grade}
                  </Button>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t("gradeHint")}</p>
            </div>

            <div role="group" aria-label={t("topics")}>
              <p className="font-bold">{t("topics")}</p>
              <p className="mb-1 text-sm text-muted-foreground">{t("topicsHint")}</p>
              {TOPICS.map((topic) => {
                const on = settings.topics.includes(topic.id);
                return (
                  <Toggle
                    key={topic.id}
                    label={topic.title}
                    checked={on}
                    disabled={on && settings.topics.length === 1}
                    onChange={(next) =>
                      saveSettings({
                        topics: next
                          ? [...settings.topics, topic.id]
                          : settings.topics.filter((id) => id !== topic.id),
                      })
                    }
                  />
                );
              })}
            </div>

            <div>
              <Toggle
                label={t("ukHints")}
                checked={settings.ukHints}
                onChange={(ukHints) => saveSettings({ ukHints })}
              />
              <Toggle
                label={t("sound")}
                checked={settings.sound}
                onChange={(sound) => saveSettings({ sound })}
              />
            </div>
            {!canListen && <p className="text-sm text-muted-foreground">{t("noVoice")}</p>}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <BackupCard />
          <PinCard />
        </div>
      </div>
    </main>
  );
}

function Toggle({
  label,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    // The whole row is the target; the switch alone is too small for a thumb.
    <label className="flex min-h-11 items-center justify-between gap-4 has-disabled:opacity-60">
      {label}
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </label>
  );
}
