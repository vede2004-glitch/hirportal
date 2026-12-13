import { createFileRoute, Link } from "@tanstack/react-router";
import { RichText } from "@/components/RichText";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { ALL, CATEGORIES, formatDate, news, normalizeNewsList } from "@/lib/news";
import { getArchivedList } from "@/lib/news-archive.functions";
import { useNewsVersion } from "@/lib/news-live";
import { newsSlug } from "@/lib/news-slug";
import { meta } from "@/components/PageShell";
import { t } from "@/lib/domains";

export const Route = createFileRoute("/osszes")({
  // A friss 24 óra mellé az archívum utolsó 30 napja.
  loader: async () => ({ archived: await getArchivedList({ data: "" }).catch(() => "[]") }),
  head: () => meta("Minden hír időrendben", "Az összes hírünk egy helyen, időrendben, a legfrissebbekkel elöl."),
  component: AllNews,
});

function AllNews() {
  const [category, setCategory] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | "ai" | "single">("all");
  const [limit, setLimit] = useState(100);
  const newsVersion = useNewsVersion();
  const { archived } = Route.useLoaderData();
  const all = useMemo(() => {
    const ids = new Set(news.map((n) => n.group_id));
    return [...news, ...normalizeNewsList(JSON.parse(archived)).filter((n) => !ids.has(n.group_id))].sort((a, b) => (b.published_at ?? 0) - (a.published_at ?? 0));
  }, [archived, newsVersion]);
  const list = useMemo(
    () => all.filter((n) => (kind === "all" || (kind === "ai") === n.is_synthesized) && (category === ALL || n.category === category) && `${n.title} ${n.lead}`.toLocaleLowerCase("hu").includes(query.toLocaleLowerCase("hu"))),
    [all, category, query, kind],
  );

  return (
    <PageShell
      eyebrow={t("Archívum")}
      title={t("Minden hír időrendben")}
      intro={t("A legfrissebb hírek elöl; a keresővel és a szűrőkkel visszakereshetsz az elmúlt 30 napban.")}
    >
      <div className="mb-6 flex flex-col gap-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Keresés hírekre…")} className="h-10 rounded-md border border-border bg-secondary px-3 text-sm outline-none focus:border-primary/50" />
        <div className="flex gap-2 overflow-x-auto">
          {([
            ["all", t("Minden hír")],
            ["ai", t("✨ AI összesített hírek")],
            ["single", t("Egyforrású hírek")],
          ] as const).map(([k, label]) => <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)} className="whitespace-nowrap">{label}</Button>)}
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {[ALL, ...CATEGORIES].map((c) => <Button key={c} size="sm" variant={category === c ? "default" : "ghost"} onClick={() => setCategory(c)} className="whitespace-nowrap">{t(c)}</Button>)}
        </div>
      </div>
      <p className="mb-4 text-xs font-bold uppercase text-muted-foreground">{list.length} {t("hír")}</p>
      <ol className="divide-y divide-border rounded-lg border border-border bg-card">
        {list.slice(0, limit).map((n) => (
          <li key={n.group_id}>
            <Link to="/hir/$id" params={{ id: newsSlug(n) }} className="group flex gap-4 p-4">
              <span className="hidden w-1 shrink-0 rounded-full bg-primary/30 transition-colors group-hover:bg-primary sm:block" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">
                  {n.is_synthesized && <span className="text-primary">✨ AI · </span>}
                  {t(n.category)} · {formatDate(n.published_at)} · {(n.sources_count ?? n.sources.length) > 1 ? `${n.sources_count ?? n.sources.length} ${t("forrás")}` : n.sources[0]?.source}
                </p>
                <h2 className="mt-1 font-display text-base font-bold leading-snug transition-colors group-hover:text-primary"><RichText text={n.title} /></h2>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground"><RichText text={n.lead} /></p>
              </div>
            </Link>
          </li>
        ))}
        {!list.length && <li className="p-8 text-center text-sm text-muted-foreground">{t("Nincs találat.")}</li>}
      </ol>
      {list.length > limit && <div className="mt-6 flex justify-center"><Button variant="outline" onClick={() => setLimit((n) => n + 100)}>{t("További hírek")}</Button></div>}
    </PageShell>
  );
}
