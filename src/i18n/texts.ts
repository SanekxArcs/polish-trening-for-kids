import { useSettings } from "@/data/settings";

/** The child's screens. Always Polish, because reading Polish is the point. */
export const kid = {
  level: "Poziom",
  points: "punkty",
  streakTitle: "Dni z rzędu",
  daily: "Trening na dziś",
  dailyHint: "Zadania ze wszystkich tematów",
  topics: "Tematy",
  topicsHint: "Wybierz, co chcesz ćwiczyć",
  parent: "Dla rodzica",
  play: "Graj",
  back: "Wróć",
  rules: "Zasady",
  allKinds: "Wszystko po trochu",
  chooseKind: "Rodzaj zadań",
  close: "Zakończ rundę",
  loading: "Chwileczkę…",
  nothing: "Nie ma tu zadań. Poproś rodzica o wybranie tematów.",
  next: "Dalej",
  right: "Dobrze!",
  wrongTitle: "Poprawnie:",
  hear: "Posłuchaj słowa",
  cannotHear: "Nie słyszę, pomiń",
  undo: "Cofnij literę",
  check: "Sprawdź",
  combo: "Seria",
  done: "Runda ukończona!",
  levelUp: "Nowy poziom!",
  score: "Zdobyte punkty",
  correct: "Dobre odpowiedzi",
  bestCombo: "Najdłuższa seria",
  toRepeat: "Te wyrazy jeszcze wrócą",
  perfect: "Ani jednego błędu!",
  again: "Jeszcze raz",
  home: "Na początek",
} as const;

export const KIND_LABELS = {
  gap: "Uzupełnij",
  choose: "Wybierz",
  sort: "Pogrupuj",
  listen: "Posłuchaj",
} as const;

/** Polish has three plural forms: 1 dzień, 2 dni, 5 dni; 1 punkt, 2 punkty, 5 punktów. */
export function plural(count: number, one: string, few: string, many: string): string {
  if (count === 1) return `${count} ${one}`;
  const last = count % 10;
  const teens = count % 100 > 11 && count % 100 < 15;
  return `${count} ${last > 1 && last < 5 && !teens ? few : many}`;
}

const pl = {
  back: "Wróć",
  save: "Zapisz",
  cancel: "Anuluj",
  continueOn: "Dalej",
  parentTitle: "Dla rodzica",
  pinPrompt: "Wpisz PIN",
  pinCreate: "Ustaw PIN (4-8 cyfr)",
  pinWrong: "To nie ten PIN",
  pinForgot: "Nie pamiętam PIN-u",
  pinTitle: "Zmień PIN",
  pinSaved: "PIN zapisany",
  adultCheck: "Pytanie dla dorosłego: ile to {sum}?",
  adultWrong: "Nie zgadza się. Spróbuj innego działania.",
  language: "Język tej strony",
  settings: "Ustawienia",
  grade: "Klasa",
  gradeHint: "Zadania są z tej klasy i, rzadziej, z młodszych.",
  topics: "Tematy",
  topicsHint: "Musi zostać co najmniej jeden.",
  ukHints: "Podpowiedzi także po ukraińsku",
  sound: "Dźwięki",
  accuracy: "Wyniki według tematów",
  allTime: "od początku",
  week: "7 dni",
  noAnswers: "Jeszcze nie ma odpowiedzi.",
  missed: "Najczęstsze błędy",
  noMissed: "Na razie bez błędów.",
  missedOf: "błędy: {wrong} z {all}",
  backup: "Kopia postępów",
  backupHelp:
    "Postępy są tylko na tym urządzeniu. Zapisz kopię, żeby ich nie stracić albo przenieść na inne urządzenie. PIN nie trafia do kopii.",
  backupSave: "Zapisz do pliku",
  backupOpen: "Wczytaj z pliku",
  backupText: "Kopia jako tekst",
  backupTextHelp:
    "Jeśli pliki tu nie działają (np. w aplikacji Kid Mode), skopiuj ten tekst w bezpieczne miejsce albo wklej tu zapisany wcześniej.",
  backupShow: "Pokaż tekst kopii",
  backupUse: "Wczytaj z tekstu",
  backupBad: "To nie jest kopia z tej aplikacji.",
  backupFailed: "Nie udało się. Spróbuj jeszcze raz.",
  backupWarning: "Kopia z {date}, wyrazów: {words}. Zastąpi postępy na tym urządzeniu.",
  backupDone: "Postępy wczytane.",
  replace: "Zastąp",
  noVoice:
    "To urządzenie nie ma polskiego głosu, dlatego zadania ze słuchu są ukryte. W aplikacji Kid Mode głos nie działa nigdy.",
};

export type ParentKey = keyof typeof pl;

const uk: Record<ParentKey, string> = {
  back: "Назад",
  save: "Зберегти",
  cancel: "Скасувати",
  continueOn: "Далі",
  parentTitle: "Для батьків",
  pinPrompt: "Введіть PIN",
  pinCreate: "Задайте PIN (4-8 цифр)",
  pinWrong: "PIN неправильний",
  pinForgot: "Не пам’ятаю PIN",
  pinTitle: "Змінити PIN",
  pinSaved: "PIN збережено",
  adultCheck: "Питання для дорослого: скільки буде {sum}?",
  adultWrong: "Не сходиться. Спробуйте інший приклад.",
  language: "Мова цієї сторінки",
  settings: "Налаштування",
  grade: "Клас",
  gradeHint: "Завдання з цього класу і, рідше, з молодших.",
  topics: "Теми",
  topicsHint: "Має лишитися принаймні одна.",
  ukHints: "Підказки також українською",
  sound: "Звуки",
  accuracy: "Результати за темами",
  allTime: "за весь час",
  week: "7 днів",
  noAnswers: "Відповідей ще немає.",
  missed: "Найчастіші помилки",
  noMissed: "Поки що без помилок.",
  missedOf: "помилок: {wrong} з {all}",
  backup: "Копія прогресу",
  backupHelp:
    "Прогрес є лише на цьому пристрої. Збережіть копію, щоб його не втратити або перенести на інший пристрій. PIN у копію не потрапляє.",
  backupSave: "Зберегти у файл",
  backupOpen: "Завантажити з файлу",
  backupText: "Копія як текст",
  backupTextHelp:
    "Якщо файли тут не працюють (наприклад, у застосунку Kid Mode), скопіюйте цей текст у надійне місце або вставте сюди збережений раніше.",
  backupShow: "Показати текст копії",
  backupUse: "Завантажити з тексту",
  backupBad: "Це не копія з цього застосунку.",
  backupFailed: "Не вдалося. Спробуйте ще раз.",
  backupWarning: "Копія від {date}, слів: {words}. Вона замінить прогрес на цьому пристрої.",
  backupDone: "Прогрес завантажено.",
  replace: "Замінити",
  noVoice:
    "На цьому пристрої немає польського голосу, тому завдання на слух приховані. У застосунку Kid Mode голос не працює ніколи.",
};

const PARENT = { pl, uk };

export type ParentText = (key: ParentKey, vars?: Record<string, string | number>) => string;

export function parentText(lang: "pl" | "uk"): ParentText {
  return (key, vars = {}) =>
    PARENT[lang][key].replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole));
}

export function useParentText(): ParentText {
  return parentText(useSettings().parentLang);
}
