# Mój ogród – planer Kingi

Osobisty planer w stylu „ogrodu nawyków”: każdy odhaczony nawyk to kwiat, który zakwita w krajobrazie.

## Co jest w środku

| Zakładka | Do czego |
|---|---|
| **Dziś** | Powitanie (raz po polsku, raz po włosku), ogród nawyków, woda, słówko dnia, dzisiejsze korepetycje, najbliższy mecz, szkoła |
| **Kalendarz** | Korepetycje, mecze Lecha i Interu, terminy w szkole i cele w jednym widoku |
| **Cele** | Cele na 2027 z kamieniami milowymi albo licznikiem („Dlaczego to ważne”, ikona, obszar życia, termin) |
| **Dziennik** | Nastrój + kilka zdań na koniec dnia |
| **Szkoła** | Prace do sprawdzenia, przygotowanie lekcji, link do Sprawdzacza rozprawek |
| **Korepetycje** | Uczniowie (angielski/polski), stałe terminy, lekcje, zarobki i nieopłacone lekcje |
| **Włoski** | Minuty nauki, seria dni, fiszki, własne słówka |
| **Kibic** | Mecze Lecha i Interu: odliczanie, wyniki, forma; motywy Kolejorz i Nerazzurri |
| **Niedzielny reset** | 4 kroki: podsumowanie, oczyszczenie głowy, cele, plan na tydzień |
| **Osiągnięcia** | Poziomy ogrodu (XP) i 20 odznak |

## Jak uruchomić

- Lokalnie: otwórz `planer/index.html` w przeglądarce.
- Na telefonie: włącz GitHub Pages dla repozytorium i otwórz adres `…/planer/`, potem „Dodaj do ekranu głównego”.

Dane zapisują się w przeglądarce (localStorage). Kopię zapasową zrobisz w **Ustawienia → Pobierz kopię**.

Terminów meczów aplikacja nie pobiera sama – wpisuje się je ręcznie z terminarza.

## Terminarz meczów

Plik `terminarz.js` jest generowany skryptem:

```bash
python3 planer/narzedzia/aktualizuj_terminarz.py
```

- **Inter** – Serie A z otwartych danych [openfootball](https://github.com/openfootball/football.json).
- **Lech** – parser 90minut.pl do dodania (strona była niedostępna z sesji). Do tego czasu mecze Lecha dodaje się w aplikacji przyciskiem „+ mecz”.

Strona na claude.ai nie może sama pobierać danych z internetu, dlatego terminarz jest dołączony jako plik i odświeżany skryptem.
Wyniki, których brakuje w danych, można wpisać w zakładce Kibic („Wynik”).
