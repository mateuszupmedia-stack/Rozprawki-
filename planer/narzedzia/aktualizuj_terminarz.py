#!/usr/bin/env python3
"""Aktualizuje plik planer/terminarz.js – mecze Lecha Poznań i Interu Mediolan.

Uruchomienie (z katalogu repozytorium):
    python3 planer/narzedzia/aktualizuj_terminarz.py

Źródła:
  * Inter – Serie A z otwartych danych openfootball (raw.githubusercontent.com),
  * Lech  – Ekstraklasa z 90minut.pl (jeśli strona jest osiągalna).
Gdy któreś źródło nie odpowiada, zostają mecze tej drużyny z poprzedniej wersji pliku.
"""
import json
import re
import sys
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "terminarz.js"
PREFIX = "window.TERMINARZ = "
UA = {"User-Agent": "planer-terminarz/1.0"}


def season_start_year(today: date) -> int:
    """Sezon piłkarski zaczyna się latem: w grudniu 2026 trwa sezon 2026/27."""
    return today.year if today.month >= 7 else today.year - 1


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


# ---------------- Inter (openfootball) ----------------

def short_name(name: str) -> str:
    """'US Sassuolo Calcio' -> 'Sassuolo', 'AC Milan' -> 'Milan'."""
    special = {"AC Milan": "Milan", "AS Roma": "Roma", "SS Lazio": "Lazio", "SSC Napoli": "Napoli",
               "Juventus FC": "Juventus", "Atalanta BC": "Atalanta", "ACF Fiorentina": "Fiorentina"}
    if name in special:
        return special[name]
    name = re.sub(r"\b(FC|AC|AS|US|SS|SSC|ACF|BC|CFC|Calcio|\d{4})\b", "", name)
    return re.sub(r"\s+", " ", name).strip()


def fetch_inter(year: int) -> list:
    url = f"https://raw.githubusercontent.com/openfootball/football.json/master/{year}-{str(year + 1)[-2:]}/it.1.json"
    data = json.loads(get(url))
    out = []
    for m in data["matches"]:
        t1, t2 = m["team1"], m["team2"]
        if "Internazionale" not in t1 + t2:
            continue
        home = "Internazionale" in t1
        ft = (m.get("score") or {}).get("ft")
        score = ""
        if ft:
            ours, theirs = (ft[0], ft[1]) if home else (ft[1], ft[0])
            score = f"{ours}:{theirs}"
        out.append({
            "id": f"inter-{m['date']}",
            "team": "inter",
            "date": m["date"],
            "time": m.get("time", ""),
            "opponent": short_name(t2 if home else t1),
            "home": "home" if home else "away",
            "comp": "Serie A",
            "round": m.get("round", "").replace("Matchday", "kolejka"),
            "score": score,
        })
    return out


# ---------------- Lech (90minut.pl) ----------------

def fetch_lech(year: int) -> list:
    """Parsuje terminarz Lecha z 90minut.pl. Rzuca wyjątek, gdy się nie uda."""
    raise NotImplementedError("Parser 90minut.pl dodawany po uzyskaniu dostępu do strony")


def main() -> int:
    year = season_start_year(date.today())
    previous = json.loads(OUT.read_text(encoding="utf-8").removeprefix(PREFIX).rstrip().rstrip(";")) if OUT.exists() else {"matches": []}
    matches, sources = [], {}
    for team, fetch in (("inter", fetch_inter), ("lech", fetch_lech)):
        try:
            got = fetch(year)
            if not got:
                raise ValueError("brak meczów")
            matches += got
            sources[team] = f"aktualne ({len(got)} meczów)"
        except Exception as err:  # źródło niedostępne – zostawiamy poprzednie dane
            old = [m for m in previous.get("matches", []) if m["team"] == team]
            matches += old
            sources[team] = f"bez zmian ({err.__class__.__name__}: {err})"
    matches.sort(key=lambda m: (m["date"], m.get("time", "")))
    # Plik .js (a nie .json), żeby działał też po otwarciu index.html prosto z dysku.
    payload = json.dumps({
        "updated": datetime.now(timezone.utc).isoformat(timespec="minutes"),
        "season": f"{year}/{str(year + 1)[-2:]}",
        "matches": matches,
    }, ensure_ascii=False, indent=1).replace("<", "\\u003c")
    OUT.write_text(PREFIX + payload + ";\n", encoding="utf-8")
    for team, info in sources.items():
        print(f"{team}: {info}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
