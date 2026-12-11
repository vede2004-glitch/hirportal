import orszag from "@/data/orszag.json";

/** Az ország és a nyelv beállítása (a build előtt a scripts/orszag.mjs írja a src/data/orszag.json-ba). */
export type Orszag = {
  kod: string;
  nyelv: string;
  nyelvek: string[];
  nev: string;
  domain: string;
  domainek: Record<string, string>;
  idozona: string;
  repo: string;
  kategoriak: string[];
  szovegek: Record<string, string>;
  forrasok: [string, string][];
};

export const ORSZAG = orszag as unknown as Orszag;
export const NYELV = ORSZAG.nyelv;
export const SITE_ORIGIN = `https://${ORSZAG.domain}`;

const LOCALE: Record<string, string> = { hu: "hu-HU", ro: "ro-RO" };
export const LOCALE_KOD = LOCALE[NYELV] ?? NYELV;

/** Felületi szöveg az oldal nyelvén: a magyar szöveg a kulcs, fordítás híján magyarul marad. */
export const t = (hu: string) => ORSZAG.szovegek[hu] ?? hu;

/** A többi nyelv változata (nyelvváltó, hreflang). */
export const MASIK_NYELVEK = ORSZAG.nyelvek.filter((l) => l !== NYELV && ORSZAG.domainek[l]);
