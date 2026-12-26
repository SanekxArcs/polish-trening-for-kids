import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createBackup, readBackup, restoreBackup, type Backup } from "@/data/backup";
import { useParentText, type ParentKey } from "@/i18n/texts";

/**
 * Progress out to a file and back, or as text.
 *
 * The text is there for the kid-mode app: its WebView can neither save nor open
 * a file, and that is exactly the tablet the progress lives on.
 */
export function BackupCard() {
  const t = useParentText();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [found, setFound] = useState<Backup | null>(null);
  const [message, setMessage] = useState<{ key: ParentKey; bad: boolean } | null>(null);

  const attempt = async (work: () => Promise<void>) => {
    setMessage(null);
    try {
      await work();
    } catch {
      setMessage({ key: "backupFailed", bad: true });
    }
  };

  const save = () =>
    attempt(async () => {
      const backup = await createBackup();
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(backup)], { type: "application/json" }),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `slowko-${new Date(backup.createdAt).toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
    });

  const open = (content: string) => {
    const backup = readBackup(content);
    setFound(backup);
    setMessage(backup ? null : { key: "backupBad", bad: true });
  };

  const restore = () =>
    attempt(async () => {
      if (!found) return;
      await restoreBackup(found);
      setFound(null);
      setText("");
      setMessage({ key: "backupDone", bad: false });
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("backup")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{t("backupHelp")}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void save()}>
            <Download />
            {t("backupSave")}
          </Button>
          <Button variant="outline" onClick={() => input.current?.click()}>
            <Upload />
            {t("backupOpen")}
          </Button>
        </div>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          className="hidden"
          aria-label={t("backupOpen")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void attempt(async () => open(await file.text()));
            event.target.value = "";
          }}
        />

        <details open={window.KidMode !== undefined}>
          <summary className="flex min-h-11 cursor-pointer items-center font-bold">
            {t("backupText")}
          </summary>
          <p className="mb-2 text-sm text-muted-foreground">{t("backupTextHelp")}</p>
          <textarea
            rows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onFocus={(event) => event.target.select()}
            aria-label={t("backupText")}
            spellCheck={false}
            className="w-full rounded-2xl border border-input bg-transparent p-3 font-mono text-xs"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() =>
                void attempt(async () => setText(JSON.stringify(await createBackup())))
              }
            >
              {t("backupShow")}
            </Button>
            <Button variant="outline" disabled={text.trim() === ""} onClick={() => open(text)}>
              {t("backupUse")}
            </Button>
          </div>
        </details>

        {found && (
          <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-wrong/50 p-4">
            <p className="text-sm">
              {t("backupWarning", {
                date: new Date(found.createdAt).toLocaleDateString("pl"),
                words: found.words.length,
              })}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setFound(null)}>
                {t("cancel")}
              </Button>
              <Button variant="destructive" onClick={() => void restore()}>
                {t("replace")}
              </Button>
            </div>
          </div>
        )}
        {message && (
          <p role="status" className={message.bad ? "text-wrong" : "text-correct"}>
            {t(message.key)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
