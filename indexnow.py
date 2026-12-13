"""IndexNow: az új és frissített AI-cikkek azonnali bejelentése a keresőknek (Bing, Yandex, Seznam, Naver...).
A ChatGPT keresője nagyrészt a Bing indexére épül, így a cikkek ott is hamarabb megjelennek.
A kulcsfájl a public/ mappában van (minden domain gyökerében elérhető)."""
import requests
import orszag
from archivalas import news_slug

KULCS = "fd9e34d74e9e9473ae04738bf51b0a4f"


def domainek() -> list:
    d = orszag.BEALLITAS["domain"]
    return list(d.values()) if isinstance(d, dict) else [d]


def urlek(cikkek: list, domain: str) -> list:
    return [f"https://{domain}/hir/{news_slug(c.get('title_hu', ''), c.get('published_at'))}" for c in cikkek if c.get("title_hu")]


def bejelent(cikkek: list) -> None:
    if not cikkek:
        return
    for domain in domainek():
        lista = urlek(cikkek, domain)[:10000]
        try:
            r = requests.post("https://api.indexnow.org/indexnow", timeout=15, json={
                "host": domain, "key": KULCS, "keyLocation": f"https://{domain}/{KULCS}.txt", "urlList": lista})
            print(f"🔎 IndexNow ({domain}): {len(lista)} cikk, válasz {r.status_code}")
        except Exception as e:  # a bejelentés nem kötelező: hiba esetén a keresők a sitemapből találják meg
            print(f"⚠️ IndexNow hiba ({domain}): {e}")


if __name__ == "__main__":
    u = urlek([{"title_hu": "Teszt cím", "published_at": 1797000000}], "hirekx.hu")
    assert u[0].startswith("https://hirekx.hu/hir/teszt-cim-"), u
    assert len(KULCS) == 32 and open(f"public/{KULCS}.txt").read() == KULCS
    print("ok")
