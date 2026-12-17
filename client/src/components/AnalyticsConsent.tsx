import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { getChoice, publicPage, recordView, saveChoice } from "@/lib/metrika";

export function AnalyticsConsent() {
  const [path] = useLocation();
  const [choice, setChoice] = useState(getChoice);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (choice === "yes") recordView(path);
  }, [choice, path]);

  if (!publicPage(path)) return null;

  function choose(allowed: boolean) {
    saveChoice(allowed);
    setEditing(false);
    setChoice(allowed ? "yes" : "no");
    if (!allowed && choice === "yes") window.location.reload();
  }

  if (choice && !editing) {
    return (
      <button type="button" className="hover:text-white" onClick={() => setEditing(true)}>
        Настройки аналитики
      </button>
    );
  }

  return (
    <aside aria-label="Настройки аналитики" className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl flex-col items-center gap-3 rounded-2xl border bg-white p-4 text-sm text-slate-800 shadow-xl sm:flex-row">
      <p>
        Разрешить Яндекс Метрике использовать cookie для статистики посещений и заявок?
        Выбор можно изменить внизу страницы.{" "}
        <a className="underline" href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Политика Яндекса</a>
      </p>
      <div className="flex shrink-0 gap-2">
        <button type="button" className="rounded-lg border px-3 py-2" onClick={() => choose(false)}>Отказаться</button>
        <button type="button" className="rounded-lg bg-primary px-3 py-2 text-white" onClick={() => choose(true)}>Разрешить</button>
      </div>
    </aside>
  );
}
