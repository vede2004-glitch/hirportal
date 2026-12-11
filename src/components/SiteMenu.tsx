import { Link } from "@tanstack/react-router";
import { HeartHandshake, Info, Languages, Library, Menu, MessageSquareWarning, Moon, Newspaper, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { setTheme, useTheme } from "@/lib/theme";
import { MASIK_NYELVEK, NYELV, ORSZAG, t } from "@/lib/domains";

const NYELV_NEV: Record<string, string> = { hu: "Magyar", ro: "Română", sk: "Slovenčina", de: "Deutsch", en: "English" };

const items = [
  { to: "/", hu: t("Friss hírek (főoldal)"), icon: Newspaper },
  { to: "/friss", hu: t("Top hírek"), icon: Newspaper },
  { to: "/hirfolyam", hu: t("Hírfolyam"), icon: Newspaper },
  { to: "/osszes", hu: t("Minden hír (archívum)"), icon: Library },
  { to: "/tamogatas", hu: t("Támogatás"), icon: HeartHandshake },
  { to: "/visszajelzes", hu: t("Visszajelzés & Hibabejelentés"), icon: MessageSquareWarning },
  { to: "/forrasok", hu: t("Forrásaink & Átláthatóság"), icon: Library },
  { to: "/rolunk", hu: t("Rólunk"), icon: Info },
] as const;

export function SiteMenu() {
  const theme = useTheme();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" aria-label={t("Menü")}><Menu className="size-4" /></Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80 border-border bg-background">
        <SheetHeader><SheetTitle className="font-display">{t("Menü")}</SheetTitle></SheetHeader>
        <nav className="mt-6 flex flex-col gap-1">
          {items.map(({ to, hu, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: true }} activeProps={{ className: "bg-secondary text-primary" }} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold transition-colors hover:bg-secondary">
              <Icon className="size-4 text-primary" />{hu}
            </Link>
          ))}
        </nav>
        <div className="mt-8 border-t border-border pt-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{t("Beállítások")}</p>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm">{t("Téma")}</span>
            <div className="flex rounded-full border border-border p-1">
              <Button size="sm" variant={theme === "dark" ? "default" : "ghost"} className="h-8 rounded-full" onClick={() => setTheme("dark")}><Moon className="size-4" />{t("Sötét")}</Button>
              <Button size="sm" variant={theme === "light" ? "default" : "ghost"} className="h-8 rounded-full" onClick={() => setTheme("light")}><Sun className="size-4" />{t("Világos")}</Button>
            </div>
          </div>
          {MASIK_NYELVEK.length > 0 && (
            <div className="mt-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm"><Languages className="size-4" />{t("Nyelv")}</span>
              {/* A nyelvi változatok külön domainen futnak: a váltás ugyanarra az oldalra visz a másik domainen. */}
              <div className="flex rounded-full border border-border p-1">
                {ORSZAG.nyelvek.filter((l) => ORSZAG.domainek[l]).map((l) => l === NYELV
                  ? <Button key={l} size="sm" className="h-8 rounded-full" aria-current="true">{NYELV_NEV[l] ?? l}</Button>
                  : <Button key={l} size="sm" variant="ghost" className="h-8 rounded-full" asChild><a href={`https://${ORSZAG.domainek[l]}${typeof window === "undefined" ? "/" : window.location.pathname}`} hrefLang={l} onClick={(e) => { e.currentTarget.href = `https://${ORSZAG.domainek[l]}${window.location.pathname}?nyelv=${l}`; }}>{NYELV_NEV[l] ?? l}</a></Button>)}
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
