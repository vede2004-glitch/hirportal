"""Szabad felhasználású borítókép az AI-cikkekhez.

A hírportálok saját képeit jogi okból NEM használjuk. Sorrend:
1. Wikimedia Commons: a cikk főszereplőjének (személy, intézmény, település) angol
   Wikipedia-képe, csak ha a Commonson van és szabad licencű (CC BY, CC BY-SA, CC0, közkincs).
2. Unsplash: témához illő fotó az AI által adott angol kulcsszavakra (UNSPLASH_ACCESS_KEY kell).
Ha egyik sincs, a weboldal a saját galériájából választ (src/lib/news-covers.ts).
"""
import hashlib
import os
import re
from urllib.parse import quote, unquote

import requests

UA = {"User-Agent": "hirportal/1.0 (https://github.com/vede2004-glitch/hirportal)"}
SZABAD_LICENC = re.compile(r"^(CC BY(-SA)?( \d\.\d)?|CC0|Public domain|PD.*)$", re.I)
ENGEDETT_HOSZT = ("https://upload.wikimedia.org/", "https://images.unsplash.com/")


def _html_nelkul(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s or "").strip()


def wikimedia_kep(wiki_cim: str) -> dict | None:
    if not wiki_cim:
        return None
    r = requests.get("https://en.wikipedia.org/api/rest_v1/page/summary/" + quote(wiki_cim.replace(" ", "_")), headers=UA, timeout=10)
    if r.status_code != 200:
        return None
    eredeti = (r.json().get("originalimage") or {}).get("source", "")
    # Az en.wikipedia saját (nem szabad, "fair use") képei nem a commons mappában vannak.
    if "/wikipedia/commons/" not in eredeti:
        return None
    fajl = unquote(eredeti.rsplit("/", 1)[-1])
    r = requests.get("https://commons.wikimedia.org/w/api.php", headers=UA, timeout=10, params={
        "action": "query", "titles": "File:" + fajl, "prop": "imageinfo",
        "iiprop": "extmetadata|url", "iiurlwidth": 1280, "format": "json"})
    info = next(iter(r.json().get("query", {}).get("pages", {}).values()), {}).get("imageinfo", [{}])[0]
    meta = info.get("extmetadata", {})
    licenc = _html_nelkul(meta.get("LicenseShortName", {}).get("value", ""))
    if not SZABAD_LICENC.match(licenc):
        return None
    return {"url": info.get("thumburl") or info.get("url", ""), "szerzo": _html_nelkul(meta.get("Artist", {}).get("value", ""))[:80] or "Wikimedia Commons",
            "forras": "Wikimedia Commons", "licenc": licenc, "link": info.get("descriptionurl", "")}


def unsplash_kep(kulcsszavak: str, group_id: str) -> dict | None:
    kulcs = os.environ.get("UNSPLASH_ACCESS_KEY")
    if not kulcs or not kulcsszavak:
        return None
    auth = {"Authorization": f"Client-ID {kulcs}"}
    r = requests.get("https://api.unsplash.com/search/photos", headers=auth, timeout=10,
                     params={"query": kulcsszavak, "per_page": 8, "orientation": "landscape", "content_filter": "high"})
    fotok = r.json().get("results", []) if r.status_code == 200 else []
    if not fotok:
        return None
    # Ugyanarra a kulcsszóra se legyen minden cikkben ugyanaz a kép.
    f = fotok[int(hashlib.md5(group_id.encode()).hexdigest(), 16) % len(fotok)]
    # Az Unsplash szabálya: a kép felhasználását a download_location hívásával jelezni kell.
    requests.get(f["links"]["download_location"], headers=auth, timeout=10)
    utm = "?utm_source=hirportal&utm_medium=referral"
    return {"url": f["urls"]["regular"], "szerzo": f.get("user", {}).get("name", "")[:80], "forras": "Unsplash",
            "licenc": "Unsplash License", "link": f["links"]["html"] + utm}


def kep_keresese(wiki_cim: str, kulcsszavak: str, group_id: str) -> dict | None:
    for keres in (lambda: wikimedia_kep(wiki_cim), lambda: unsplash_kep(kulcsszavak, group_id)):
        try:
            kep = keres()
        except Exception as e:  # a kép nem kötelező: hiba esetén a galéria marad
            print(f"⚠️ Képkeresés hiba ({group_id}): {e}")
            kep = None
        if kep and kep["url"].startswith(ENGEDETT_HOSZT):
            return kep
    return None


if __name__ == "__main__":
    assert SZABAD_LICENC.match("CC BY-SA 4.0") and SZABAD_LICENC.match("CC0") and SZABAD_LICENC.match("Public domain")
    assert not SZABAD_LICENC.match("CC BY-NC 2.0") and not SZABAD_LICENC.match("Fair use")
    assert _html_nelkul('<a href="x">Jane Doe</a>') == "Jane Doe"
    print("ok")
