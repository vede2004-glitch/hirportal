"""Melyik ország adataival dolgozik a futás: az ORSZAG környezeti változó (alapértelmezés: hu).

orszagok/<kód>/  – beállítások, RSS-lista, kézi toplista (ezeket szerkeszted)
adatok/<kód>/    – a futások által írt adatok (news.json, memória, archívum)
"""
import json
import os

KOD = os.environ.get("ORSZAG", "hu")
BEALLITAS_MAPPA = os.path.join("orszagok", KOD)
ADAT_MAPPA = os.path.join("adatok", KOD)

with open(os.path.join(BEALLITAS_MAPPA, "beallitas.json"), encoding="utf-8") as f:
    BEALLITAS = json.load(f)


def beallitas_ut(nev: str) -> str:
    return os.path.join(BEALLITAS_MAPPA, nev)


def adat_ut(nev: str) -> str:
    return os.path.join(ADAT_MAPPA, nev)

NYELVEK = BEALLITAS.get("nyelvek", ["hu"])

# Az ország saját szabályai (besorolás, kategóriák, névjavítás): orszagok/<kód>/szabalyok.py
import importlib.util as _ilu

_spec = _ilu.spec_from_file_location(f"szabalyok_{KOD}", beallitas_ut("szabalyok.py"))
szabalyok = _ilu.module_from_spec(_spec)
_spec.loader.exec_module(szabalyok)
