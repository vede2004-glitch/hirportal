"""Románia (stirix.ro / hirx.ro): besorolás, kategóriák, névjavítás."""
import re


# Mint a régi román oldalon: az AI-cikk a hírgyűjtő kategóriáját kapja (forrás alapján, pl. Erdély),
# az AI nem írja felül.
AI_KATEGORIA = False

CATEGORIES = {
    "Sport": ["foci", "labdarúgás", "mérkőzés", "bajnokság", "edző", "győzelem", "vereség", "liga", "kupa", "meccs", "gól", "kézilabda", "kosárlabda", "jégkorong", "hoki", "fotbal", "meci", "campionat"],
    "Politika": ["kormány", "parlament", "választás", "párt", "politika", "tanács", "polgármester", "miniszter", "szenátus", "döntés", "törvény", "rmdsz", "psd", "pnl", "usr", "aur", "guvern", "alegeri", "primar"],
    "Gazdaság": ["pénz", "euró", "lej", "infláció", "befektetés", "gazdaság", "cégek", "üzlet", "piac", "drágulás", "árak", "bank", "fizetés", "bér", "bani", "inflatie", "investitii", "economie"],
    "Kultúra": ["színház", "múzeum", "koncert", "kiállítás", "könyv", "irodalom", "zene", "művészet", "fesztivál", "egyház", "teatru", "muzeu", "carte", "muzica", "biserica"],
    "Erdély": ["erdély", "székelyföld", "kolozsvár", "marosvásárhely", "csíkszereda", "sepsiszentgyörgy", "székelyudvarhely", "nagyvárad", "szatmárnémeti", "brassó", "hargita", "kovászna", "maros"],
    "Bulvár": ["sztár", "celeb", "szerelem", "szakítás", "házasság", "botrány", "vedeta", "scandal", "divort", "cancan", "showbiz", "horoszkóp"]
}

def classify_article(title, summary, source_name):
    text = f"{title} {summary}".lower()

    crime_education_keywords = [
        "rendőrség", "bántalmazás", "letartóztatás", "bíróság", "miniszter", 
        "iskola", "profesor", "politie", "dosar penal", "reţinut", "agresat", "tanár"
    ]
    if any(kw in text for kw in crime_education_keywords):
        if any(w in text for w in ["erdély", "timișoara", "temesvár", "kolozsvár", "marosvásárhely", "székelyföld"]):
            return "Erdély"
        return "Általános"

    if source_name in ["Szatmári sporthírek", "Székely Sport", "Maszol Sport", "GSP - Gazeta Sporturilor"]:
        return "Sport"
    if source_name in ["Maszol Gazdaság", "Economedia", "Ziarul Financiar"]:
        return "Gazdaság"
    if source_name in ["Click.ro", "Cancan.ro", "Maszol Életmód"]:
        return "Bulvár"
    if source_name in ["Udvarhelyi Hírportál (UH.ro)", "Hargita Népe", "PresaSM (Szatmár)", "Szatmári Friss Újság", "Vásárhely.ma", "Átlátszó Erdély", "Ebihoreanul (Nagyvárad/Bihar)"]:
        return "Erdély"

    for category, keywords in CATEGORIES.items():
        if any(re.search(r'\b' + re.escape(kw) + r'\b', text) for kw in keywords):
            return category

    return "Általános"

def fix_names(text: str) -> str:
    """Romániai és erdélyi városnevek, valamint nevek helyesírási korrekciója a magyar változathoz."""
    if not text:
        return text

    replacements = {
        "Peter Magyar": "Magyar Péter",
        "Péter Magyar": "Magyar Péter",
        "Viktor Orbán": "Orbán Viktor",
        "Cluj-Napoca": "Kolozsvár",
        "Cluj": "Kolozsvár",
        "Oradea": "Nagyvárad",
        "Târgu Mureș": "Marosvásárhely",
        "Târgu-Mureș": "Marosvásárhely",
        "Targu Mures": "Marosvásárhely",
        "Timisoara": "Temesvár",
        "Timișoara": "Temesvár",
        "Brașov": "Brassó",
        "Brasov": "Brassó",
        "Sibiu": "Nagyszeben",
        "Satu Mare": "Szatmárnémeti",
        "Baia Mare": "Nagybánya",
        "Bistrița": "Beszterce",
        "Sfântu Gheorghe": "Sepsiszentgyörgy",
        "Miercurea Ciuc": "Csíkszereda",
        "Odorheiu Secuiesc": "Székelyudvarhely",
        "Zalău": "Zilah",
        "Alba Iulia": "Gyulafehérvár",
        "Sighișoara": "Segesvár",
    }
    
    for wrong, correct in replacements.items():
        if wrong in text:
            text = text.replace(wrong, correct)
            
    return text
