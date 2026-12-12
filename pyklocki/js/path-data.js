/* =========================================================
   PY Blocks – ścieżki „Lekcja krok po kroku”.
   Lekcje bez wpisu tutaj dostają ścieżkę automatyczną
   (przykład z wyjaśnieniami + ćwiczenia tematu).

   PIN nauczyciela (podgląd odpowiedzi na komputerze ucznia):
   zmień poniżej przed udostępnieniem pliku uczniom.

   Rodzaje kroków (pola):
     warmup      questions: [{ q, code?, options: [[tekst, dlaczego_źle]], correct, explain }]
     learn       code, labels {nr_linii: 'etap'}, notes {nr_linii: 'opis'}, check: { q, options, correct, explain }
     predict     code, inputs?, options: [[wynik, dlaczego_źle]], correct, explain   (bez options – wpisywanie)
     investigate code, inputs?, questions: [{ q, a: ['odp', 'inna_dopuszczalna'], hint }]
     explain     code?, q, model (wzorcowa odpowiedź)
     quiz        q, code?, options, correct, explain
     modify/fix  start, solution, tests, check?, harness?
     write       start, solution, tests, check?, noPaste?, lifeline? (koło ratunkowe – rozsypanka)
     fill        code z lukami [[odp|inna]], tests?
     parsons     code (poprawna kolejność), tests?
     blocks      toolbox: [typy klocków], startBlocks?, solution, tests, check?
     aicheck     prompt (prośba do AI), start (kod od AI z błędem), options, correct, solution, tests
     summary     (dodawany automatycznie) – samoocena celów z pola goals
   Każdy krok: title, text (HTML), hints: [...], teacher (HTML – widzi tylko nauczyciel).
   ========================================================= */
window.PyPathConfig = { pin: '2580' };

window.PyPaths = {
  // =========================================================
  //  LEKCJA 12 – INSTRUKCJA WARUNKOWA
  // =========================================================
  12: {
    intro: 'Instrukcja if pozwala programowi podejmować decyzje. Dziś przewidujesz, które instrukcje się wykonają, badasz warunki z elif, and i or, a na końcu sam piszesz program z kilkoma przypadkami.',
    goals: [
      'Wiem, kiedy wykona się blok if, a kiedy blok else.',
      'Rozumiem, że w if / elif / else wykonuje się tylko JEDNA gałąź – pierwsza spełniona.',
      'Odróżniam and (oba warunki) od or (wystarczy jeden).',
      'Potrafię ułożyć warunki elif w dobrej kolejności.',
      'Umiem samodzielnie napisać program z if / elif / else.'
    ],
    steps: [
      { type: 'warmup', title: 'Rozgrzewka: zmienne i dane',
        text: 'Trzy pytania z poprzednich lekcji – przypomnienie przed nowym tematem.',
        questions: [
          { q: 'Co wypisze program?', code: 'a = "5"\nb = "3"\nprint(a + b)', options: [['8', 'a i b są w cudzysłowie – to teksty, a nie liczby.'], ['53', ''], ['a + b', 'Python oblicza wyrażenie – nie wypisuje go dosłownie.'], ['błąd', 'Teksty można łączyć znakiem + – to poprawny kod.']], correct: 1, explain: '+ dla tekstów to sklejanie: "5" + "3" = "53".' },
          { q: 'Jaka jest wartość x na końcu?', code: 'x = 10\nx = x - 4\nx = x * 2', options: [['10', 'Kolejne linie zmieniają x.'], ['6', 'To wartość po drugiej linii – jest jeszcze trzecia.'], ['12', ''], ['16', 'Najpierw 10 − 4 = 6, potem 6 · 2.']], correct: 2, explain: '10 → 6 → 12. Każde przypisanie zastępuje starą wartość.' },
          { q: 'Po co piszemy int(input(...))?', options: [['Żeby program szybciej działał', 'Chodzi o typ danych, a nie szybkość.'], ['Żeby wczytany tekst zamienić na liczbę i móc na niej liczyć', ''], ['Żeby wypisać liczbę', 'Do wypisywania służy print.'], ['Bez int program się nie uruchomi', 'Uruchomi się, ale wczytany tekst nie będzie liczbą.']], correct: 1, explain: 'input zawsze zwraca tekst. int() zamienia go na liczbę całkowitą.' }
        ],
        teacher: 'Pytanie 1 to klasyczna pułapka „tekst czy liczba”. Jeśli dużo osób wybierze 8 – wróć na chwilę do typów danych.' },

      { type: 'learn', title: 'if / else – przykład z opisem',
        text: 'Przeczytaj program z opisami. Uruchom go dwa razy: raz wpisz 15, raz 20. Co się zmienia?',
        code: 'wiek = int(input("Ile masz lat? "))\nif wiek >= 18:\n    print("Jesteś pełnoletni")\nelse:\n    print("Jesteś niepełnoletni")\nprint("Dziękuję!")',
        labels: { 1: 'ETAP 1: dane', 2: 'ETAP 2: pytanie (warunek)', 3: 'gdy TAK', 4: 'w przeciwnym razie', 5: 'gdy NIE', 6: 'ETAP 3: zawsze' },
        notes: { 1: 'Wczytujemy wiek jako liczbę – tylko liczby da się porównywać z 18.', 2: 'Warunek: czy wiek jest większy lub równy 18? Wynik to True albo False. Na końcu dwukropek!', 3: 'Wykona się TYLKO, gdy warunek jest prawdziwy (True). Wcięcie = należy do if.', 4: 'else – „w przeciwnym razie”. Też z dwukropkiem, bez warunku.', 5: 'Wykona się TYLKO, gdy warunek był fałszywy (False).', 6: 'Brak wcięcia – ta linia wykona się zawsze, niezależnie od warunku.' },
        check: { q: 'Co wypisze program, gdy użytkownik wpisze 18?', options: [['Jesteś niepełnoletni\nDziękuję!', '>= znaczy „większe LUB równe” – 18 spełnia warunek.'], ['Jesteś pełnoletni\nDziękuję!', ''], ['Jesteś pełnoletni', 'Ostatnia linia nie ma wcięcia – wykona się zawsze.'], ['Jesteś pełnoletni\nJesteś niepełnoletni\nDziękuję!', 'Wykonuje się tylko JEDNA gałąź: albo if, albo else.']], correct: 1, explain: '18 >= 18 to True, więc wykona się blok if. Linia bez wcięcia wykona się zawsze.' },
        teacher: 'Zapytaj: „Dla jakiej najmniejszej liczby program wypisze «pełnoletni»?”. Sprawdź, czy uczniowie odróżniają > od >=.' },

      { type: 'predict', title: 'Która gałąź wygra?',
        text: 'Przewidź wynik, zanim uruchomisz. Uwaga: kilka warunków może być prawdziwych!',
        code: 't = 25\nif t > 30:\n    print("upał")\nelif t > 20:\n    print("ciepło")\nelif t > 10:\n    print("chłodno")\nelse:\n    print("zimno")',
        options: [['upał', '25 nie jest większe od 30.'], ['ciepło', ''], ['ciepło\nchłodno', 't > 10 też jest prawdą, ale po pierwszej spełnionej gałęzi Python pomija resztę.'], ['zimno', 'else wykona się tylko, gdy ŻADEN warunek nie był spełniony.']], correct: 1,
        explain: 'Python sprawdza warunki od góry i wykonuje tylko PIERWSZĄ spełnioną gałąź. Resztę pomija.',
        teacher: 'Odpowiedź C to najczęstszy błąd. Poproś o 🔍 Krok po kroku – widać, że po „ciepło” program przeskakuje na koniec.' },

      { type: 'predict', title: 'and czy or?',
        code: 'x = 7\nif x > 5 and x % 2 == 0:\n    print("A")\nif x > 5 or x % 2 == 0:\n    print("B")\nprint("C")',
        options: [['A\nB\nC', 'and wymaga, by OBA warunki były prawdziwe – 7 nie jest parzyste.'], ['B\nC', ''], ['C', 'or wystarczy JEDEN prawdziwy warunek – 7 > 5 to prawda.'], ['A\nC', 'Sprawdź jeszcze raz pierwszy warunek – czy 7 % 2 == 0?']], correct: 1,
        explain: '7 > 5 to True, 7 % 2 == 0 to False. True and False = False, True or False = True.',
        teacher: 'Tu są dwa osobne if-y (nie elif) – oba są sprawdzane. Dobre pytanie: „Co się zmieni dla x = 8?” (A, B, C).' },

      { type: 'investigate', title: 'Zbadaj: oceny z punktów',
        text: 'Uruchom program dla 75 punktów (wpisane automatycznie). Odpowiedz na pytania – możesz użyć <b>🔍 Krok po kroku</b>.',
        code: 'punkty = int(input("Punkty: "))\nif punkty >= 90:\n    ocena = 5\nelif punkty >= 70:\n    ocena = 4\nelif punkty >= 50:\n    ocena = 3\nelse:\n    ocena = 2\nprint("Ocena:", ocena)',
        inputs: [75],
        questions: [
          { q: 'Jaką ocenę dostanie uczeń z 75 punktami?', a: ['4', 'cztery'], hint: 'Sprawdzaj warunki od góry: czy 75 >= 90? czy 75 >= 70?' },
          { q: 'Ile warunków Python sprawdzi dla 75 punktów?', a: ['2', 'dwa'], hint: 'Po pierwszym prawdziwym warunku reszta jest pomijana.' },
          { q: 'Jaka jest najmniejsza liczba punktów na ocenę 4?', a: ['70', 'siedemdziesiąt'], hint: 'Spójrz na warunek przy ocena = 4.' },
          { q: 'Jaką ocenę dostanie ktoś z dokładnie 90 punktami?', a: ['5', 'pięć'], hint: '>= oznacza „większe lub równe”.' }
        ],
        explain: 'Łańcuch elif to „schodki”: od najwyższego progu w dół. Pierwszy spełniony warunek decyduje.',
        teacher: 'Pytanie 2 sprawdza, czy uczeń rozumie, że po spełnionym warunku reszta nie jest sprawdzana (odpowiedź 2, a nie 3 czy 4).' },

      { type: 'explain', title: 'Wyjaśnij: kolejność warunków',
        code: 'punkty = int(input("Punkty: "))\nif punkty >= 50:\n    ocena = 3\nelif punkty >= 70:\n    ocena = 4\nelif punkty >= 90:\n    ocena = 5\nelse:\n    ocena = 2\nprint("Ocena:", ocena)',
        q: 'Ktoś odwrócił kolejność warunków. Jaką ocenę dostanie teraz uczeń z 95 punktami? Dlaczego?',
        model: 'Dostanie 3, bo pierwszy warunek punkty >= 50 jest prawdziwy dla 95 i Python nie sprawdza już kolejnych elif. Każdy, kto ma co najmniej 50 punktów, dostanie 3. Warunki elif trzeba układać od najostrzejszego (najwyższy próg) do najsłabszego.',
        teacher: 'Uczeń może sprawdzić odpowiedź w edytorze. Szukaj w odpowiedzi: „pierwszy spełniony”, „reszta pomijana”.' },

      { type: 'modify', title: 'Zmień: ocena celująca',
        text: 'Dodaj ocenę <b>6</b> dla co najmniej <b>98</b> punktów. Pomyśl, w którym miejscu łańcucha musi stanąć nowy warunek.',
        start: 'punkty = int(input("Punkty: "))\nif punkty >= 90:\n    ocena = 5\nelif punkty >= 70:\n    ocena = 4\nelif punkty >= 50:\n    ocena = 3\nelse:\n    ocena = 2\nprint("Ocena:", ocena)',
        solution: 'punkty = int(input("Punkty: "))\nif punkty >= 98:\n    ocena = 6\nelif punkty >= 90:\n    ocena = 5\nelif punkty >= 70:\n    ocena = 4\nelif punkty >= 50:\n    ocena = 3\nelse:\n    ocena = 2\nprint("Ocena:", ocena)',
        tests: [[99], [95], [40]],
        hints: ['Nowy warunek musi być sprawdzony jako PIERWSZY – inaczej 99 punktów „złapie” warunek >= 90.', 'Zmień pierwsze if na if punkty >= 98: ocena = 6, a dotychczasowe if zamień na elif.'],
        explain: 'Najwyższy próg zawsze na górze. Pierwszy warunek to if, kolejne to elif.',
        teacher: 'Typowy błąd: dopisanie elif punkty >= 98 na końcu – wtedy 99 pkt daje 5. Zapytaj: „Który warunek Python sprawdzi pierwszy dla 99?”.' },

      { type: 'blocks', title: 'Zbuduj z klocków: parzysta czy nieparzysta',
        text: 'Ułóż program, który wczyta liczbę całkowitą i wypisze <b>parzysta</b> albo <b>nieparzysta</b>.',
        toolbox: ['py_set', 'py_input_int', 'py_if_else', 'py_compare', 'py_arith', 'py_get', 'py_num', 'py_print', 'py_text'],
        solution: 'n = int(input("Podaj liczbę: "))\nif n % 2 == 0:\n    print("parzysta")\nelse:\n    print("nieparzysta")',
        tests: [[4], [7], [0]], check: 'loose',
        hints: ['Liczba parzysta ma resztę 0 z dzielenia przez 2: n % 2 == 0.', 'Klocki: zapisz w n wczytaną liczbę → „jeżeli… w przeciwnym razie” → w warunku porównanie (n % 2) == 0.'],
        explain: '% daje resztę z dzielenia. Reszta 0 przy dzieleniu przez 2 = liczba parzysta.',
        teacher: 'Zero też jest parzyste – test z 0 to sprawdza. Jeśli uczeń pyta – świetna okazja do rozmowy.' },

      { type: 'fill', title: 'Uzupełnij: większa z dwóch',
        text: 'Uzupełnij luki: program wypisuje większą liczbę, a gdy są równe – napis „równe”.',
        code: 'a = int(input("a: "))\nb = int(input("b: "))\nif a [[>]] b:\n    print(a)\n[[elif]] a < b:\n    print(b)\n[[else]]:\n    print("równe")',
        tests: [[3, 8]],
        hints: ['Pierwsza luka to znak porównania: kiedy wypisujemy a?', 'Druga gałąź z warunkiem to elif, ostatnia bez warunku – else.'],
        explain: 'Trzy przypadki: a większe, b większe, równe. Ostatni nie potrzebuje warunku – to „wszystko inne”.',
        teacher: 'Zapytaj, czy kolejność gałęzi ma tu znaczenie (nie – warunki się wykluczają). Porównaj z zadaniem o ocenach.' },

      { type: 'aicheck', title: 'Sprawdź kod od AI: bilet ulgowy',
        text: 'Uczeń poprosił AI o program. Sprawdź, czy kod robi to, o co prosił – zanim go uruchomisz.',
        prompt: 'Napisz program: bilet ulgowy dla osób poniżej 18 lat oraz od 65 lat w górę, dla pozostałych bilet normalny.',
        start: 'wiek = int(input("Wiek: "))\nif wiek < 18 and wiek >= 65:\n    print("ulgowy")\nelse:\n    print("normalny")',
        q: 'Czy ten kod jest poprawny?',
        options: [['Tak, wszystko się zgadza.', 'Sprawdź w głowie: czy ktoś może mieć jednocześnie mniej niż 18 i co najmniej 65 lat?'], ['Nie – nikt nie dostanie biletu ulgowego, bo zamiast or jest and.', ''], ['Nie – brakuje elif.', 'Dwa przypadki (ulgowy / normalny) wystarczą: if i else.'], ['Nie – program ma błąd składni.', 'Składnia jest poprawna. Problem jest w logice.']], correct: 1,
        explain: 'and wymaga spełnienia obu warunków naraz – to niemożliwe. Wystarczy jeden: or.',
        solution: 'wiek = int(input("Wiek: "))\nif wiek < 18 or wiek >= 65:\n    print("ulgowy")\nelse:\n    print("normalny")',
        tests: [[10], [30], [70], [65]], check: 'loose',
        hints: ['Popraw jedno słowo w warunku.'],
        teacher: 'Wniosek: AI często myli and/or. Przypadki brzegowe (17, 18, 64, 65) warto testować zawsze.' },

      { type: 'write', title: 'Napisz sam: jaka pogoda?',
        text: 'Wczytaj temperaturę (liczba całkowita) i wypisz jedno słowo:<ul><li><b>mróz</b> – poniżej 0,</li><li><b>zimno</b> – od 0 do 15,</li><li><b>ciepło</b> – od 16 do 25,</li><li><b>upał</b> – powyżej 25.</li></ul>',
        start: '', noPaste: true, lifeline: true,
        solution: 't = int(input("Temperatura: "))\nif t < 0:\n    print("mróz")\nelif t <= 15:\n    print("zimno")\nelif t <= 25:\n    print("ciepło")\nelse:\n    print("upał")',
        tests: [[-5], [0], [15], [16], [25], [30]], check: 'loose',
        hints: ['Zacznij od: t = int(input("Temperatura: "))', 'Cztery przypadki = if, dwa razy elif i else. Uważaj na granice: 15 to jeszcze „zimno”, 25 to jeszcze „ciepło”.'],
        explain: 'Wczytanie → if / elif / elif / else. Testy sprawdzają granice: 0, 15, 16, 25.',
        teacher: 'Krok „jak na sprawdzianie”. Jeśli test 15 lub 25 nie przechodzi – zapytaj o różnicę między < i <=.' }
    ]
  },

  // =========================================================
  //  LEKCJA 14 – FUNKCJE
  // =========================================================
  14: {
    intro: 'Funkcja to nazwany kawałek kodu, który można wywoływać wiele razy. Dziś odkryjesz, co robi def, czym różni się print od return i jak funkcja przyjmuje dane.',
    goals: [
      'Wiem, że def tylko definiuje funkcję – kod wykona się dopiero przy wywołaniu.',
      'Rozumiem, czym jest parametr i argument.',
      'Odróżniam print (wypisuje) od return (oddaje wynik).',
      'Wiem, że zmienne z wnętrza funkcji nie są widoczne poza nią.',
      'Potrafię samodzielnie napisać funkcję z return.'
    ],
    steps: [
      { type: 'warmup', title: 'Rozgrzewka: pętla for',
        text: 'Trzy pytania o pętle – przydadzą się dziś w funkcjach.',
        questions: [
          { q: 'Co wypisze program?', code: 'for i in range(1, 4):\n    print(i * 2)', options: [['2\n4\n6', ''], ['0\n2\n4', 'range(1, 4) zaczyna od 1.'], ['2\n4\n6\n8', 'Koniec (4) nie jest wliczany.'], ['1\n2\n3', 'Wypisujemy i * 2, a nie i.']], correct: 0, explain: 'i przyjmuje 1, 2, 3 – wypisujemy ich podwojenia.' },
          { q: 'Jaka jest wartość suma na końcu?', code: 'suma = 0\nfor i in range(3):\n    suma = suma + 2', options: [['2', 'Dodawanie jest w pętli – wykona się kilka razy.'], ['3', 'Do sumy dodajemy 2, a nie 1.'], ['6', ''], ['0', 'Pętla zmienia sumę.']], correct: 2, explain: 'Trzy obroty, w każdym +2: 0 → 2 → 4 → 6.' },
          { q: 'Ile liczb da range(2, 7)?', options: [['7', 'Start to 2, a koniec nie jest wliczany.'], ['5', ''], ['6', 'Policz: 2, 3, 4, 5, 6.'], ['2', '2 to start, nie liczba elementów.']], correct: 1, explain: '2, 3, 4, 5, 6 – czyli 7 − 2 = 5 liczb.' }
        ],
        teacher: 'Pytanie 3: reguła „stop − start”. Jeśli są błędy – krótko 🔍 Krok po kroku na rzutniku.' },

      { type: 'learn', title: 'Pierwsza funkcja – przykład z opisem',
        text: 'Przeczytaj program z opisami i uruchom go. Zwróć uwagę: ile razy wykona się wnętrze funkcji?',
        code: 'def przywitaj(imie):\n    print("Cześć,", imie)\n    print("Miłego dnia!")\n\nprzywitaj("Ola")\nprzywitaj("Kuba")',
        labels: { 1: 'DEFINICJA: nazwa i parametr', 2: 'ciało funkcji (wcięcie)', 5: 'WYWOŁANIE z argumentem' },
        notes: { 1: 'def tworzy funkcję przywitaj. imie to PARAMETR – „pudełko”, do którego trafi wartość podana przy wywołaniu. Sam def niczego nie wypisuje!', 2: 'Wcięte linie to ciało funkcji – wykonają się przy każdym wywołaniu.', 3: 'Też należy do funkcji (wcięcie).', 5: 'Wywołanie: Python skacze do def, a imie = "Ola". Po skończeniu wraca tutaj.', 6: 'Drugie wywołanie – tym razem imie = "Kuba".' },
        check: { q: 'Ile razy na ekranie pojawi się „Miłego dnia!”?', options: [['0 razy – def niczego nie wykonuje', 'def tylko definiuje, ale niżej są dwa wywołania.'], ['1 raz', 'Funkcję wywołujemy dwa razy.'], ['2 razy', ''], ['3 razy', 'Policz wywołania (linie bez wcięcia z nazwą funkcji).']], correct: 2, explain: 'Każde wywołanie wykonuje całe ciało funkcji. Dwa wywołania = dwa razy „Miłego dnia!”.' },
        teacher: 'Kluczowe zdanie lekcji: <b>def = przepis, wywołanie = gotowanie</b>. Poproś o 🔍 Krok po kroku – widać skok do funkcji i powrót.' },

      { type: 'predict', title: 'return oddaje wynik',
        code: 'def kwadrat(x):\n    return x * x\n\nprint(kwadrat(3) + kwadrat(4))',
        options: [['25', ''], ['9\n16', 'return niczego nie wypisuje – tylko oddaje wynik. Wypisuje print w ostatniej linii.'], ['7', 'Funkcja zwraca kwadraty: 9 i 16.'], ['3 * 3 + 4 * 4', 'Python oblicza wyrażenie, a nie wypisuje go.']], correct: 0,
        explain: 'kwadrat(3) zwraca 9, kwadrat(4) zwraca 16. Wyniki można dodać jak zwykłe liczby: 25.',
        teacher: 'Dobre porównanie: return jest jak „odpowiedź” funkcji, której można użyć dalej w obliczeniach.' },

      { type: 'predict', title: 'print czy return?',
        code: 'def dodaj(a, b):\n    print(a + b)\n\nwynik = dodaj(2, 3)\nprint(wynik)',
        options: [['5\n5', 'Funkcja nic nie zwraca (nie ma return) – wynik nie dostaje 5.'], ['5\nNone', ''], ['5', 'Ostatnia linia też coś wypisze.'], ['None', 'print w funkcji wypisze 5 przy wywołaniu.']], correct: 1,
        explain: 'Funkcja wypisuje 5, ale niczego nie zwraca. Funkcja bez return zwraca None („nic”).',
        teacher: 'Najważniejsza różnica lekcji. Zapytaj: „Jak zmienić funkcję, żeby wynik miał wartość 5?” (return a + b).' },

      { type: 'investigate', title: 'Zbadaj: pole prostokąta',
        text: 'Odpowiedz na pytania. Użyj <b>🔍 Krok po kroku</b> – obserwuj zmienne a, b i pole.',
        code: 'def pole_prostokata(a, b):\n    pole = a * b\n    return pole\n\np1 = pole_prostokata(3, 4)\np2 = pole_prostokata(5, 2)\nprint(p1 + p2)',
        labels: { 1: 'definicja', 5: 'wywołania' },
        questions: [
          { q: 'Ile razy wykona się linia 2 (pole = a * b)?', a: ['2', 'dwa'], hint: 'Ile razy wywołujemy funkcję?' },
          { q: 'Jaką wartość ma a podczas DRUGIEGO wywołania?', a: ['5', 'pięć'], hint: 'Argumenty trafiają do parametrów po kolei: pierwszy do a, drugi do b.' },
          { q: 'Jaka jest wartość p1?', a: ['12', 'dwanaście'], hint: '3 · 4 = ?' },
          { q: 'Co wypisze program?', a: ['22'], hint: 'p1 + p2 = 12 + 10.' }
        ],
        explain: 'Przy każdym wywołaniu parametry dostają nowe wartości, a return oddaje wynik do programu głównego.',
        teacher: 'Pokaż w tabeli śledzenia, że zmienne a, b, pole „znikają” po wyjściu z funkcji – to wstęp do kolejnego kroku.' },

      { type: 'explain', title: 'Wyjaśnij: zmienna w funkcji',
        code: 'def pole_prostokata(a, b):\n    pole = a * b\n    return pole\n\np1 = pole_prostokata(3, 4)\nprint(pole)',
        q: 'Ten program kończy się błędem NameError w ostatniej linii. Dlaczego zmienna pole „nie istnieje”? Jak poprawić ostatnią linię?',
        model: 'pole to zmienna lokalna – istnieje tylko wewnątrz funkcji, w trakcie jej wykonywania. Poza funkcją jej nie ma. Wynik wychodzi z funkcji przez return i został zapisany w p1, więc trzeba napisać print(p1).',
        teacher: 'Pojęcie: <b>zmienna lokalna</b>. Uczeń może sprawdzić błąd w edytorze. Szukaj słów: „tylko w funkcji”, „return”, „p1”.' },

      { type: 'modify', title: 'Zmień: dodaj funkcję obwodu',
        text: 'Dopisz funkcję <code>obwod_prostokata(a, b)</code>, która zwraca obwód (2·a + 2·b). Na końcu programu wypisz w nowej linii obwód prostokąta 3 × 4.',
        start: 'def pole_prostokata(a, b):\n    pole = a * b\n    return pole\n\np1 = pole_prostokata(3, 4)\np2 = pole_prostokata(5, 2)\nprint(p1 + p2)',
        solution: 'def pole_prostokata(a, b):\n    pole = a * b\n    return pole\n\ndef obwod_prostokata(a, b):\n    return 2 * a + 2 * b\n\np1 = pole_prostokata(3, 4)\np2 = pole_prostokata(5, 2)\nprint(p1 + p2)\nprint(obwod_prostokata(3, 4))',
        tests: [[]],
        hints: ['Nowa funkcja wygląda prawie tak samo jak pole_prostokata – zmienia się tylko wzór.', 'Na końcu: print(obwod_prostokata(3, 4)) – powinno wyjść 14.'],
        explain: 'Funkcje definiujemy na górze, wywołujemy niżej. Program wypisze 22 i 14.',
        teacher: 'Jeśli uczeń wpisze obwód „na sztywno” (print(14)) – zapytaj, co się stanie dla prostokąta 10 × 7.' },

      { type: 'blocks', title: 'Zbuduj z klocków: sześcian',
        text: 'Ułóż funkcję <code>szescian(x)</code>, która <b>zwraca</b> x · x · x. Potem wypisz <code>szescian(2)</code> i <code>szescian(5)</code>, każdy w osobnej linii.',
        toolbox: ['py_def', 'py_return', 'py_arith', 'py_get', 'py_num', 'py_print', 'py_call_expr'],
        solution: 'def szescian(x):\n    return x * x * x\n\nprint(szescian(2))\nprint(szescian(5))',
        tests: [[]],
        hints: ['Klocek def: nazwa szescian, parametr x. W środku klocek „return” z działaniem x * x * x.', 'Do wypisania użyj klocka print z klockiem „wynik funkcji” – nazwa szescian, argument 2.'],
        explain: 'Wynik: 8 i 125. Funkcja raz zdefiniowana – używana dwa razy z różnymi argumentami.',
        teacher: 'Działanie x * x * x wymaga dwóch klocków działania jeden w drugim – dobra okazja, by porozmawiać o kolejności obliczeń. Można też x ** 3.' },

      { type: 'fill', title: 'Uzupełnij: większa z dwóch',
        text: 'Uzupełnij funkcję, która zwraca większą z dwóch liczb, i wywołaj ją.',
        code: 'def max2(a, b):\n    if a > b:\n        [[return]] a\n    return [[b]]\n\nprint([[max2]](7, 12))',
        hints: ['Funkcja ma ODDAĆ wynik – jakie słowo to robi?', 'Gdy a nie jest większe, zwracamy drugą liczbę.'],
        explain: 'return od razu kończy funkcję. Jeśli a > b, druga linia z return już się nie wykona.',
        teacher: 'Ciekawostka do omówienia: dlaczego nie potrzeba tu else? (return kończy funkcję).' },

      { type: 'aicheck', title: 'Sprawdź kod od AI: średnia',
        text: 'AI napisało funkcję. Zanim jej zaufasz – policz wynik w głowie.',
        prompt: 'Napisz funkcję srednia(a, b, c), która zwraca średnią trzech liczb.',
        start: 'def srednia(a, b, c):\n    return a + b + c / 3\n\nprint(srednia(3, 4, 5))',
        q: 'Czy funkcja liczy średnią poprawnie?',
        options: [['Tak, wszystko się zgadza.', 'Policz: 3 + 4 + 5 / 3 – co Python liczy najpierw?'], ['Nie – brakuje nawiasu: przez 3 dzielone jest tylko c.', ''], ['Nie – powinno być // zamiast /.', '// obcina część ułamkową – średnia może być ułamkiem.'], ['Nie – zamiast return powinno być print.', 'return jest dobry – funkcja ma ZWRACAĆ wynik.']], correct: 1,
        explain: 'Dzielenie ma pierwszeństwo przed dodawaniem: a + b + (c / 3). Potrzebny nawias: (a + b + c) / 3.',
        solution: 'def srednia(a, b, c):\n    return (a + b + c) / 3\n\nprint(srednia(3, 4, 5))',
        tests: [[]],
        hints: ['Dodaj nawias, żeby najpierw policzyć sumę.'],
        teacher: 'Kolejność działań jak w matematyce. AI często gubi nawiasy – testuj wynik na prostych liczbach (3, 4, 5 → 4).' },

      { type: 'write', title: 'Napisz sam: czy pełnoletni?',
        text: 'Napisz funkcję <code>czy_pelnoletni(wiek)</code>, która <b>zwraca</b> True, gdy wiek wynosi co najmniej 18, a w przeciwnym razie False. Sprawdzarka wywoła ją dla 17, 18 i 40.',
        start: 'def czy_pelnoletni(wiek):\n    # Twój kod\n    return False\n', noPaste: true, lifeline: true,
        solution: 'def czy_pelnoletni(wiek):\n    if wiek >= 18:\n        return True\n    return False\n',
        harness: '\nprint(czy_pelnoletni(17))\nprint(czy_pelnoletni(18))\nprint(czy_pelnoletni(40))',
        tests: [[]],
        hints: ['W funkcji użyj if: jeśli wiek >= 18 – return True.', 'Po if (bez wcięcia w if) – return False. Krócej: return wiek >= 18.'],
        explain: 'Funkcja zwraca wartość logiczną. Najkrótsza wersja: return wiek >= 18.',
        teacher: 'Pokaż obie wersje (if/return i return wiek >= 18) – porównanie zwraca True/False samo w sobie.' }
    ]
  },

  // =========================================================
  //  LEKCJA 15 – LISTY
  // =========================================================
  15: {
    intro: 'Lista przechowuje wiele wartości pod jedną nazwą. Dziś odczytujesz elementy po indeksie, przechodzisz po liście pętlą, szukasz największej wartości i budujesz własne listy.',
    goals: [
      'Wiem, że indeksy liczymy od 0, a ostatni element ma indeks len(lista) − 1.',
      'Umiem przejść po liście pętlą for x in lista.',
      'Potrafię znaleźć największy element i policzyć średnią.',
      'Umiem dodać element do listy (append).',
      'Potrafię samodzielnie napisać program z listą.'
    ],
    steps: [
      { type: 'warmup', title: 'Rozgrzewka: funkcje',
        text: 'Trzy pytania o funkcje z poprzedniej lekcji.',
        questions: [
          { q: 'Co wypisze program?', code: 'def f(x):\n    return x + 1\n\nprint(f(f(1)))', options: [['2', 'Funkcja jest wywołana dwa razy – wynik pierwszego wywołania trafia do drugiego.'], ['3', ''], ['1', 'Każde wywołanie dodaje 1.'], ['f(f(1))', 'Python oblicza wywołania.']], correct: 1, explain: 'f(1) = 2, potem f(2) = 3.' },
          { q: 'Co zwraca funkcja, która nie ma instrukcji return?', options: [['0', 'Nie zero – specjalną wartość „nic”.'], ['None', ''], ['Pusty tekst ""', 'To nie tekst – to wartość „nic”.'], ['Ostatnią wypisaną wartość', 'print tylko wypisuje – nie zwraca.']], correct: 1, explain: 'Funkcja bez return zwraca None.' },
          { q: 'Która linia WYWOŁUJE funkcję?', code: 'def pole(a):\n    return a * a\n\nwynik = pole(5)', options: [['def pole(a):', 'To definicja – sama niczego nie wykonuje.'], ['return a * a', 'To wnętrze funkcji.'], ['wynik = pole(5)', ''], ['Żadna', 'Przyjrzyj się ostatniej linii.']], correct: 2, explain: 'Wywołanie to nazwa funkcji z nawiasami i argumentami poza definicją.' }
        ],
        teacher: 'Pytanie 1 (zagnieżdżone wywołanie) jest trudniejsze – jeśli wiele osób się myli, rozpisz na tablicy f(1) → 2 → f(2) → 3.' },

      { type: 'learn', title: 'Lista – przykład z opisem',
        text: 'Przeczytaj program z opisami i uruchom go. Zwróć uwagę na numerację elementów.',
        code: 'oceny = [5, 3, 4, 6]\nprint(oceny[0])\nprint(oceny[3])\nprint(len(oceny))\noceny.append(2)\nprint(oceny)',
        labels: { 1: 'tworzymy listę', 2: 'odczyt po indeksie', 4: 'długość listy', 5: 'dodanie na koniec' },
        notes: { 1: 'Lista 4 elementów w nawiasach kwadratowych, oddzielonych przecinkami.', 2: 'Indeks 0 = PIERWSZY element (5). Indeksy liczymy od zera!', 3: 'Indeks 3 = czwarty, czyli ostatni element (6).', 4: 'len() podaje liczbę elementów: 4.', 5: 'append dopisuje 2 na końcu listy – teraz ma 5 elementów.', 6: 'Wypisuje całą listę w nawiasach kwadratowych.' },
        check: { q: 'Jaki indeks ma w liście oceny element 4?', options: [['2', ''], ['3', 'Liczymy od 0: 5 ma indeks 0, 3 ma indeks 1…'], ['4', 'To wartość elementu, a nie jego numer.'], ['1', '3 ma indeks 1 – 4 jest dalej.']], correct: 0, explain: '[5, 3, 4, 6] – indeksy 0, 1, 2, 3. Element 4 ma indeks 2.' },
        teacher: 'Kluczowe: <b>indeks ≠ wartość</b> i <b>liczymy od 0</b>. Pokaż na tablicy szufladki z numerami 0–3.' },

      { type: 'predict', title: 'Indeksy w obliczeniach',
        code: 't = [10, 20, 30, 40]\nprint(t[1] + t[len(t) - 1])',
        options: [['60', ''], ['50', 't[1] to drugi element (20), nie pierwszy.'], ['70', 'Ostatni element ma indeks len(t) − 1 = 3.'], ['błąd', 'len(t) − 1 = 3 – taki indeks istnieje.']], correct: 0,
        explain: 't[1] = 20, len(t) − 1 = 3, t[3] = 40. Razem 60.',
        teacher: 'Wzór na ostatni element <code>lista[len(lista) - 1]</code> wróci w kroku „Sprawdź kod od AI”.' },

      { type: 'predict', title: 'Pętla po liście',
        code: 'liczby = [3, 8, 1, 6]\nfor x in liczby:\n    if x > 4:\n        print(x)',
        options: [['8\n6', ''], ['3\n8\n1\n6', 'print jest wewnątrz if – wypisze tylko liczby większe od 4.'], ['8', 'Pętla sprawdza WSZYSTKIE elementy – także 6.'], ['3\n1', 'Wypisujemy liczby WIĘKSZE od 4, a nie mniejsze.']], correct: 0,
        explain: 'x przyjmuje kolejno 3, 8, 1, 6. Warunek x > 4 spełniają 8 i 6.',
        teacher: 'Zwróć uwagę na podwójne wcięcie: print należy do if, a if do pętli.' },

      { type: 'investigate', title: 'Zbadaj: najwyższa temperatura',
        text: 'Program szuka największej wartości w liście. Odpowiedz na pytania – użyj <b>🔍 Krok po kroku</b> i obserwuj zmienne t oraz najw.',
        code: 'temp = [12, 15, 9, 18, 14]\nnajw = temp[0]\nfor t in temp:\n    if t > najw:\n        najw = t\nprint(najw)',
        labels: { 2: 'kandydat na maksimum', 3: 'sprawdź każdy element', 6: 'wynik' },
        questions: [
          { q: 'Ile razy wykona się linia 4 (sprawdzenie if)?', a: ['5', 'pięć'], hint: 'Ile elementów ma lista?' },
          { q: 'Ile razy ZMIENI się wartość najw w pętli (linia 5)?', a: ['2', 'dwa'], hint: 'najw zmienia się tylko, gdy trafimy na większą liczbę: 15? 9? 18? 14?' },
          { q: 'Jaka jest wartość najw po TRZECIM obrocie pętli?', a: ['15'], hint: 'Po elementach 12, 15, 9.' },
          { q: 'Co wypisze program?', a: ['18'], hint: 'Największa liczba w liście.' }
        ],
        explain: 'Algorytm maksimum: zapamiętaj pierwszy element, potem porównuj z każdym kolejnym i podmieniaj, gdy znajdziesz większy.',
        teacher: 'Ten algorytm wraca w lekcji 19 (wyszukiwanie) i 21 (sortowanie). Warto, by uczniowie umieli go „opowiedzieć”.' },

      { type: 'explain', title: 'Wyjaśnij: od czego zacząć?',
        code: 'temp = [-5, -2, -9]\nnajw = 0\nfor t in temp:\n    if t > najw:\n        najw = t\nprint(najw)',
        q: 'Ktoś zmienił start na najw = 0. Co wypisze program dla listy [-5, -2, -9]? Dlaczego to błąd i jak go uniknąć?',
        model: 'Wypisze 0, bo żadna liczba ujemna nie jest większa od 0, więc najw się nie zmieni. 0 w ogóle nie ma w liście. Dlatego zaczynamy od pierwszego elementu: najw = temp[0] – wtedy wynik zawsze jest elementem listy.',
        teacher: 'To przypadek brzegowy – ten sam błąd pojawia się w kodzie od AI. Szukaj słów: „liczby ujemne”, „pierwszy element”.' },

      { type: 'modify', title: 'Zmień: najniższa temperatura',
        text: 'Zmień program tak, aby znajdował i wypisywał <b>najniższą</b> temperaturę.',
        start: 'temp = [12, 15, 9, 18, 14]\nnajw = temp[0]\nfor t in temp:\n    if t > najw:\n        najw = t\nprint(najw)',
        solution: 'temp = [12, 15, 9, 18, 14]\nnajm = temp[0]\nfor t in temp:\n    if t < najm:\n        najm = t\nprint(najm)',
        tests: [[]],
        hints: ['Wystarczy zmienić jeden znak porównania.', 'Dla porządku zmień też nazwę zmiennej na najm (najmniejsza).'],
        explain: 'Minimum szukamy tak samo jak maksimum – zmienia się tylko kierunek porównania.',
        teacher: 'Jeśli uczeń użył min(temp) – zaliczone, ale poproś też o wersję z pętlą (tego wymaga sprawdzian).' },

      { type: 'blocks', title: 'Zbuduj z klocków: lista kwadratów',
        text: 'Ułóż program, który tworzy <b>pustą listę</b>, w pętli dodaje do niej kwadraty liczb od 1 do 5 i na końcu wypisuje listę: <code>[1, 4, 9, 16, 25]</code>.',
        toolbox: ['py_set', 'py_list_empty', 'py_for_range2', 'py_list_append', 'py_arith', 'py_get', 'py_num', 'py_print'],
        solution: 'kwadraty = []\nfor i in range(1, 6):\n    kwadraty.append(i * i)\nprint(kwadraty)',
        tests: [[]],
        hints: ['Najpierw: zapisz w zmiennej kwadraty pustą listę.', 'Pętla od 1 do 6 (koniec niewliczany), w środku „dodaj na koniec” wartość i * i. print – PO pętli (bez wcięcia).'],
        explain: 'Wzorzec „pusta lista + append w pętli” to sposób na budowanie list krok po kroku.',
        teacher: 'Częsty błąd: print w środku pętli (5 wypisań). Zapytaj: „ile razy chcemy wypisać listę?”.' },

      { type: 'fill', title: 'Uzupełnij: średnia ocen',
        text: 'Uzupełnij luki – program liczy średnią ocen.',
        code: 'oceny = [4, 5, 3, 6]\nsuma = 0\nfor o in [[oceny]]:\n    suma = suma + [[o]]\nprint(suma / [[len]](oceny))',
        hints: ['Pętla przechodzi po liście ocen.', 'Średnia = suma podzielona przez liczbę elementów.'],
        explain: 'Suma 18, 4 oceny → średnia 4.5.',
        teacher: 'Można pokazać skrót sum(oceny) / len(oceny) – ale na sprawdzianie często trzeba pętli.' },

      { type: 'aicheck', title: 'Sprawdź kod od AI: ostatni element',
        text: 'AI miało napisać program wypisujący ostatni element listy. Sprawdź kod, zanim go uruchomisz.',
        prompt: 'Napisz program, który wypisze ostatni element listy imion.',
        start: 'imiona = ["Ola", "Kuba", "Ala"]\nprint(imiona[len(imiona)])',
        q: 'Czy ten kod zadziała?',
        options: [['Tak, wypisze „Ala”.', 'Jaki jest indeks ostatniego elementu listy 3-elementowej?'], ['Nie – indeks len(imiona) jest poza listą; ostatni ma indeks len − 1.', ''], ['Nie – lista tekstów nie ma długości.', 'len działa dla każdej listy.'], ['Nie – powinno być imiona[3].', 'imiona[3] to ten sam błąd – indeksy to 0, 1, 2.']], correct: 1,
        explain: 'Lista ma 3 elementy o indeksach 0, 1, 2. imiona[3] → IndexError.',
        solution: 'imiona = ["Ola", "Kuba", "Ala"]\nprint(imiona[len(imiona) - 1])',
        tests: [[]],
        hints: ['Odejmij 1 od indeksu.'],
        teacher: 'IndexError to najczęstszy błąd przy listach. Warto pokazać uczniom komunikat błędu i jego polskie wyjaśnienie w konsoli.' },

      { type: 'write', title: 'Napisz sam: suma parzystych',
        text: 'Wczytaj liczbę <b>n</b>, a potem <b>n</b> liczb całkowitych (każdą w osobnej linii) i zapisz je w liście. Wypisz <b>sumę liczb parzystych</b> z listy. Np. dla liczb 2, 5, 8 wynik to 10.',
        start: '', noPaste: true, lifeline: true,
        solution: 'n = int(input("Ile liczb? "))\nliczby = []\nfor i in range(n):\n    liczby.append(int(input()))\nsuma = 0\nfor x in liczby:\n    if x % 2 == 0:\n        suma = suma + x\nprint(suma)',
        tests: [[3, 2, 5, 8], [4, 1, 3, 5, 7], [2, 1, 6]], check: 'numbers',
        hints: ['Część 1: pusta lista i pętla n razy z append(int(input())).', 'Część 2: akumulator suma = 0 i pętla po liście z warunkiem x % 2 == 0.'],
        explain: 'Dwa wzorce w jednym programie: budowanie listy i akumulator z warunkiem.',
        teacher: 'Krok „jak na sprawdzianie”. Test 2 (same nieparzyste → 0) sprawdza, czy suma startuje od 0.' }
    ]
  },


  13: {
    intro: 'Pętla for powtarza instrukcje. Dziś: przewidujesz, badasz, zmieniasz i piszesz pętle – najpierw z klocków, potem samodzielnie w Pythonie.',
    goals: [
      'Wiem, ile razy wykona się pętla for i in range(a, b) i jakie wartości przyjmie i.',
      'Rozróżniam, co jest w środku pętli (wcięcie), a co po niej.',
      'Umiem użyć akumulatora (suma = 0, a w pętli suma = suma + i).',
      'Potrafię napisać pętlę for samodzielnie w Pythonie.',
      'Sprawdzam kod (także od AI), zanim mu zaufam.'
    ],
    steps: [
      { type: 'warmup', title: 'Rozgrzewka: zmienne i warunki',
        text: 'Trzy szybkie pytania z poprzednich lekcji. Przypomnienie pomaga zapamiętać na dłużej.',
        questions: [
          { q: 'Jaka będzie wartość x?', code: 'x = 4\nx = x + 3', options: [['4', 'To wartość przed drugą linią – druga linia nadpisuje x.'], ['7', ''], ['x + 3', 'Python oblicza wyrażenie po prawej stronie i zapisuje wynik.'], ['43', 'To nie sklejanie tekstu – 4 i 3 to liczby.']], correct: 1, explain: 'x = x + 3 oznacza: weź starą wartość x (4), dodaj 3 i zapisz wynik (7) z powrotem w x.' },
          { q: 'Co wypisze program?', code: 'a = 10\nif a > 5:\n    print("duża")\nprint("koniec")', options: [['duża', 'Ostatnia linia nie ma wcięcia – wykona się zawsze.'], ['koniec', 'Warunek 10 > 5 jest prawdziwy, więc „duża” też się wypisze.'], ['duża\nkoniec', ''], ['nic', 'Warunek jest prawdziwy.']], correct: 2, explain: 'Wcięta linia należy do if-a (wykona się, bo 10 > 5), a linia bez wcięcia wykona się zawsze.' },
          { q: 'Który zapis sprawdza, czy liczba n jest parzysta?', options: [['n / 2 == 0', '/ to zwykłe dzielenie – 8 / 2 daje 4.0, a nie 0.'], ['n % 2 == 0', ''], ['n % 2 = 0', 'Pojedyncze = to przypisanie, a nie porównanie.'], ['n // 2 == 0', '// to dzielenie całkowite – 8 // 2 daje 4.']], correct: 1, explain: '% daje resztę z dzielenia. Liczba parzysta ma resztę 0 przy dzieleniu przez 2.' }
        ],
        teacher: 'Jeśli ktoś myli <code>=</code> z <code>==</code> albo <code>/</code> z <code>%</code> – zapytaj: „co oblicza ten znak dla 8 i 2?”.' },

      { type: 'learn', title: 'Pętla for – przykład z opisem',
        text: 'Przeczytaj program razem z opisami po prawej. Uruchom go zwykle (▶), a potem <b>🔍 Krok po kroku</b> – zobaczysz, jak zmienia się i.',
        code: 'for i in range(3):\n    print("Obrót numer", i)\n    print("---")\nprint("Koniec pętli")',
        labels: { 1: 'ETAP 1: ile razy powtarzamy', 2: 'ETAP 2: co powtarzamy (wcięcie!)', 4: 'ETAP 3: co dzieje się PO pętli' },
        notes: { 1: 'range(3) → i przyjmie wartości 0, 1, 2. To 3 obroty.', 2: 'Wcięta linia jest W ŚRODKU pętli – powtarza się.', 3: 'Też wcięta – też się powtarza.', 4: 'Brak wcięcia = POZA pętlą. Wykona się raz, gdy pętla się skończy.' },
        check: { q: 'Ile razy w sumie pojawi się na ekranie tekst „---”?', options: [['1 raz', 'Linia z „---” ma wcięcie, więc należy do pętli.'], ['3 razy', ''], ['4 razy', 'range(3) to 3 obroty: 0, 1, 2.'], ['2 razy', 'Policz wartości i: 0, 1, 2.']], correct: 1, explain: 'Wcięte linie wykonują się w każdym z 3 obrotów pętli.' },
        teacher: 'Zapytaj: „Która linia wykona się tylko raz i dlaczego?”. Kluczowe pojęcie: <b>wcięcie = należy do pętli</b>.' },

      { type: 'predict', title: 'Od ilu liczy range?',
        text: 'Zanim uruchomisz – przewidź. Potem uruchom i porównaj. Pomyłka tutaj to nie błąd, tylko informacja.',
        code: 'for i in range(4):\n    print(i)',
        options: [['1\n2\n3\n4', 'range liczy od 0, a nie od 1.'], ['0\n1\n2\n3', ''], ['0\n1\n2\n3\n4', 'Koniec zakresu (4) NIE jest wliczany.'], ['4', 'print jest w pętli, więc wykona się kilka razy.']], correct: 1,
        explain: 'range(4) daje 4 liczby: 0, 1, 2, 3. Start od 0, koniec (4) nie jest wliczany.',
        teacher: 'Najczęstszy błąd: odpowiedź A (od 1) lub C (z 4). Poproś ucznia, by uruchomił „Krok po kroku” i policzył obroty.' },

      { type: 'predict', title: 'range z dwoma liczbami',
        code: 'for i in range(2, 6):\n    print(i, i * i)',
        options: [['2 4\n3 9\n4 16\n5 25', ''], ['2 4\n3 9\n4 16\n5 25\n6 36', 'Koniec (6) nie jest wliczany.'], ['0 0\n1 1\n2 4\n3 9', 'Pierwsza liczba w range to START – tu i zaczyna od 2.'], ['2 2\n3 3\n4 4\n5 5', 'Drugi element to i * i, czyli kwadrat liczby.']], correct: 0,
        explain: 'range(2, 6) → 2, 3, 4, 5. W każdym obrocie wypisujemy i oraz jego kwadrat.',
        teacher: 'Reguła do zapamiętania: <b>range(start, stop) – stop nie wchodzi</b>. Ile liczb? stop − start = 4.' },

      { type: 'investigate', title: 'Zbadaj akumulator',
        text: 'Ten program sumuje liczby. Odpowiedz na pytania – użyj <b>🔍 Krok po kroku</b> i odczytaj wartości z tabeli.',
        code: 'suma = 0\nfor i in range(1, 5):\n    suma = suma + i\nprint(suma)',
        labels: { 1: 'przygotuj „skarbonkę”', 2: 'powtarzaj dla i = 1, 2, 3, 4', 4: 'wypisz wynik' },
        questions: [
          { q: 'Ile razy wykona się linia 3?', a: ['4', 'cztery'], hint: 'Policz wartości i w range(1, 5): 1, 2, 3, …' },
          { q: 'Jaka jest wartość suma po DRUGIM obrocie pętli?', a: ['3'], hint: 'Po 1. obrocie: 0 + 1 = 1. Po 2. obrocie: 1 + 2 = ?' },
          { q: 'Jaką wartość ma i w ostatnim obrocie?', a: ['4', 'cztery'], hint: 'Koniec zakresu (5) nie jest wliczany.' },
          { q: 'Co wypisze program?', a: ['10', 'dziesięć'], hint: '1 + 2 + 3 + 4 = ?' }
        ],
        explain: 'To wzorzec AKUMULATORA: zmienna startuje od 0, a w każdym obrocie coś do niej dodajemy.',
        teacher: 'Dobre pytanie naprowadzające: „Dlaczego suma = 0 jest PRZED pętlą, a nie w środku?” (w środku zerowałoby się w każdym obrocie).' },

      { type: 'explain', title: 'Wyjaśnij własnymi słowami',
        code: 'suma = 0\nfor i in range(1, 5):\n    suma = suma + i\nprint(suma)',
        q: 'Co się stanie, jeśli linię suma = 0 przeniesiemy do środka pętli (z wcięciem)? Dlaczego?',
        model: 'suma będzie zerowana na początku każdego obrotu, więc zapamięta tylko ostatnią liczbę – program wypisze 4 zamiast 10. Akumulator musi być ustawiony PRZED pętlą.',
        teacher: 'Sprawdź, czy uczeń używa słów „w każdym obrocie” / „przed pętlą”. Możesz poprosić, żeby sprawdził to w edytorze.' },

      { type: 'modify', title: 'Zmień: suma do 100',
        text: 'Zmień program tak, aby obliczał sumę liczb <b>od 1 do 100</b> (włącznie). Zmieniasz tylko jedną liczbę!',
        start: 'suma = 0\nfor i in range(1, 5):\n    suma = suma + i\nprint(suma)',
        solution: 'suma = 0\nfor i in range(1, 101):\n    suma = suma + i\nprint(suma)',
        tests: [[]],
        hints: ['Która liczba w range mówi, gdzie się zatrzymać?', 'Koniec nie jest wliczany – żeby było 100, wpisz o jeden więcej.'],
        explain: 'range(1, 101) → 1…100. Wynik 5050 – podobno tak policzył to w głowie mały Gauss!',
        teacher: 'Typowy błąd: <code>range(1, 100)</code> → wynik 4950. Zapytaj: „jaka jest ostatnia wartość i?”.' },

      { type: 'blocks', title: 'Zbuduj z klocków: liczby parzyste',
        text: 'Ułóż z klocków program, który wypisze liczby parzyste <b>od 2 do 20</b>, każdą w osobnej linii. Obok zobaczysz, jak wygląda to w Pythonie.',
        toolbox: ['py_for_range', 'py_for_range2', 'py_for_range3', 'py_print', 'py_get', 'py_num', 'py_arith'],
        solution: 'for i in range(2, 21, 2):\n    print(i)',
        tests: [[]],
        hints: ['Użyj klocka „od A do B−1 z krokiem”. Krok to 2.', 'Start: 2, koniec: 21 (bo koniec nie jest wliczany), krok: 2. Do środka włóż „wypisz” i zmienną i.'],
        explain: 'Trzeci argument range to krok: range(2, 21, 2) → 2, 4, 6, …, 20.',
        teacher: 'Druga droga też jest poprawna: <code>for i in range(1, 11): print(i * 2)</code> – sprawdzarka ją zaliczy.' },

      { type: 'fill', title: 'Uzupełnij: silnia',
        text: 'Program liczy iloczyn 1 · 2 · 3 · … · n (silnię). Uzupełnij luki. Uwaga – od czego zaczyna się mnożenie?',
        code: 'n = int(input("n: "))\nwynik = [[1]]\nfor i in range([[1]], [[n + 1|n+1]]):\n    wynik = wynik [[*]] i\nprint(wynik)',
        tests: [[5]],
        hints: ['Gdyby wynik startował od 0, to 0 · cokolwiek = 0.', 'Mnożymy liczby od 1 do n, więc range(1, n + 1).'],
        explain: 'Akumulator do mnożenia startuje od 1 (a do dodawania od 0). Dla n = 5: 1·2·3·4·5 = 120.',
        teacher: 'Zapytaj: „Dlaczego do sumy startujemy od 0, a do iloczynu od 1?” (element neutralny działania).' },

      { type: 'aicheck', title: 'Sprawdź kod od AI',
        text: 'AI pisze kod szybko, ale nie zawsze dokładnie to, o co prosisz. Programista zawsze sprawdza.',
        prompt: 'Napisz program w Pythonie, który wypisze liczby od 1 do 10.',
        start: 'for i in range(10):\n    print(i)',
        q: 'Czy ten kod robi dokładnie to, o co prosił uczeń?',
        options: [['Tak, wszystko się zgadza.', 'Uruchom go w głowie: od jakiej liczby zacznie i na jakiej skończy?'], ['Nie – wypisze liczby od 0 do 9.', ''], ['Nie – wypisze liczby od 1 do 9.', 'range(10) zaczyna od 0.'], ['Nie – program ma błąd składni.', 'Składnia jest poprawna – program się uruchomi. Problem jest w wyniku.']], correct: 1,
        explain: 'range(10) to 0…9. Kod działa, ale robi coś innego niż prośba.',
        solution: 'for i in range(1, 11):\n    print(i)',
        tests: [[]],
        hints: ['Potrzebujesz range z dwoma argumentami: start i stop.'],
        teacher: 'Wniosek do omówienia z klasą: <b>„działa” ≠ „robi to, co trzeba”</b>. Kod od AI zawsze testujemy na przykładach.' },

      { type: 'write', title: 'Napisz sam: kwadraty liczb',
        text: 'Wczytaj liczbę całkowitą <b>n</b>. Dla każdej liczby od 1 do n wypisz w osobnej linii tę liczbę i jej kwadrat, np. dla n = 3:<pre class="out-view">1 1\n2 4\n3 9</pre>',
        start: '', noPaste: true, lifeline: true,
        solution: 'n = int(input("Podaj n: "))\nfor i in range(1, n + 1):\n    print(i, i * i)',
        tests: [[3], [5], [1]], check: 'numbers',
        hints: ['Zacznij od wczytania: n = int(input("Podaj n: "))', 'Pętla: for i in range(1, n + 1): – a w środku print z dwiema wartościami.'],
        explain: 'Wczytanie → pętla z range(1, n + 1) → print w środku pętli. Ten schemat przyda się na sprawdzianie.',
        teacher: 'To krok „jak na sprawdzianie” – wklejanie jest zablokowane. Jeśli uczeń użył koła ratunkowego (rozsypanki), poproś, by napisał program jeszcze raz z pamięci.' }
    ]
  }
};
