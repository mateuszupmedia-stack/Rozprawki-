#!/usr/bin/env python3
"""Aktualizuje plik planer/terminarz.js – mecze Lecha Poznań i Interu Mediolan.

Uruchomienie (z katalogu repozytorium):
    python3 planer/narzedzia/aktualizuj_terminarz.py

Źródła:
  * Inter – Serie A z otwartych danych openfootball (raw.githubusercontent.com),
  * Lech  – wszystkie mecze z oficjalnej strony lechpoznan.pl (+ wstępne terminy wiosny
            z pliku lech_wiosna_wstepny.json, dopóki klub nie poda dokładnych).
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
    extra = json.loads((Path(__file__).resolve().parent / "wyniki_uzupelnienia.json").read_text(encoding="utf-8")).get("inter", {})
    today = date.today().isoformat()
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
        opponent = short_name(t2 if home else t1)
        if not score and m["date"] < today:
            score = extra.get(opponent, "")
        out.append({
            "id": f"inter-{m['date']}",
            "team": "inter",
            "date": m["date"],
            "time": m.get("time", ""),
            "opponent": opponent,
            "home": "home" if home else "away",
            "comp": "Serie A",
            "round": m.get("round", "").replace("Matchday", "kolejka"),
            "score": score,
        })
    return out


# ---------------- Lech (oficjalna strona klubu) ----------------

HERE = Path(__file__).resolve().parent
LECH_URL = "https://www.lechpoznan.pl/pierwsza-druzyna,61.html"
# Rozgrywki rozpoznajemy po logo przy meczu (początek nazwy pliku obrazka).
LECH_COMPS = {
    "8b03d1": "Ekstraklasa",
    "6733d3": "Liga Europy",
    "fd4b73": "el. Ligi Mistrzów",
    "34dc08": "Superpuchar Polski",
}


def next_matches(year: int, known_dates: set) -> list:
    """Czyta blok „Następne mecze” ze strony Ekstraklasy na lechpoznan.pl."""
    import html as htmllib
    page = get("https://www.lechpoznan.pl/ekstraklasa,63.html").decode("utf-8", "replace")
    page = re.sub(r"<script.*?</script>|<style.*?</style>", "", page, flags=re.S)
    lines = [l.strip() for l in htmllib.unescape(re.sub(r"<[^>]+>", "\n", page)).split("\n") if l.strip()]
    if "Następne mecze" not in lines:
        return []
    lines = lines[lines.index("Następne mecze") + 1:]
    out = []
    for i, line in enumerate(lines[:40]):
        d = re.match(r"\w+ (\d\d)\.(\d\d) godz\.(\d\d:\d\d)", line)
        if not d or i + 3 >= len(lines) or lines[i + 2] != "vs":
            continue
        t1 = lines[i + 1]
        t2 = lines[i + 4] if lines[i + 3] == "|" else lines[i + 3]
        month = int(d[2])
        y = year + 1 if month < 7 else year
        iso = f"{y}-{d[2]}-{d[1]}"
        if iso in known_dates:
            continue
        home = "Lech" in t1
        # Czwartek = puchary (w tym sezonie Liga Europy), pozostałe dni = liga.
        weekday = date(y, month, int(d[1])).isoweekday()
        out.append({
            "id": f"lech-{iso}", "team": "lech", "date": iso, "time": d[3],
            "opponent": t2 if home else t1, "home": "home" if home else "away",
            "comp": "Liga Europy" if weekday == 4 else "Ekstraklasa", "round": "", "score": "",
        })
    return out


def fetch_lech(year: int) -> list:
    page = get(LECH_URL).decode("utf-8", "replace")
    out = []
    for item in re.findall(r'<div class="Item">(.*?)<div class="Beam">', page, flags=re.S):
        d = re.search(r"<b>(\d\d) \| (\d\d) \| (\d{4})</b>\s*([\d:]*)", item)
        teams = re.findall(r"<p>\s*<span>([^<]+)</span>\s*<span>(.*?)</span>\s*<span>([^<]+)</span>", item, flags=re.S)
        if not d or not teams:
            continue
        logo = re.search(r"rth_0x21_([0-9a-f]{6})", item)
        t1, score_html, t2 = (x.strip() for x in teams[0])
        home = "Lech" in t1
        sc = re.search(r"(\d+)<ins>:</ins>(\d+)", score_html)
        score = ""
        if sc:
            a, b = int(sc[1]), int(sc[2])
            score = f"{a}:{b}" if home else f"{b}:{a}"
        iso = f"{d[3]}-{d[2]}-{d[1]}"
        out.append({
            "id": f"lech-{iso}", "team": "lech", "date": iso, "time": d[4],
            "opponent": t2 if home else t1, "home": "home" if home else "away",
            "comp": LECH_COMPS.get(logo[1] if logo else "", "Puchar Polski"),
            "round": "", "score": score,
        })
    if not out:
        raise ValueError("nie znaleziono meczów na stronie klubu")

    # Sekcja „Następne mecze” bywa dłuższa niż lista sezonu – dopisujemy brakujące.
    try:
        out += next_matches(year, {m["date"] for m in out})
    except Exception as err:
        print(f"lech: pominięto „Następne mecze” ({err})")

    # Wiosna: wstępne terminy kolejek, dopóki klub nie poda dokładnych.
    spring = json.loads((HERE / "lech_wiosna_wstepny.json").read_text(encoding="utf-8"))
    known = {(m["opponent"], m["home"]) for m in out if m["comp"] == "Ekstraklasa" and m["date"] >= f"{year + 1}-01-01"}
    for iso, opp, where, rnd in spring["matches"]:
        if (opp, where) in known:
            continue
        out.append({
            "id": f"lech-{iso}", "team": "lech", "date": iso, "time": "",
            "opponent": opp, "home": where, "comp": "Ekstraklasa",
            "round": f"kolejka {rnd} · termin wstępny", "score": "",
        })
    return out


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
