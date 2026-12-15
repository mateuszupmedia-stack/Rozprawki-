# PY Blocks – nauka Pythona krok po kroku

Aplikacja w przeglądarce do nauki Pythona (szkoła podstawowa, lekcje 9–22; w planie kursy licealne): od klocków do zwykłego kodu w Pythonie.

## Tryby pracy

| Tryb | Do czego służy |
|------|----------------|
| 🧭 **Lekcja** | Prowadzenie krok po kroku metodą PRIMM: rozgrzewka (powtórka), przykład z etapami, **przewiduj → uruchom** (z oceną pewności), zbadaj (śledzenie), wyjaśnij własnymi słowami, zmień, zbuduj z klocków, uzupełnij, **sprawdź kod od AI**, **napisz sam** (wklejanie zablokowane, koło ratunkowe: rozsypanka), samoocena. Stopniowe podpowiedzi, rozwiązanie po 3 próbach. Pasek u góry: zielony / żółty / czerwony – widać z daleka, kto utknął. Lekcje 12, 13, 14 i 15 mają pełne ścieżki, pozostałe – automatyczne (powtórka + przykład + ćwiczenia). **Powtórki rozłożone w czasie:** rozgrzewka zawiera pytania ↺ z tematów sprzed 1, 3 i 6 lekcji wybranej klasy. |
| 🧩 **Klocki** | Układanie programu z klocków. Obok: kod Pythona z **wyjaśnieniem każdej linijki**, lista kroków, schemat blokowy, konsola. |
| ⌨️ **Edytor** | Zwykły kod Pythona (dla bardziej zaawansowanych): edytor z numerami linii i kolorowaniem, konsola, **terminal `>>>`** jak Shell w IDLE. Przycisk „Otwórz w edytorze” przenosi program z klocków. |
| 🔍 **Krok po kroku** | W klockach i w edytorze: program wykonuje się linia po linii, a **tabela śledzenia** pokazuje wartości zmiennych (zmienione – podświetlone). Odtwarzanie ▶ / ◀. |
| ✅ **Ćwiczenia** | 77 zadań sprawdzanych automatycznie: quiz, „co wypisze program?”, uzupełnij luki, popraw błąd, ułóż w kolejności, napisz program (testy). Postęp zapisuje się w przeglądarce, rozwiązanie odblokowuje się po 3 nieudanych próbach. |
| 📘 **Ściągawka** | Najważniejsze polecenia z przykładami do uruchomienia, tabela typowych błędów, praca w IDLE. |
| 🎓 **Nauczyciel** | Plan lekcji, typowe błędy uczniów, pytania do klasy z odpowiedziami, **rozwiązania wszystkich zadań „Spróbuj samodzielnie”** i **klucz do ćwiczeń**. Drukowanie klucza. |

### PIN nauczyciela (na komputerze ucznia)

W trybie Lekcja kliknij 🎓 i wpisz PIN (domyślnie **2580** – zmień w `js/path-data.js`, a potem odbuduj plik). Widać odpowiedź do kroku, wskazówki dydaktyczne i statystyki ucznia; można zaliczyć krok lub odblokować przeskakiwanie.

### Jak otworzyć panel nauczyciela

Otwórz `index.html?nauczyciel`. Zakładka 🎓 pojawi się i zostanie zapamiętana na tym komputerze (`index.html?uczen` albo przycisk w panelu ją ukrywa).
To **nie jest zabezpieczenie hasłem** (aplikacja działa bez serwera) – nie podawaj uczniom tego adresu.

Przyciski **− 75% +** na środku górnego paska zmieniają wielkość widoku – przy rzutniku użyj **+**.

## Uruchomienie

**Najprościej:** plik `PYBlocks.html` – jeden plik z całą aplikacją. Otwórz go dwuklikiem, wyślij uczniom (Teams, Classroom, mail) albo wgraj na pendrive. Działa bez internetu.
Po zmianach w kodzie odbuduj go poleceniem `python3 build-single.py`.


Wystarczy otworzyć `pyklocki/index.html` w przeglądarce (Chrome, Edge, Firefox). Działa **offline** – wszystkie biblioteki są w folderze `vendor/`.
Można też wrzucić folder `pyklocki/` na dowolny hosting (GitHub Pages, serwer szkolny).

## Instrukcje krok po kroku (klocki i pisanie)

- **Klocki:** wybór przykładu z menu „📚 Przykłady” nad planszą otwiera pustą planszę i zakładkę **Instrukcja** po lewej: z której kategorii wziąć klocek, gdzie go podłączyć, co wstawić w okienka i jak ma wyglądać kod. Krok zalicza się sam; przy błędzie karta pokazuje „Masz / Ma być”. „Gotowe klocki” (to samo menu) wczytują cały program – po PIN-ie nauczyciela.
- **Edytor:** „✍️ Pisz krok po kroku” (albo lista przykładów → „Napisz sam”). Uczeń pisze linijka po linijce. Pomoc jest stopniowana: opis słowny → 💡 szablon z ▢ → 👀 cała linijka. Spacje i rodzaj cudzysłowu nie mają znaczenia, wcięcia – tak.
- Po zbudowaniu z klocków karta proponuje „✍️ Napisz to samo w Pythonie” – most od klocków do kodu.

## Wielkość widoku, PIN i automatyczne czyszczenie

- **− 75% +** na środku górnego paska. Na dużych monitorach domyślnie 75%, na mniejszych 80–100%. Plansza klocków ma własną skalę, żeby przeciąganie było dokładne.
- **Gotowe rozwiązania** (gotowe klocki, gotowy kod w edytorze) wymagają PIN-u nauczyciela (domyślnie 2580, zmiana w `js/path-data.js`). PIN działa 10 minut.
- **Czyszczenie po 1 h:** godzinę po uruchomieniu pojawia się pasek z odliczaniem 60 s i przyciskiem „Pracuję dalej”. Aplikacja otwarta po ponad godzinie startuje czysta. Tryb `?nauczyciel` – bez czyszczenia.

## Wybór klasy

Przy pierwszym uruchomieniu pojawia się okno **„Wybierz klasę”**. Później klasę zmienia się polem **Klasa** (albo przyciskiem 🏫) na górnym pasku. Lista tematów, ścieżka „Lekcja”, ćwiczenia i licznik postępu pokazują tylko tematy wybranej klasy. Wybór zapamiętuje się na danym komputerze.

| Klasa | Tematy |
|-------|--------|
| **SP kl. 8** | lekcje 9–22 (numeracja jak w planie) |
| **LO kl. II** (zakres podstawowy) | 1. Systemy liczbowe · 2. Specyfikacja zadania i testowanie · 3–6. Pierwszy program, zmienne, if, for · 7. Funkcje · 8. Listy |
| **LO kl. III** (zakres podstawowy) | 1. Porównywanie tekstów · 2. Wyszukiwanie wzorca (naiwne) · 3. Szyfr Cezara · 4. Podzielność i liczby pierwsze · 5. NWD/NWW (Euklides) · 6. Sortowanie przez wstawianie · 7. Sortowanie bąbelkowe + porównanie sortowań · 8. Sortowanie przez wybieranie · 9. Ciąg Fibonacciego · 10. Testowanie i debugowanie |

Tematy wspólne (np. pętla for, Euklides) są w obu kursach. Nowe tematy licealne mają po 4 przykłady, 5–6 ćwiczeń i pełny materiał dla nauczyciela. Kursy i nowe lekcje są w pliku `js/lo-data.js`; kolejność tematów i grupy zmienisz w tablicy `PyCourses`. Robotykę (Arduino) pominięto, bo wymaga sprzętu.

## Nowy uczeń – przycisk 🧹 Wyczyść

Przycisk **🧹 Wyczyść** na górnym pasku usuwa z komputera wszystkie rozwiązania i postęp: klocki, kod w edytorze, szkice i wyniki ćwiczeń oraz postęp w trybie Lekcja. Zostają ustawienia komputera: wybrana klasa, temat, duży tekst i tryb nauczyciela. Kliknij go na koniec lekcji albo gdy przy komputerze siada kolejny uczeń.

## Grafika żółwia (turtle)

Program z `import turtle` rysuje w okienku **🐢 Rysunek żółwia** (prawy dolny róg; ⤢ powiększa, ✕ zamyka) – działa w Klockach, Edytorze, Ćwiczeniach i Lekcji. W przyborniku jest kategoria **Żółw** (forward/backward, left/right, penup/pendown, kolory, wypełnianie, okrąg, goto). Temat **23. Grafika żółwia** (7 przykładów, 7 ćwiczeń) jest w kursach SP kl. 8 i LO kl. II jako temat dodatkowy. Ćwiczenia z żółwiem sprawdzają pozycję i kierunek żółwia na końcu programu.

## Lekcje szkoły podstawowej (14 tematów, 67 przykładów)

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
├── js/runner.js         – uruchamianie Pythona, testy, śledzenie zmiennych, terminal
├── js/editor.js         – edytor kodu (bez bibliotek)
├── js/blocks.js         – klocki, generator Pythona, wyjaśnienia, dane schematu
├── js/lessons.js        – lekcje, teoria i przykłady
├── js/exercises-data.js – ćwiczenia (łatwo dopisać własne)
├── js/teacher-data.js   – plan lekcji, błędy, pytania, rozwiązania
├── js/lo-data.js        – tematy liceum (kl. II i III) + kursy do wyboru klasy
├── js/turtle-data.js    – temat dodatkowy: grafika żółwia
├── js/path-data.js      – pełne ścieżki „Lekcja krok po kroku” (12–15) i PIN
├── img/                 – logo i ikona karty
├── js/app.js            – nawigacja + tryb Klocki
├── js/textmode.js       – tryb Edytor i terminal
├── js/exercises.js      – tryb Ćwiczenia
├── js/reference.js      – Ściągawka i panel nauczyciela
└── vendor/         – Blockly (Google, Apache 2.0) i Skulpt (Python w JS, MIT)
```

### Jak dodać własny przykład

W `js/lessons.js` w tablicy `examples` danej lekcji dopisz obiekt, budując program z funkcji pomocniczych:

```js
{ title: 'Kwadraty liczb', desc: 'Pętla i potęgowanie.', task: 'Wypisz sześciany.',
  blocks: P([forR('i', n(1), n(6), [print2(v('i'), ar(v('i'), '**', n(2)))])]) }
```

### Jak dodać własne ćwiczenie

W `js/exercises-data.js` dopisz obiekt, np. zadanie z testami (wynik wzorcowy liczy się z rozwiązania):

```js
{ lesson: 13, type: 'write', title: 'Liczby nieparzyste', prompt: 'Wczytaj n i wypisz liczby nieparzyste od 1 do n.',
  starter: 'n = int(input())\n', solution: 'n = int(input())\nfor i in range(1, n + 1, 2):\n    print(i)',
  tests: [[7], [10]], check: 'numbers', hint: 'range z krokiem 2.' }
```

Luki w zadaniu `fill` zapisujesz jako `[[odpowiedź]]` (kilka dopuszczalnych: `[[a|b]]`).

## Zatrzymywanie programu

- Przycisk **■ Stop** (lub klawisz **Esc**) działa w klockach, edytorze i ćwiczeniach – także przy pętli bez końca i podczas czekania na `input()`.
- Program co ~40 ms oddaje sterowanie przeglądarce, więc strona nie zamarza. Konsola pokazuje ostatnie ~60 000 znaków wyniku.
- W `vendor/skulpt.min.js` jest mała łatka: `range()` nie tworzy od razu całej listy liczb (jak w prawdziwym Pythonie), więc `range(10**9)` nie zawiesza strony.
- Tryb „Krok po kroku” sam przerywa śledzenie po 1500 krokach.

## Ograniczenia

- Python działa przez Skulpt (podzbiór Pythona 3) – wystarcza do materiału SP, ale nie wszystkie biblioteki są dostępne.
- Klocek „Własny kod” pozwala wpisać dowolną instrukcję – dla niej wyjaśnienie jest ogólne.
- Postęp ćwiczeń zapisuje się tylko w przeglądarce danego komputera (bez kont i serwera). Nauczyciel nie widzi wyników uczniów zdalnie.
- W terminalu `>>>` polecenie `input()` otwiera okienko przeglądarki.
