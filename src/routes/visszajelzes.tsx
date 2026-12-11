import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Bug, Languages, Lightbulb, Tags } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageShell, glass, field, meta } from "@/components/PageShell";
import { t } from "@/lib/domains";

export const Route = createFileRoute("/visszajelzes")({
  head: () => meta("Visszajelzés & Hibabejelentés", "Jelezd a hibás fordítást, technikai hibát vagy rossz kategóriát, vagy oszd meg fejlesztési ötleted."),
  component: Feedback,
});

const types = [
  { id: "translation", hu: t("Hibás fordítás"), icon: Languages },
  { id: "tech", hu: t("Technikai hiba"), icon: Bug },
  { id: "category", hu: t("Kategória besorolási hiba"), icon: Tags },
  { id: "idea", hu: t("Fejlesztési ötlet"), icon: Lightbulb },
];
const schema = z.object({
  url: z.union([z.literal(""), z.string().trim().url().max(500)]),
  text: z.string().trim().min(5).max(3000),
  email: z.union([z.literal(""), z.string().trim().email().max(255)]),
});

function Feedback() {
  const [type, setType] = useState("translation");
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const r = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!r.success) { toast.error(t("Ellenőrizd a linket, a leírást és az emailt.")); return; }
    e.currentTarget.reset();
    toast.success(t("Köszönjük a visszajelzést!"));
  };
  return (
    <PageShell eyebrow={t("Visszajelzés")} title={t("Segíts, hogy jobbak legyünk")} intro={t("Hibát találtál vagy van egy ötleted? Írd meg nekünk.")}>
      <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6">
        <div role="radiogroup" className="grid grid-cols-2 gap-3">
          {types.map(({ id, hu, icon: I }) => (
            <button type="button" role="radio" aria-checked={type === id} key={id} onClick={() => setType(id)} className={`flex flex-col items-start gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors ${type === id ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/70 hover:border-primary/40"}`}>
              <I className="size-5" />{hu}
            </button>
          ))}
        </div>
        <div className={`${glass} space-y-4`}>
          <input name="url" maxLength={500} placeholder={t("Cikk linkje (opcionális)")} className={field} />
          <textarea name="text" rows={6} maxLength={3000} placeholder={t("Részletes leírás")} className={field} />
          <input name="email" maxLength={255} placeholder={t("Email cím (opcionális)")} className={field} />
          <Button type="submit" className="w-full">{t("Küldés")}</Button>
        </div>
      </form>
    </PageShell>
  );
}
