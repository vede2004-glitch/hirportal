"""Magyarország (hirekx.hu): besorolás, kategóriák, névjavítás."""
import re

KATEGORIAK = ["Politika", "Gazdaság", "Sport", "Kultúra", "Bulvár", "Általános"]

CATEGORIES = {
    "Politika": [
        "kormány", "parlament", "választás", "párt", "politika", "miniszter", "miniszterelnök", 
        "törvény", "fidesz", "kdnp", "tisza párt", "momentum", "mi hazánk",
        "brüsszel", "orbán", "szijjártó", "magyar péter", "gyurcsány", "ellenzék", 
        "szavazás", "frakció", "országgyűlés", "polgármester", "főpolgármester", "képviselő",
        "parlamenti", "ügyészség", "ötpárti", "politikus", "kabinet", "államtitkár", "voks",
        "demokrata", "republikánus", "trump", "biden", "fehér ház", "kongresszus", "szankció",
        "hadsereg", "honvédség", "nato", "putin", "zelenszkij"
    ],
    "Gazdaság": ["pénz", "euró", "forint", "huf", "infláció", "befektetés", "gazdaság", "cégek", "üzlet", "piac", "drágulás", "árak", "bank", "fizetés", "bér", "kamat", "mnb", "tőzsde", "gázár", "benzin"],
    "Sport": ["foci", "labdarúgás", "mérkőzés", "bajnokság", "edző", "győzelem", "vereség", "liga", "kupa", "meccs", "gól", "kézilabda", "kosárlabda", "jégkorong", "hoki", "formai-1", "f1", "tenisz"],
    "Kultúra": ["színház", "múzeum", "koncert", "kiállítás", "könyv", "irodalom", "zene", "művészet", "fesztivál", "egyház", "film", "mozi", "színész", "tech", "ai", "apple", "google", "szoftver"],
    "Bulvár": ["sztár", "celeb", "szerelem", "szakítás", "házasság", "botrány", "showbiz", "horoszkóp", "tv2", "rtl", "duna tv"],
    "Általános": [
        "időjárás", "baleset", "katasztrófavédelem", "rendőrség", "máv", "közlekedés", 
        "iskola", "oktatás", "kórház", "egészségügy", "felújítás", "bírság", "tűzoltó"
    ]
}

def is_political_text(text):
    text_lower = text.lower()
    return any(re.search(r'\b' + re.escape(kw) + r'\b', text_lower) for kw in CATEGORIES["Politika"])

def classify_article(title, summary, source_name):
    """Kategória egy cikkhez.

    1. A tematikus források (sport, gazdaság, bulvár, tech) rovata dönt – egy
       sportcikk akkor is Sport, ha szerepel benne a "kormány" szó.
    2. Ezután a politikai kulcsszavak a CÍMBEN (a lead gyakran említ politikát
       mellékesen, ezért az nem elég a Politika besoroláshoz).
    3. Végül a többi kategória kulcsszavai címben + leadben.
    Az általános hírforrások (Telex, 444, RTL…) már nem kerülnek automatikusan
    a Politika kategóriába.
    """
    if "Sport" in source_name or source_name in ["Nemzeti Sport", "M4 Sport"]:
        return "Sport"
    if "Gazdaság" in source_name or source_name in ["Portfolio - Befektetés", "Világgazdaság"]:
        return "Gazdaság"
    if source_name in ["Blikk", "Bors", "Femina", "Velvet", "Ripost", "NLC (Nők Lapja Café)"]:
        return "Bulvár"
    if "Tech" in source_name or source_name in ["HWSW", "Prohardver", "Rakéta.hu", "PC World"]:
        return "Kultúra"

    if is_political_text(title):
        return "Politika"

    text_lower = f"{title} {summary}".lower()
    for category, keywords in CATEGORIES.items():
        if category in ["Politika", "Általános"]:
            continue
        if any(re.search(r'\b' + re.escape(kw) + r'\b', text_lower) for kw in keywords):
            return category

    return "Általános"

def fix_names(text: str) -> str:
    """Biztonsági védőháló a leggyakoribb félreírt magyar nevek javítására."""
    if not text:
        return text
    replacements = {
        "Peter Magyar": "Magyar Péter",
        "Péter Magyar": "Magyar Péter",
        "Viktor Orbán": "Orbán Viktor",
    }
    for wrong, correct in replacements.items():
        if wrong in text:
            text = text.replace(wrong, correct)
    return text
