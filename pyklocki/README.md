# PyKlocki – Python z klocków i wyjaśnień (klasa 8)

Aplikacja w przeglądarce w stylu EduBlocks: uczeń układa program z klocków, a obok widzi:

- **kod w Pythonie** – z numerami linii i kolorowaniem składni,
- **wyjaśnienie każdej linijki po polsku** – z konkretnymi wartościami (np. „zmienna i przyjmie wartości 0, 1, 2, 3, 4”),
- **słowniczek** – krótkie podpowiedzi do symboli (`%`, `//`, `==`, `range()`…),
- **listę kroków** (opis słowny algorytmu) i **schemat blokowy** generowany z klocków (lekcja 9),
- **konsolę** – program uruchamia się w przeglądarce, `input()` działa w konsoli, błędy są tłumaczone na polski z podpowiedzią.

Kliknięcie linii kodu podświetla odpowiadający jej klocek i na odwrót.

## Uruchomienie

Wystarczy otworzyć `pyklocki/index.html` w przeglądarce (Chrome, Edge, Firefox). Działa **offline** – wszystkie biblioteki są w folderze `vendor/`.
Można też wrzucić folder `pyklocki/` na dowolny hosting (GitHub Pages, serwer szkolny).

## Lekcje i przykłady (14 tematów, 67 przykładów)

| Nr | Temat | Przykłady |
|----|-------|-----------|
| 9 | Sposoby przedstawiania algorytmów | średnia, przepis na herbatę, czy zdałeś, odliczanie |
| 10 | Pierwszy program | Witaj świecie, wizytówka, tekst czy liczba, kalkulator |
| 11 | Zmienne | przywitanie, za 5 lat, zmienna się zmienia, zamiana wartości, prostokąt |
| 12 | Instrukcja warunkowa | pełnoletność, parzystość, oceny (elif), większa liczba, bilet (and/or), zgadnij liczbę |
| 13 | Pętla for | powtórz, jak zmienia się i, tabliczka, suma 1..n, krok, choinka |
| 14 | Funkcje | bez parametrów, z parametrem, return, z warunkiem, przelicznik temperatury |
| 15 | Listy | indeksy, średnia ocen, pętla po liście, append, zmiana elementu, pętla po indeksach |
| 16 | Podzielność | test podzielności, dzielniki, liczba pierwsza, FizzBuzz, liczba doskonała |
| 17 | Algorytm Euklidesa | odejmowanie, reszta z dzielenia, krok po kroku, NWD i NWW jako funkcje |
| 18 | Cyfry liczby | % 10 i // 10, wypisz cyfry, suma cyfr, ile cyfr, palindrom |
| 19 | Wyszukiwanie liniowe | czy jest w liście, ile razy, maksimum, lista losowa, funkcja szukaj |
| 20 | Połowienie | komputer zgaduje liczbę, wyszukiwanie binarne, krok po kroku, wyścig liniowe vs binarne |
| 21 | Sortowanie przez wybieranie | indeks minimum, pełny algorytm, krok po kroku, funkcja + losowa lista |
| 22 | Sortowanie przez zliczanie | zliczanie ocen, wykres słupkowy, pełny algorytm, rzuty kostką |

Każdy przykład ma opis i zadanie „Spróbuj samodzielnie”.

## Funkcje dla ucznia

- **Zapisz / Wczytaj** – projekt jako plik `.json` (np. do oddania pracy),
- **Pobierz .py** – kod do otwarcia w IDLE (F5 uruchamia),
- **Kopiuj kod**, autozapis w przeglądarce, skrót **Ctrl+Enter** – uruchom.

## Struktura

```
pyklocki/
├── index.html      – układ strony
├── style.css       – wygląd
├── js/blocks.js    – klocki, generator Pythona, wyjaśnienia, dane schematu
├── js/lessons.js   – lekcje, teoria i przykłady (łatwo dopisać własne)
├── js/app.js       – logika: obszar roboczy, panele, uruchamianie, zapis
└── vendor/         – Blockly (Google, Apache 2.0) i Skulpt (Python w JS, MIT)
```

### Jak dodać własny przykład

W `js/lessons.js` w tablicy `examples` danej lekcji dopisz obiekt, budując program z funkcji pomocniczych:

```js
{ title: 'Kwadraty liczb', desc: 'Pętla i potęgowanie.', task: 'Wypisz sześciany.',
  blocks: P([forR('i', n(1), n(6), [print2(v('i'), ar(v('i'), '**', n(2)))])]) }
```

## Ograniczenia

- Python działa przez Skulpt (podzbiór Pythona 3) – wystarcza do materiału SP, ale nie wszystkie biblioteki są dostępne.
- Klocek „Własny kod” pozwala wpisać dowolną instrukcję – dla niej wyjaśnienie jest ogólne.
