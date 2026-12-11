import orszag from "@/data/orszag.json";

/** Az ország beállítása (orszagok/<kód>/beallitas.json; a build előtt a scripts/orszag.mjs másolja ide). */
export const ORSZAG = orszag;
export const SITE_ORIGIN = `https://${orszag.domain}`;
