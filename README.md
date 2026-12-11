# Hírportál – közös motor, országonkénti beállítás

Egy kód szolgál ki minden országot (hirekx.hu, később stirix.ro és a többi).
Országonként csak a beállítás és az adat különbözik.

```
orszagok/<kód>/        ← ezt szerkeszted
  beallitas.json       név, domain, nyelvek, időzóna, repó
  rss.json             {"Forrás neve": "feed URL"}
  manual_top.json      kézzel kiemelt cikkek (group_id-k)
adatok/<kód>/          ← ezt a hírfrissítés írja, kézzel ne módosítsd
  news.json            a weboldal friss hírei
  archive/             tartós cikkarchívum (régi cikkoldalak, listák)
  hirek_memoria.json   a csoportosítás memóriája
weboldalparolas.py     hírgyűjtés és csoportosítás (közös)
cikk_szintetizalas.py  AI-összefoglalók (közös)
src/                   a weboldal (közös)
```

## Hogyan választ országot

- **Hírfrissítés (GitHub Actions):** az `ORSZAG` változó. A cronjob így adja meg:
  `{"event_type": "rss-scraper-trigger", "client_payload": {"orszag": "hu"}}`.
  Ha nincs megadva, `hu`.
- **Weboldal (Cloudflare):** országonként egy projekt, mind erre a repóra kötve,
  mindegyiknél más `VITE_ORSZAG` változóval. A build előtt a `scripts/orszag.mjs`
  bemásolja az ország beállítását és híreit a `src/data/` mappába.

## Új ország felvétele

1. `orszagok/<kód>/beallitas.json` és `rss.json` (a magyar mintájára).
2. Cloudflare: új projekt erre a repóra, `VITE_ORSZAG=<kód>`, saját domain.
3. Cronjob: a két esemény (`rss-scraper-trigger` 10 percenként,
   `ai-synthesis-trigger` óránként) `"orszag": "<kód>"` payloaddal.
4. GitHub Secrets: `OPENAI_API_KEY` (közös).

## Fontos

- Az RSS-listában (`rss.json`) minden sor végén vessző van, kivéve az utolsót.
- Az adat-commitok `[skip ci]`-vel kezdődnek, így nem indítanak Cloudflare-buildet.
