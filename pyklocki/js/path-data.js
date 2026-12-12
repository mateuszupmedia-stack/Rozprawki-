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
