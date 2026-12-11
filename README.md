# Hírportál – közös motor, országonkénti beállítás

Egy kód szolgál ki minden országot (hirekx.hu, hirx.ro + stirix.ro, később a többi).
Országonként csak a beállítás és az adat különbözik.

```
orszagok/<kód>/        ← ezt szerkeszted
  beallitas.json       név, domain, nyelvek, kategóriák, időzóna, repó
  rss.json             {"Forrás neve": "feed URL"} – a Forrásaink oldal is ebből készül
  szabalyok.py         besorolás (kategória kulcsszavak) és névjavítás
  szovegek.json        a felület fordításai nyelvenként (magyar szöveg = kulcs)
  manual_top.json      kézzel kiemelt cikkek (group_id-k)
  public/              logó, llms.txt, robots.txt (a build előtt a public/ mappába kerül)
  public-<nyelv>/      nyelvenként eltérő arculat (pl. ro: hirx.ro és stirix.ro logója)
adatok/<kód>/          ← ezt a hírfrissítés írja, kézzel ne módosítsd
  news.json            a weboldal friss hírei
  archive/             tartós cikkarchívum (régi cikkoldalak, listák)
  hirek_memoria.json   a csoportosítás memóriája
weboldalparolas.py     hírgyűjtés és csoportosítás (közös)
cikk_szintetizalas.py  AI-összefoglalók (közös); a beállítás minden nyelvén megírja
src/                   a weboldal (közös)
```

## Nyelvek

Egy országnak több nyelve lehet (`"nyelvek": ["hu", "ro"]`). A nevet és a domaint
ilyenkor nyelvenként adod meg: `"domain": {"hu": "hirx.ro", "ro": "stirix.ro"}`.

- Az AI minden cikket a beállítás összes nyelvén megír (`title_ro`, `lead_ro`, `content_ro`).
- Minden nyelv külön weboldal-kiadás a saját domainjén. A menü nyelvváltója a másik domainre visz.
- A nem magyar változat (pl. stirix.ro) a magyar böngészőt a magyar domainre küldi,
  kivéve ha a látogató a nyelvváltóval kifejezetten azt a nyelvet választotta.
- A cikkek linkje minden nyelven a magyar címből készül, így ugyanaz.
- Új felületi szövegnél: `node scripts/szovegek-ellenorzes.mjs` kiírja, mi nincs még lefordítva.

## Hogyan választ országot és nyelvet

- **Hírfrissítés (GitHub Actions):** az `ORSZAG` változó. A cronjob így adja meg:
  `{"event_type": "rss-scraper-trigger", "client_payload": {"orszag": "hu"}}`.
  Ha nincs megadva, `hu`.
- **Weboldal (Cloudflare):** nyelvenként egy projekt, mind erre a repóra kötve:
  `VITE_ORSZAG=<kód>` és több nyelvnél `VITE_NYELV=<nyelv>` (alapból az első nyelv).
  A build előtt a `scripts/orszag.mjs` bemásolja a beállítást, a híreket és az arculatot.

| Oldal | VITE_ORSZAG | VITE_NYELV |
|---|---|---|
| hirekx.hu | hu | – |
| hirx.ro | ro | hu |
| stirix.ro | ro | ro |

## Új ország felvétele

1. `orszagok/<kód>/`: `beallitas.json`, `rss.json`, `szabalyok.py`, logó a `public/`-ba
   (a magyar mintájára); nem magyar nyelvnél `szovegek.json`.
2. Cloudflare: projekt(ek) erre a repóra, a fenti változókkal, saját domainnel.
3. Cronjob: a két esemény (`rss-scraper-trigger` 10 percenként,
   `ai-synthesis-trigger` óránként) `"orszag": "<kód>"` payloaddal.
4. GitHub Secrets: `OPENAI_API_KEY` (közös).

## Fontos

- Az RSS-listában (`rss.json`) minden sor végén vessző van, kivéve az utolsót.
- Az adat-commitok `[skip ci]`-vel kezdődnek, így nem indítanak Cloudflare-buildet.
- Helyi buildnél a `scripts/orszag.mjs` felülírja a `src/data/orszag.json`-t és a
  `public/` arculati fájljait; commit előtt futtasd újra magyarral (`npm run orszag`).
