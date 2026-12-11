import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, GitMerge, Link2, Rss, Sparkles } from "lucide-react";
import { PageShell, glass, meta } from "@/components/PageShell";
import { ORSZAG, t } from "@/lib/domains";

export const Route = createFileRoute("/forrasok")({
  head: () => meta("Forrásaink & Átláthatóság", "A figyelt magyar hírforrások, és hogyan készülnek az AI-összesített hírek."),
  component: Sources,
});


function Sources() {
  const steps = [[Rss, t("Gyűjtés"), t("Az alábbi források RSS-csatornáit olvassuk.")], [GitMerge, t("Csoportosítás"), t("Az ugyanarról szóló cikkeket összekapcsoljuk.")], [Sparkles, t("AI összefoglaló"), t("Az AI több forrásból semleges összefoglalót ír.")], [Link2, t("Hivatkozás"), t("Minden hír végén ott vannak az eredeti források linkjei.")]];
  return (
    <PageShell eyebrow={t("Forrásaink & Átláthatóság")} title={t("Honnan jönnek a híreink")} intro={t("A források megjelölését soha nem változtatjuk meg: minden hír az eredeti kiadványhoz vezet.")}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([I, t, d], i) => { const Icon = I as typeof Rss; return (
          <div key={t as string} className={glass}><div className="flex items-center justify-between"><Icon className="size-6 text-primary" /><span className="font-display text-3xl font-bold text-muted-foreground/40">0{i + 1}</span></div><h3 className="mt-4 font-display font-bold">{t as string}</h3><p className="mt-2 text-sm text-muted-foreground">{d as string}</p></div>
        ); })}
      </div>
      <h2 className="mt-14 font-display text-2xl font-bold">{t("Figyelt források")}</h2>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ORSZAG.forrasok.map(([name, url]) => (
          <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card/70 p-5 text-center transition-colors hover:border-primary/50">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/15 font-display text-lg font-bold text-primary">{name.slice(0, 2)}</span>
            <span className="text-sm font-bold group-hover:text-primary">{name}</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-muted-foreground">{new URL(url).hostname.replace(/^www\./, "")} <ExternalLink className="size-3" /></span>
          </a>
        ))}
      </div>
    </PageShell>
  );
}
