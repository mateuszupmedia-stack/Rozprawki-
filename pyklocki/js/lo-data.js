/* =========================================================
   PY Blocks – tematy dla liceum (zakres podstawowy):
   klasa II – systemy liczbowe, specyfikacja i testowanie,
   klasa III – algorytmy na tekstach, sortowanie, ciągi,
   testowanie i debugowanie.
   Dopisuje lekcje do PyLessons, ćwiczenia do PyExercises
   i materiały do PyTeacher. Numery: 2xx – kl. II, 3xx – kl. III.
   ========================================================= */
(function () {
  'use strict';
  const { raw, P, n, t, v, T, Fa, ar, cmp, and, not, inp, inpInt, int, str, list, lget, fn, callE, rawE,
    print, print2, print3, comment, set, ifb, ifelse, ifelif, forN, forR, forEach, whileb, brk, def, ret, lset, swap } = window.PyDSL;

  // =========================================================
  //  LEKCJE
  // =========================================================
  const LESSONS = [
    // ---------------- KLASA II ----------------
    {
      nr: 201, title: 'Systemy liczbowe: dwójkowy i szesnastkowy', group: 'Systemy liczbowe',
      goal: 'Komputer zapisuje wszystko w systemie dwójkowym. Nauczysz się zamieniać liczby między systemem dziesiętnym, dwójkowym i szesnastkowym – ręcznie i w Pythonie.',
      theory: [
        'System dwójkowy ma cyfry 0 i 1. Wagi kolejnych pozycji (od prawej): 1, 2, 4, 8, 16… – potęgi 2.',
        '<code>1011₂ = 1·8 + 0·4 + 1·2 + 1·1 = 11</code>.',
        'Dziesiętny → dwójkowy: dziel przez 2 i zapisuj reszty, a potem czytaj je <b>od końca</b>.',
        'Szesnastkowy: cyfry 0–9 i A–F (A = 10 … F = 15). Jedna cyfra szesnastkowa = 4 bity.',
        'W Pythonie: <code>bin(11)</code> → <code>"0b1011"</code>, <code>int("1011", 2)</code> → 11, <code>hex(255)</code> → <code>"0xff"</code>.'
      ],
      examples: [
        { title: 'Dziesiętny → dwójkowy', desc: 'Dzielimy przez 2 i dopisujemy resztę NA POCZĄTEK wyniku – dzięki temu nie trzeba odwracać napisu.', task: 'Co wypisze program dla 0? Popraw go, aby wypisywał wtedy „0”.',
          blocks: P([set('n', inpInt('Liczba dziesiętna: ')), set('wynik', t('')), whileb(cmp(v('n'), '>', n(0)), [set('reszta', ar(v('n'), '%', n(2))), set('wynik', ar(str(v('reszta')), '+', v('wynik'))), set('n', ar(v('n'), '//', n(2)))]), print2(t('Dwójkowo:'), v('wynik'))]) },
        { title: 'Dwójkowy → dziesiętny', desc: 'Schemat Hornera: dla każdej kolejnej cyfry mnożymy dotychczasowy wynik przez 2 i dodajemy cyfrę.', task: 'Przerób program na system ósemkowy (podstawa 8).',
          blocks: P([set('liczba', inp('Liczba dwójkowa: ')), set('wynik', n(0)), forEach('cyfra', v('liczba'), [set('wynik', ar(ar(v('wynik'), '*', n(2)), '+', int(v('cyfra'))))]), print2(t('Dziesiętnie:'), v('wynik'))]) },
        { title: 'Wbudowane funkcje Pythona', desc: 'bin, hex i int z podstawą – szybkie sprawdzenie ręcznych obliczeń.', task: 'Zamień ręcznie 3 dowolne liczby na system dwójkowy i sprawdź wynik funkcją bin().',
          blocks: P([set('x', n(2026)), print2(t('bin:'), fn('bin', v('x'))), print2(t('hex:'), fn('hex', v('x'))), print2(t('z dwójkowego:'), rawE('int("11111101010", 2)')), print2(t('z szesnastkowego:'), rawE('int("7EA", 16)'))]) },
        { title: 'Dziesiętny → szesnastkowy', desc: 'Ten sam algorytm co dla dwójkowego, ale dzielimy przez 16, a cyfrę bierzemy z napisu "0123456789ABCDEF".', task: 'Napisz funkcję zamien(n, podstawa), która działa dla podstaw od 2 do 16.',
          blocks: P([set('n', inpInt('Liczba: ')), set('cyfry', t('0123456789ABCDEF')), set('wynik', t('')), whileb(cmp(v('n'), '>', n(0)), [set('wynik', ar(lget('cyfry', ar(v('n'), '%', n(16))), '+', v('wynik'))), set('n', ar(v('n'), '//', n(16)))]), print2(t('Szesnastkowo:'), v('wynik'))]) }
      ]
    },
    {
      nr: 202, title: 'Specyfikacja zadania i testowanie', group: 'Rozwiązywanie problemów',
      goal: 'Zanim napiszesz program, ustal: co wchodzi (dane), co wychodzi (wynik) i jak sprawdzisz, że działa (testy). To kluczowa umiejętność – także wtedy, gdy kod pisze AI.',
      theory: [
        '<b>Specyfikacja</b> = dane wejściowe (co i w jakim zakresie) + wynik (co ma zwrócić / wypisać program).',
        '<b>Test</b> = konkretne dane + oczekiwany wynik, ustalone <b>przed</b> uruchomieniem programu.',
        '<b>Przypadki brzegowe</b>: 0, liczby ujemne, równe wartości, pusta lista, jeden element.',
        '<code>assert warunek</code> – jeśli warunek jest fałszywy, program zatrzymuje się błędem AssertionError.',
        'Kod od AI testujemy tak samo jak własny: „działa” nie znaczy „działa poprawnie”.'
      ],
      examples: [
        { title: 'Specyfikacja w komentarzu', desc: 'Komentarz na początku mówi, co program przyjmuje i co zwraca. Dopiero potem kod.', task: 'Napisz specyfikację i program wypisujący najmniejszą z trzech liczb.',
          blocks: P([comment('Dane: dwie liczby całkowite a, b'), comment('Wynik: większa z nich (gdy równe – dowolna z nich)'), set('a', inpInt('a: ')), set('b', inpInt('b: ')), ifelse(cmp(v('a'), '>', v('b')), [print(v('a'))], [print(v('b'))])]) },
        { title: 'Testy z assert', desc: 'Każdy assert to jeden test. Jeśli wszystkie przejdą – zobaczysz komunikat na końcu.', task: 'Dopisz test dla liczb ujemnych, np. wieksza(-3, -8).',
          blocks: P([def('wieksza', 'a, b', [ifb(cmp(v('a'), '>', v('b')), [ret(v('a'))]), ret(v('b'))])], [raw('assert wieksza(3, 7) == 7'), raw('assert wieksza(10, 2) == 10'), raw('assert wieksza(5, 5) == 5'), print(t('Wszystkie testy zaliczone!'))]) },
        { title: 'Tabela testów', desc: 'Lista par [dane, oczekiwany wynik] i pętla, która sprawdza je po kolei.', task: 'Dodaj do tabeli test dla liczby 1 i dla -7.',
          blocks: P([def('czy_parzysta', 'x', [ret(cmp(ar(v('x'), '%', n(2)), '==', n(0)))])], [set('testy', rawE('[[4, True], [7, False], [0, True], [-2, True]]')), forEach('test', v('testy'), [set('wynik', callE('czy_parzysta', 'test[0]')), print3(rawE('test[0]'), v('wynik'), rawE('"OK" if wynik == test[1] else "BŁĄD"'))])]) },
        { title: 'Przypadek brzegowy: pusta lista', desc: 'Średnia z pustej listy to dzielenie przez 0. Dobra specyfikacja mówi, co wtedy zwrócić.', task: 'Zmień funkcję tak, aby dla pustej listy zwracała tekst "brak ocen".',
          blocks: P([def('srednia', 'lista', [ifb(cmp(fn('len', v('lista')), '==', n(0)), [ret(n(0))]), ret(ar(fn('sum', v('lista')), '/', fn('len', v('lista'))))])], [print(callE('srednia', '[4, 5, 6]')), print(callE('srednia', '[]'))]) }
      ]
    },
    // ---------------- KLASA III ----------------
    {
      nr: 301, title: 'Porównywanie tekstów', group: 'Algorytmy na tekstach',
      goal: 'Tekst (napis) to ciąg znaków. Nauczysz się odczytywać znaki, porównywać teksty znak po znaku i ustalać kolejność alfabetyczną.',
      theory: [
        '<code>napis = "kot"</code>: <code>napis[0]</code> to "k", <code>len(napis)</code> to 3.',
        '<code>for znak in napis:</code> – przejście po kolejnych znakach.',
        '<code>==</code> porównuje całe teksty; wielkość liter ma znaczenie (<code>"Kot" != "kot"</code>).',
        '<code>&lt;</code> porównuje „alfabetycznie” – dokładnie: według kodów znaków. <code>ord("A")</code> = 65, <code>ord("a")</code> = 97.',
        '<code>napis.lower()</code> zamienia na małe litery – przydatne przed porównaniem.'
      ],
      examples: [
        { title: 'Znaki i długość tekstu', desc: 'Indeksy znaków liczymy od 0 – jak w liście.', task: 'Wypisz znaki tekstu od końca (pętla po indeksach).',
          blocks: P([set('napis', t('Python')), print2(t('Długość:'), fn('len', v('napis'))), print2(t('Pierwszy znak:'), lget('napis', n(0))), print2(t('Ostatni znak:'), lget('napis', ar(fn('len', v('napis')), '-', n(1)))), forEach('znak', v('napis'), [print(v('znak'))])]) },
        { title: 'Porównanie znak po znaku', desc: 'Najpierw długości, potem kolejne znaki. Tak działa == „w środku”.', task: 'Wypisz numer pierwszej pozycji, na której teksty się różnią.',
          blocks: P([set('a', inp('Pierwszy tekst: ')), set('b', inp('Drugi tekst: ')), set('takie_same', T), ifelse(cmp(fn('len', v('a')), '!=', fn('len', v('b'))), [set('takie_same', Fa)], [forN('i', fn('len', v('a')), [ifb(cmp(lget('a', v('i')), '!=', lget('b', v('i'))), [set('takie_same', Fa)])])]), print2(t('Takie same:'), v('takie_same'))]) },
        { title: 'Kolejność alfabetyczna', desc: 'lower() wyrównuje wielkość liter, a < porównuje teksty jak w słowniku.', task: 'Wczytaj trzy słowa i wypisz je w kolejności alfabetycznej.',
          blocks: P([set('a', inp('Pierwsze słowo: ')), set('b', inp('Drugie słowo: ')), ifelif(cmp(rawE('a.lower()'), '<', rawE('b.lower()')), [print2(v('a'), t('jest pierwsze w słowniku'))], cmp(rawE('a.lower()'), '>', rawE('b.lower()')), [print2(v('b'), t('jest pierwsze w słowniku'))], [print(t('To te same słowa'))])]) },
        { title: 'Kody znaków (ord)', desc: 'Komputer porównuje znaki według ich kodów. Wielkie litery mają mniejsze kody niż małe.', task: 'Wypisz kody wszystkich małych liter od a do z.',
          blocks: P([forEach('znak', t('AaZz0'), [print2(v('znak'), fn('ord', v('znak')))])]) }
      ]
    },
    {
      nr: 302, title: 'Wyszukiwanie wzorca w tekście (metoda naiwna)', group: 'Algorytmy na tekstach',
      goal: 'Sprawdzamy, czy i gdzie krótszy tekst – wzorzec – występuje w dłuższym. Metoda naiwna przykłada wzorzec po kolei do każdej pozycji.',
      theory: [
        'Wzorzec długości m przykładamy na pozycjach i = 0, 1, …, <code>len(tekst) - m</code>.',
        'Na każdej pozycji porównujemy znak po znaku: <code>tekst[i + j]</code> z <code>wzorzec[j]</code>.',
        'Wycinek <code>tekst[i:i + m]</code> to fragment od i do i + m − 1 – można porównać go z wzorcem od razu.',
        'W najgorszym razie ok. n · m porównań (n – długość tekstu, m – długość wzorca).',
        'Python ma gotowe <code>wzorzec in tekst</code> i <code>tekst.find(wzorzec)</code> – ale tu piszemy algorytm sami.'
      ],
      examples: [
        { title: 'Gdzie występuje wzorzec?', desc: 'Przesuwamy „okienko” długości wzorca i porównujemy wycinek z wzorcem.', task: 'Policz, ile razy wzorzec występuje w tekście.',
          blocks: P([set('tekst', t('abrakadabra')), set('wzorzec', t('abra')), set('m', fn('len', v('wzorzec'))), forN('i', ar(ar(fn('len', v('tekst')), '-', v('m')), '+', n(1)), [ifb(cmp(rawE('tekst[i:i + m]'), '==', v('wzorzec')), [print2(t('Znaleziono na pozycji'), v('i'))])])]) },
        { title: 'Metoda naiwna znak po znaku', desc: 'Dwie pętle: zewnętrzna wybiera pozycję, wewnętrzna porównuje kolejne znaki wzorca.', task: 'Przerwij wewnętrzną pętlę (break) przy pierwszej różnicy.',
          blocks: P([set('tekst', inp('Tekst: ')), set('wzorzec', inp('Wzorzec: ')), set('n', fn('len', v('tekst'))), set('m', fn('len', v('wzorzec'))), set('licznik', n(0)),
            forN('i', ar(ar(v('n'), '-', v('m')), '+', n(1)), [set('pasuje', T), forN('j', v('m'), [ifb(cmp(lget('tekst', ar(v('i'), '+', v('j'))), '!=', lget('wzorzec', v('j'))), [set('pasuje', Fa)])]), ifb(v('pasuje'), [set('licznik', ar(v('licznik'), '+', n(1))), print2(t('Pozycja'), v('i'))])]),
            print2(t('Liczba wystąpień:'), v('licznik'))]) },
        { title: 'Ile porównań?', desc: 'Liczymy porównania znaków. Dla „złośliwych” danych metoda naiwna robi ich dużo.', task: 'Sprawdź liczbę porównań dla tekstu „abcdefghij” i wzorca „xyz”.',
          blocks: P([set('tekst', t('aaaaaaaaab')), set('wzorzec', t('aab')), set('porownania', n(0)), forN('i', ar(ar(fn('len', v('tekst')), '-', fn('len', v('wzorzec'))), '+', n(1)), [forN('j', fn('len', v('wzorzec')), [set('porownania', ar(v('porownania'), '+', n(1))), ifb(cmp(lget('tekst', ar(v('i'), '+', v('j'))), '!=', lget('wzorzec', v('j'))), [brk()])])]), print2(t('Porównań znaków:'), v('porownania'))]) },
        { title: 'Funkcja znajdz()', desc: 'Zwraca pierwszą pozycję wzorca albo -1, gdy go nie ma (tak działa find).', task: 'Napisz funkcję znajdz_ostatni(tekst, wzorzec).',
          blocks: P([def('znajdz', 'tekst, wzorzec', [set('m', fn('len', v('wzorzec'))), forN('i', ar(ar(fn('len', v('tekst')), '-', v('m')), '+', n(1)), [ifb(cmp(rawE('tekst[i:i + m]'), '==', v('wzorzec')), [ret(v('i'))])]), ret(n(-1))])], [print(callE('znajdz', '"informatyka", "mat"')), print(callE('znajdz', '"informatyka", "xyz"'))]) }
      ]
    },
    {
      nr: 303, title: 'Szyfr Cezara', group: 'Algorytmy na tekstach',
      goal: 'Szyfr Cezara przesuwa każdą literę o stałą liczbę miejsc w alfabecie. Poznasz kody znaków (ord, chr) i resztę z dzielenia, która „zawija” alfabet.',
      theory: [
        '<code>ord("a")</code> = 97 – kod znaku; <code>chr(97)</code> = "a" – znak o danym kodzie.',
        'Numer litery w alfabecie: <code>ord(znak) - ord("a")</code> → a = 0, b = 1, …, z = 25.',
        'Przesunięcie z zawinięciem: <code>(numer + k) % 26</code> – po „z” wracamy do „a”.',
        'Szyfrowanie: przesunięcie o k; odszyfrowanie: przesunięcie o −k.',
        'Szyfr Cezara łatwo złamać – wystarczy sprawdzić 25 możliwych przesunięć.'
      ],
      examples: [
        { title: 'Kody znaków: ord i chr', desc: 'ord zamienia znak na liczbę, chr – liczbę na znak. Litery mają kolejne kody.', task: 'Wypisz cały alfabet, używając pętli i chr().',
          blocks: P([print3(fn('ord', t('a')), fn('ord', t('b')), fn('ord', t('z'))), print3(fn('chr', n(97)), fn('chr', n(98)), fn('chr', n(122))), print(fn('chr', ar(fn('ord', t('c')), '+', n(1))))]) },
        { title: 'Szyfrowanie (małe litery)', desc: 'Litery przesuwamy, inne znaki (spacje) przepisujemy bez zmian.', task: 'Dodaj obsługę wielkich liter (A–Z).',
          blocks: P([set('tekst', inp('Tekst (małe litery): ')), set('k', inpInt('Przesunięcie: ')), set('szyfr', t('')),
            forEach('znak', v('tekst'), [ifelse(and(cmp(v('znak'), '>=', t('a')), cmp(v('znak'), '<=', t('z'))), [set('poz', ar(fn('ord', v('znak')), '-', fn('ord', t('a')))), set('nowa', ar(ar(v('poz'), '+', v('k')), '%', n(26))), set('szyfr', ar(v('szyfr'), '+', fn('chr', ar(v('nowa'), '+', fn('ord', t('a'))))))], [set('szyfr', ar(v('szyfr'), '+', v('znak')))])]),
            print2(t('Szyfr:'), v('szyfr'))]) },
        { title: 'Szyfruj i odszyfruj (funkcja)', desc: 'Ta sama funkcja z przesunięciem −k odszyfrowuje wiadomość.', task: 'Zaszyfruj swoje imię z k = 13 i odszyfruj je (ROT13).',
          blocks: P([def('cezar', 'tekst, k', [set('wynik', t('')), forEach('znak', v('tekst'), [ifelse(and(cmp(v('znak'), '>=', t('a')), cmp(v('znak'), '<=', t('z'))), [set('wynik', ar(v('wynik'), '+', rawE('chr((ord(znak) - 97 + k) % 26 + 97)')))], [set('wynik', ar(v('wynik'), '+', v('znak')))])]), ret(v('wynik'))])], [set('tajne', callE('cezar', '"spotkanie o szesnastej", 5')), print(v('tajne')), print(callE('cezar', 'tajne, -5'))]) },
        { title: 'Łamanie szyfru', desc: 'Sprawdzamy wszystkie przesunięcia – sensowny tekst pojawi się tylko raz.', task: 'Przy którym k pojawia się sensowne słowo? Zapisz je.',
          blocks: P([set('szyfr', t('sbwkrq')), forR('k', n(1), n(26), [set('tekst', t('')), forEach('znak', v('szyfr'), [set('tekst', ar(v('tekst'), '+', rawE('chr((ord(znak) - 97 - k) % 26 + 97)')))]), print2(v('k'), v('tekst'))])]) }
      ]
    },
    {
      nr: 305, title: 'Sortowanie przez wstawianie', group: 'Sortowanie',
      goal: 'Bierzemy kolejne elementy i wstawiamy każdy we właściwe miejsce wśród już posortowanych – jak przy układaniu kart w ręce.',
      theory: [
        'Lewa część listy jest już posortowana – na początku to jeden element.',
        'Bierzemy kolejny element (<b>klucz</b>) i przesuwamy większe od niego elementy o jedno miejsce w prawo.',
        'Pętla zewnętrzna: <code>for i in range(1, len(lista))</code>; wewnętrzna: <code>while j >= 0 and lista[j] > klucz</code>.',
        'Dla prawie posortowanych danych działa bardzo szybko.',
        'W najgorszym razie (lista odwrócona) ok. n²/2 porównań.'
      ],
      examples: [
        { title: 'Wstawianie jednego elementu', desc: 'Lista jest posortowana poza ostatnim elementem. Przesuwamy większe elementy w prawo i wstawiamy klucz.', task: 'Zmień ostatni element na 1. Ile przesunięć będzie potrzebnych?',
          blocks: P([set('lista', list('2, 5, 8, 11, 4')), set('klucz', lget('lista', n(4))), set('j', n(3)), whileb(and(cmp(v('j'), '>=', n(0)), cmp(lget('lista', v('j')), '>', v('klucz'))), [lset('lista', ar(v('j'), '+', n(1)), lget('lista', v('j'))), set('j', ar(v('j'), '-', n(1)))]), lset('lista', ar(v('j'), '+', n(1)), v('klucz')), print(v('lista'))]) },
        { title: 'Cały algorytm krok po kroku', desc: 'Po każdym obrocie pętli zewnętrznej posortowana część rośnie o jeden element.', task: 'Wczytaj 5 liczb od użytkownika i posortuj je.',
          blocks: P([set('lista', list('7, 3, 9, 1, 5')), forR('i', n(1), fn('len', v('lista')), [set('klucz', lget('lista', v('i'))), set('j', ar(v('i'), '-', n(1))), whileb(and(cmp(v('j'), '>=', n(0)), cmp(lget('lista', v('j')), '>', v('klucz'))), [lset('lista', ar(v('j'), '+', n(1)), lget('lista', v('j'))), set('j', ar(v('j'), '-', n(1)))]), lset('lista', ar(v('j'), '+', n(1)), v('klucz')), print3(t('Po kroku'), v('i'), v('lista'))])]) },
        { title: 'Funkcja wstawianie()', desc: 'Algorytm zamknięty w funkcji – można go użyć dla dowolnej listy.', task: 'Zmień funkcję, aby sortowała malejąco.',
          blocks: P([def('wstawianie', 'lista', [forR('i', n(1), fn('len', v('lista')), [set('klucz', lget('lista', v('i'))), set('j', ar(v('i'), '-', n(1))), whileb(and(cmp(v('j'), '>=', n(0)), cmp(lget('lista', v('j')), '>', v('klucz'))), [lset('lista', ar(v('j'), '+', n(1)), lget('lista', v('j'))), set('j', ar(v('j'), '-', n(1)))]), lset('lista', ar(v('j'), '+', n(1)), v('klucz'))]), ret(v('lista'))])], [set('oceny', list('4, 2, 5, 3, 6, 1')), print(callE('wstawianie', 'oceny'))]) },
        { title: 'Ile porównań?', desc: 'Dla listy posortowanej – n − 1 porównań, dla odwróconej – dużo więcej.', task: 'Sprawdź liczbę porównań dla listy [2, 1, 4, 3, 6, 5].',
          blocks: P([def('porownania', 'lista', [set('licznik', n(0)), forR('i', n(1), fn('len', v('lista')), [set('klucz', lget('lista', v('i'))), set('j', ar(v('i'), '-', n(1))), whileb(cmp(v('j'), '>=', n(0)), [set('licznik', ar(v('licznik'), '+', n(1))), ifelse(cmp(lget('lista', v('j')), '>', v('klucz')), [lset('lista', ar(v('j'), '+', n(1)), lget('lista', v('j'))), set('j', ar(v('j'), '-', n(1)))], [brk()])]), lset('lista', ar(v('j'), '+', n(1)), v('klucz'))]), ret(v('licznik'))])], [print2(t('Posortowana:'), callE('porownania', '[1, 2, 3, 4, 5, 6]')), print2(t('Odwrócona:'), callE('porownania', '[6, 5, 4, 3, 2, 1]'))]) }
      ]
    },
    {
      nr: 306, title: 'Sortowanie bąbelkowe i porównanie sortowań', group: 'Sortowanie',
      goal: 'Porównujemy sąsiednie elementy i zamieniamy je, gdy stoją w złej kolejności. Największy element „wypływa” na koniec jak bąbelek. Na koniec porównasz algorytmy sortowania.',
      theory: [
        'Jedno przejście: dla kolejnych j porównaj <code>lista[j]</code> i <code>lista[j + 1]</code>; zamień, jeśli pierwszy jest większy.',
        'Po k-tym przejściu k największych elementów stoi już na końcu – nie trzeba ich sprawdzać.',
        'Zamiana w Pythonie: <code>lista[j], lista[j + 1] = lista[j + 1], lista[j]</code>.',
        'Ulepszenie: jeśli w przejściu nie było żadnej zamiany, lista jest posortowana – można przerwać.',
        'Bąbelkowe i przez wybieranie: zawsze ok. n²/2 porównań. Wstawianie: mniej dla danych prawie posortowanych.'
      ],
      examples: [
        { title: 'Jedno przejście bąbelka', desc: 'Obserwuj, jak 8 przesuwa się na koniec, a mniejsze liczby – o jedno miejsce w lewo.', task: 'Uruchom dla listy [9, 7, 5, 3]. Gdzie jest 9 po przejściu?',
          blocks: P([set('lista', list('5, 1, 4, 2, 8')), forN('j', ar(fn('len', v('lista')), '-', n(1)), [ifb(cmp(lget('lista', v('j')), '>', lget('lista', ar(v('j'), '+', n(1)))), [swap('lista', v('j'), ar(v('j'), '+', n(1)))]), print(v('lista'))])]) },
        { title: 'Pełne sortowanie bąbelkowe', desc: 'Pętla zewnętrzna powtarza przejścia, wewnętrzna z każdym razem jest krótsza.', task: 'Policz zamiany (licznik += 1 przy każdej zamianie).',
          blocks: P([set('lista', list('5, 1, 4, 2, 8')), set('n', fn('len', v('lista'))), forN('i', ar(v('n'), '-', n(1)), [forN('j', ar(ar(v('n'), '-', n(1)), '-', v('i')), [ifb(cmp(lget('lista', v('j')), '>', lget('lista', ar(v('j'), '+', n(1)))), [swap('lista', v('j'), ar(v('j'), '+', n(1)))])]), print3(t('Po przejściu'), ar(v('i'), '+', n(1)), v('lista'))])]) },
        { title: 'Wersja z flagą', desc: 'Gdy w przejściu nie ma zamian – koniec. Dla prawie posortowanej listy oszczędza dużo pracy.', task: 'Sprawdź, ile przejść wykona program dla listy już posortowanej.',
          blocks: P([set('lista', list('1, 2, 4, 3, 5, 6')), set('n', fn('len', v('lista'))), forN('i', ar(v('n'), '-', n(1)), [set('zamiana', Fa), forN('j', ar(ar(v('n'), '-', n(1)), '-', v('i')), [ifb(cmp(lget('lista', v('j')), '>', lget('lista', ar(v('j'), '+', n(1)))), [swap('lista', v('j'), ar(v('j'), '+', n(1))), set('zamiana', T)])]), print3(t('Przejście'), ar(v('i'), '+', n(1)), v('lista')), ifb(not(v('zamiana')), [brk()])])]) },
        { title: 'Porównanie algorytmów sortowania', desc: 'Liczymy porównania dla trzech rodzajów danych: posortowanych, odwróconych i losowych.', task: 'Dopisz funkcję dla sortowania przez wybieranie i porównaj wszystkie trzy algorytmy.',
          blocks: P([def('babelkowe', 'lista', [set('licznik', n(0)), set('n', fn('len', v('lista'))), forN('i', ar(v('n'), '-', n(1)), [forN('j', ar(ar(v('n'), '-', n(1)), '-', v('i')), [set('licznik', ar(v('licznik'), '+', n(1))), ifb(cmp(lget('lista', v('j')), '>', lget('lista', ar(v('j'), '+', n(1)))), [swap('lista', v('j'), ar(v('j'), '+', n(1)))])])]), ret(v('licznik'))])],
            [def('wstawianie', 'lista', [set('licznik', n(0)), forR('i', n(1), fn('len', v('lista')), [set('klucz', lget('lista', v('i'))), set('j', ar(v('i'), '-', n(1))), whileb(cmp(v('j'), '>=', n(0)), [set('licznik', ar(v('licznik'), '+', n(1))), ifelse(cmp(lget('lista', v('j')), '>', v('klucz')), [lset('lista', ar(v('j'), '+', n(1)), lget('lista', v('j'))), set('j', ar(v('j'), '-', n(1)))], [brk()])]), lset('lista', ar(v('j'), '+', n(1)), v('klucz'))]), ret(v('licznik'))])],
            [forEach('dane', rawE('[[1, 2, 3, 4, 5, 6, 7, 8], [8, 7, 6, 5, 4, 3, 2, 1], [3, 7, 1, 8, 2, 6, 4, 5]]'), [raw('print(dane, "bąbelkowe:", babelkowe(dane[:]), "wstawianie:", wstawianie(dane[:]))')])]) }
      ]
    },
    {
      nr: 308, title: 'Ciąg Fibonacciego – metoda iteracyjna', group: 'Ciągi',
      goal: 'Każdy wyraz ciągu Fibonacciego to suma dwóch poprzednich: 1, 1, 2, 3, 5, 8, 13… Liczymy go pętlą, pamiętając tylko dwa ostatnie wyrazy.',
      theory: [
        'F₁ = 1, F₂ = 1, Fₙ = Fₙ₋₁ + Fₙ₋₂.',
        'Iteracyjnie: pamiętamy dwa ostatnie wyrazy (a, b) i w pętli przesuwamy je o jeden.',
        '<code>a = b; b = a + b</code> to błąd – stracimy starą wartość a! Potrzebna zmienna pomocnicza albo <code>a, b = b, a + b</code>.',
        'Wyrazy rosną bardzo szybko: F₅₀ = 12586269025. Python radzi sobie z dużymi liczbami.',
        'Stosunek kolejnych wyrazów zbliża się do złotej liczby ≈ 1,618.'
      ],
      examples: [
        { title: 'Pierwsze n wyrazów', desc: 'Zmienna nowy przechowuje sumę, zanim nadpiszemy a i b.', task: 'Wypisz wyrazy w jednej linii, oddzielone przecinkami.',
          blocks: P([set('n', inpInt('Ile wyrazów? ')), set('a', n(1)), set('b', n(1)), forN('i', v('n'), [print(v('a')), set('nowy', ar(v('a'), '+', v('b'))), set('a', v('b')), set('b', v('nowy'))])]) },
        { title: 'n-ty wyraz (funkcja)', desc: 'Zapis a, b = b, a + b przesuwa oba wyrazy naraz – bez zmiennej pomocniczej.', task: 'Ile cyfr ma F(100)? Użyj len(str(...)).',
          blocks: P([def('fib', 'n', [set('a', n(1)), set('b', n(1)), forN('i', ar(v('n'), '-', n(1)), [raw('a, b = b, a + b')]), ret(v('a'))])], [forEach('k', list('1, 2, 3, 10, 20, 50'), [print2(rawE('"F(" + str(k) + ") ="'), callE('fib', 'k'))])]) },
        { title: 'Pierwszy wyraz większy od 1000', desc: 'Nie wiemy z góry, ile razy powtórzyć – dlatego while.', task: 'Znajdź pierwszy wyraz większy od miliona.',
          blocks: P([set('a', n(1)), set('b', n(1)), set('nr', n(1)), whileb(cmp(v('a'), '<=', n(1000)), [raw('a, b = b, a + b'), set('nr', ar(v('nr'), '+', n(1)))]), raw('print("Wyraz nr", nr, "=", a)')]) },
        { title: 'Złota liczba', desc: 'Dzielimy kolejne wyrazy przez siebie – wynik zbliża się do 1,618…', task: 'Zaokrąglij iloraz do 6 miejsc po przecinku: round(b / a, 6).',
          blocks: P([set('a', n(1)), set('b', n(1)), forN('i', n(15), [raw('a, b = b, a + b'), raw('print(b, "/", a, "=", b / a)')])]) }
      ]
    },
    {
      nr: 309, title: 'Testowanie i debugowanie programów', group: 'Testowanie',
      goal: 'Program, który „działa”, może dawać złe wyniki. Nauczysz się szukać błędów: testy z przypadkami brzegowymi, śledzenie zmiennych, print kontrolny i czytanie komunikatów błędów.',
      theory: [
        '<b>Błąd składni</b> (SyntaxError) – Python nie rozumie zapisu: brak dwukropka, nawiasu, cudzysłowu.',
        '<b>Błąd wykonania</b> – np. ZeroDivisionError, IndexError, NameError – program przerywa działanie.',
        '<b>Błąd logiczny</b> – program działa, ale wynik jest zły. Wykryjesz go tylko testami!',
        'Narzędzia: tabela śledzenia (🔍 Krok po kroku), print kontrolny, assert, testy brzegowe.',
        'Kod od AI testuj tak samo jak własny – AI często myli się w przypadkach brzegowych.'
      ],
      examples: [
        { title: 'Print kontrolny', desc: 'Wypisujemy wartości zmiennych w każdym obrocie pętli – widać, co się dzieje.', task: 'Sprawdź program dla listy [-5, -2, -9]. Co jest nie tak? Popraw.',
          blocks: P([set('liczby', list('3, 8, 2, 9, 4')), set('najw', n(0)), forEach('x', v('liczby'), [ifb(cmp(v('x'), '>', v('najw')), [set('najw', v('x'))]), raw('print("x =", x, "najw =", najw)')]), print2(t('Największa:'), v('najw'))]) },
        { title: 'Testy z assert', desc: 'Poprawiona funkcja startuje od pierwszego elementu, a testy obejmują liczby ujemne.', task: 'Dopisz test dla listy z jednym elementem ujemnym.',
          blocks: P([def('najwieksza', 'lista', [set('najw', lget('lista', n(0))), forEach('x', v('lista'), [ifb(cmp(v('x'), '>', v('najw')), [set('najw', v('x'))])]), ret(v('najw'))])], [raw('assert najwieksza([3, 8, 2]) == 8'), raw('assert najwieksza([-5, -2, -9]) == -2'), raw('assert najwieksza([7]) == 7'), print(t('Testy zaliczone'))]) },
        { title: 'Zapobieganie błędom wykonania', desc: 'Zamiast pozwolić na IndexError, sprawdzamy indeks przed użyciem.', task: 'Zabezpiecz w ten sam sposób dzielenie a / b przed b = 0.',
          blocks: P([set('lista', list('10, 20, 30')), set('i', n(3)), ifelse(cmp(v('i'), '<', fn('len', v('lista'))), [print(lget('lista', v('i')))], [raw('print("Indeks", i, "jest poza listą – dozwolone 0 –", len(lista) - 1)')])]) },
        { title: 'Kod od AI – test brzegowy', desc: 'AI napisało funkcję „rok przestępny”. Dla typowych lat działa… sprawdź rok 1900.', task: 'Popraw funkcję: rok jest przestępny, gdy dzieli się przez 4 i nie dzieli przez 100, albo dzieli się przez 400.',
          blocks: P([def('przestepny', 'rok', [comment('Kod wygenerowany przez AI'), ret(cmp(ar(v('rok'), '%', n(4)), '==', n(0)))])], [forEach('rok', list('2024, 2023, 1900, 2000'), [print2(v('rok'), callE('przestepny', 'rok'))])]) }
      ]
    }
  ];
  LESSONS.forEach((l) => window.PyLessons.push(l));

  // =========================================================
  //  ĆWICZENIA
  // =========================================================
  const EX = [
    // ---- 201 systemy liczbowe ----
    { lesson: 201, type: 'quiz', title: 'Z dwójkowego na dziesiętny', question: 'Ile wynosi 1101₂ w systemie dziesiętnym?', options: ['13', '11', '1101', '26'], correct: 0, explain: '1·8 + 1·4 + 0·2 + 1·1 = 13.' },
    { lesson: 201, type: 'predict', title: 'Śledź zamianę na dwójkowy', prompt: 'Co wypisze program?', code: 'n = 6\nwynik = ""\nwhile n > 0:\n    wynik = str(n % 2) + wynik\n    n = n // 2\nprint(wynik)', explain: '6 → reszta 0, 3 → reszta 1, 1 → reszta 1. Czytane od końca: 110.' },
    { lesson: 201, type: 'fill', title: 'Schemat Hornera', prompt: 'Uzupełnij luki – program zamienia liczbę dwójkową na dziesiętną.', code: 'liczba = "1011"\nwynik = [[0]]\nfor cyfra in liczba:\n    wynik = wynik * [[2]] + [[int]](cyfra)\nprint(wynik)', explain: 'Start od 0; każda cyfra: wynik · 2 + cyfra. 1 → 2 → 5 → 11.' },
    { lesson: 201, type: 'quiz', title: 'Bity i cyfry szesnastkowe', question: 'Ile bitów zapisuje jedna cyfra szesnastkowa?', options: ['2', '4', '8', '16'], correct: 1, explain: '16 = 2⁴, więc jedna cyfra hex odpowiada dokładnie 4 bitom (np. F = 1111).' },
    { lesson: 201, type: 'fix', title: 'Odwrócone cyfry', prompt: 'Program ma zamieniać liczbę na system szesnastkowy, ale dla 300 wypisuje C21 zamiast 12C. Popraw go.',
      code: 'cyfry = "0123456789ABCDEF"\nn = int(input("Liczba: "))\nwynik = ""\nwhile n > 0:\n    wynik = wynik + cyfry[n % 16]\n    n = n // 16\nprint(wynik)',
      solution: 'cyfry = "0123456789ABCDEF"\nn = int(input("Liczba: "))\nwynik = ""\nwhile n > 0:\n    wynik = cyfry[n % 16] + wynik\n    n = n // 16\nprint(wynik)', tests: [[255], [300], [4096]],
      hint: 'Reszty otrzymujemy od najmniej znaczącej cyfry. Gdzie trzeba dopisywać kolejną cyfrę?', explain: 'Nową cyfrę dopisujemy na POCZĄTEK wyniku.' },
    { lesson: 201, type: 'write', title: 'Zamiana na dwójkowy', prompt: 'Wczytaj liczbę całkowitą n > 0 i wypisz jej zapis dwójkowy – bez funkcji bin().', starter: 'n = int(input("Liczba: "))\n',
      solution: 'n = int(input("Liczba: "))\nwynik = ""\nwhile n > 0:\n    wynik = str(n % 2) + wynik\n    n = n // 2\nprint(wynik)', tests: [[5], [8], [255]], check: 'numbers', hint: 'Dziel przez 2 (//), resztę (%) dopisuj na początek napisu.' },
    // ---- 202 specyfikacja i testy ----
    { lesson: 202, type: 'quiz', title: 'Przypadek brzegowy', question: 'Który test to przypadek brzegowy dla programu liczącego średnią ocen?', options: ['[4, 5]', '[3, 3, 3]', '[] – brak ocen', '[5, 4, 6]'], correct: 2, explain: 'Pusta lista to sytuacja graniczna – bez zabezpieczenia program podzieli przez 0.' },
    { lesson: 202, type: 'quiz', title: 'Co robi assert?', question: 'Co się stanie po wykonaniu assert x == 5, jeśli x wynosi 4?', options: ['Nic', 'Wypisze False', 'Program zatrzyma się błędem AssertionError', 'x zmieni się na 5'], correct: 2, explain: 'assert sprawdza warunek; fałsz = błąd i zatrzymanie programu. Dzięki temu test „krzyczy”, gdy coś jest nie tak.' },
    { lesson: 202, type: 'predict', title: 'Tabela testów', prompt: 'Co wypisze program?', code: 'def kwadrat(x):\n    return x * x\n\nfor x in [2, -3, 0]:\n    print(x, kwadrat(x), kwadrat(x) >= 0)', explain: 'Kwadrat dowolnej liczby jest nieujemny – test sprawdza tę własność także dla liczby ujemnej i zera.' },
    { lesson: 202, type: 'fix', title: 'Znajdź dane, które psują program', prompt: 'Program ma wypisać największą z trzech liczb. Dla większości testów działa… Znajdź przypadek, dla którego się myli (podpowiedź: równe liczby), i popraw program.',
      code: 'a = int(input())\nb = int(input())\nc = int(input())\nif a > b and a > c:\n    print(a)\nelif b > a and b > c:\n    print(b)\nelse:\n    print(c)',
      solution: 'a = int(input())\nb = int(input())\nc = int(input())\nif a >= b and a >= c:\n    print(a)\nelif b >= c:\n    print(b)\nelse:\n    print(c)', tests: [[1, 2, 3], [9, 4, 2], [5, 5, 1], [2, 8, 8]],
      hint: 'Sprawdź dane 5, 5, 1. Który warunek jest wtedy prawdziwy?', explain: 'Dla równych liczb oba warunki z > są fałszywe i program wypisywał c. Pomaga >=.' },
    { lesson: 202, type: 'write', title: 'Czy da się zbudować trójkąt?', prompt: 'Napisz funkcję czy_trojkat(a, b, c), która zwraca True, gdy z odcinków a, b, c można zbudować trójkąt (suma dwóch dowolnych boków jest większa od trzeciego), a w przeciwnym razie False.',
      starter: 'def czy_trojkat(a, b, c):\n    ', solution: 'def czy_trojkat(a, b, c):\n    return a + b > c and a + c > b and b + c > a',
      harness: '\nprint(czy_trojkat(3, 4, 5))\nprint(czy_trojkat(1, 2, 3))\nprint(czy_trojkat(5, 1, 1))\nprint(czy_trojkat(2, 2, 3))', hint: 'Trzy warunki połączone słowem and. Uwaga na przypadek 1, 2, 3 – to „trójkąt płaski”.' },
    // ---- 301 porównywanie tekstów ----
    { lesson: 301, type: 'quiz', title: 'Indeks znaku', question: 'Co da napis[1] dla napis = "kot"?', options: ['"k"', '"o"', '"t"', 'błąd'], correct: 1, explain: 'Indeksy liczymy od 0: k – 0, o – 1, t – 2.' },
    { lesson: 301, type: 'predict', title: 'Licz znaki', prompt: 'Co wypisze program?', code: 'napis = "ala"\nlicznik = 0\nfor znak in napis:\n    if znak == "a":\n        licznik = licznik + 1\nprint(licznik)', explain: 'Pętla przechodzi po znakach a, l, a – litera a występuje 2 razy.' },
    { lesson: 301, type: 'quiz', title: 'Porównanie tekstów', question: 'Które porównanie daje True?', options: ['"kot" == "Kot"', '"Ala" < "ala"', '"zebra" < "antylopa"', 'len("abc") > 3'], correct: 1, explain: 'Wielkie litery mają mniejsze kody (A = 65, a = 97), więc "Ala" < "ala".' },
    { lesson: 301, type: 'fix', title: 'Małe i wielkie litery', prompt: 'Program ma policzyć, ile razy w tekście występuje litera „a” – małe lub wielkie. Dla „ABBA” wypisuje 0. Popraw go.',
      code: 't = input("Tekst: ")\nile = 0\nfor znak in t:\n    if znak == "a":\n        ile = ile + 1\nprint(ile)',
      solution: 't = input("Tekst: ")\nile = 0\nfor znak in t:\n    if znak.lower() == "a":\n        ile = ile + 1\nprint(ile)', tests: [['Ala ma kota'], ['ABBA'], ['xyz']],
      hint: 'Zamień znak na małą literę przed porównaniem – metoda lower().', explain: 'znak.lower() == "a" łapie zarówno a, jak i A.' },
    { lesson: 301, type: 'write', title: 'Palindrom', prompt: 'Wczytaj słowo i wypisz TAK, jeśli czyta się je tak samo od tyłu (np. kajak), a w przeciwnym razie NIE. Porównuj znaki parami: pierwszy z ostatnim, drugi z przedostatnim…',
      starter: 's = input("Słowo: ")\n', solution: 's = input("Słowo: ")\npalindrom = True\nfor i in range(len(s) // 2):\n    if s[i] != s[len(s) - 1 - i]:\n        palindrom = False\nif palindrom:\n    print("TAK")\nelse:\n    print("NIE")',
      tests: [['kajak'], ['python'], ['abba'], ['a']], check: 'loose', hint: 'Znak naprzeciwko s[i] to s[len(s) - 1 - i]. Wystarczy sprawdzić pierwszą połowę słowa.' },
    // ---- 302 wyszukiwanie wzorca ----
    { lesson: 302, type: 'quiz', title: 'Pozycje startowe', question: 'Ile pozycji startowych sprawdza metoda naiwna dla tekstu długości 10 i wzorca długości 3?', options: ['10', '8', '7', '3'], correct: 1, explain: 'Pozycje 0…7, czyli 10 − 3 + 1 = 8. Dalej wzorzec „wystawałby” poza tekst.' },
    { lesson: 302, type: 'predict', title: 'Wycinki tekstu', prompt: 'Co wypisze program?', code: 'tekst = "banana"\nfor i in range(len(tekst) - 1):\n    if tekst[i:i + 2] == "an":\n        print(i)', explain: 'Wycinki dwuznakowe: ba, an, na, an, na – „an” zaczyna się na pozycjach 1 i 3.' },
    { lesson: 302, type: 'fill', title: 'Licz wystąpienia', prompt: 'Uzupełnij funkcję, która liczy wystąpienia wzorca w tekście.', code: 'def ile_razy(tekst, wzorzec):\n    m = len(wzorzec)\n    licznik = 0\n    for i in range(len(tekst) - [[m]] + 1):\n        if tekst[i:i + m] [[==]] wzorzec:\n            licznik = licznik + 1\n    return [[licznik]]\n\nprint(ile_razy("ananas", "an"))', explain: '„an” występuje w „ananas” dwa razy (pozycje 0 i 2).' },
    { lesson: 302, type: 'fix', title: 'Ostatnia pozycja', prompt: 'Program nie znajduje wzorca, gdy ten stoi na samym końcu tekstu (np. „kot” w „kot”). Popraw go.',
      code: 'tekst = input("Tekst: ")\nwzorzec = input("Wzorzec: ")\nm = len(wzorzec)\nznaleziono = False\nfor i in range(len(tekst) - m):\n    if tekst[i:i + m] == wzorzec:\n        znaleziono = True\nprint(znaleziono)',
      solution: 'tekst = input("Tekst: ")\nwzorzec = input("Wzorzec: ")\nm = len(wzorzec)\nznaleziono = False\nfor i in range(len(tekst) - m + 1):\n    if tekst[i:i + m] == wzorzec:\n        znaleziono = True\nprint(znaleziono)', tests: [['kot', 'kot'], ['ala ma kota', 'kota'], ['abc', 'x']],
      hint: 'Ile jest pozycji startowych? Pamiętaj, że range nie wlicza końca.', explain: 'Pozycji jest len(tekst) − m + 1 – brakowało ostatniej.' },
    { lesson: 302, type: 'write', title: 'Wszystkie wystąpienia', prompt: 'Wczytaj tekst i wzorzec. Wypisz wszystkie pozycje (każdą w osobnej linii), na których zaczyna się wzorzec. Jeśli wzorzec nie występuje – wypisz -1.',
      starter: 'tekst = input("Tekst: ")\nwzorzec = input("Wzorzec: ")\n', solution: 'tekst = input("Tekst: ")\nwzorzec = input("Wzorzec: ")\nm = len(wzorzec)\njest = False\nfor i in range(len(tekst) - m + 1):\n    if tekst[i:i + m] == wzorzec:\n        print(i)\n        jest = True\nif not jest:\n    print(-1)',
      tests: [['abrakadabra', 'abra'], ['mama', 'ma'], ['kot', 'pies']], hint: 'Zmienna jest = False przed pętlą; ustaw ją na True przy znalezieniu. Po pętli sprawdź, czy coś znaleziono.' },
    // ---- 303 szyfr Cezara ----
    { lesson: 303, type: 'quiz', title: 'ord i chr', question: 'Ile wynosi chr(ord("a") + 2)?', options: ['"b"', '"c"', '99', '"a2"'], correct: 1, explain: 'ord("a") = 97, 97 + 2 = 99, chr(99) = "c".' },
    { lesson: 303, type: 'predict', title: 'Zawinięcie alfabetu', prompt: 'Co wypisze program?', code: 'znak = "y"\nk = 3\nnowa = (ord(znak) - ord("a") + k) % 26\nprint(chr(nowa + ord("a")))', explain: 'y ma numer 24; 24 + 3 = 27; 27 % 26 = 1 → litera b. Reszta z dzielenia „zawija” alfabet.' },
    { lesson: 303, type: 'fill', title: 'Przesuń literę', prompt: 'Uzupełnij funkcję przesuwającą małą literę o k miejsc.', code: 'def przesun(znak, k):\n    poz = [[ord]](znak) - ord("a")\n    return chr((poz + k) [[%]] 26 + ord("a"))\n\nprint(przesun("x", 5))', explain: 'x (23) + 5 = 28, 28 % 26 = 2 → c.' },
    { lesson: 303, type: 'fix', title: 'Litery poza alfabetem', prompt: 'Szyfr działa dla „abc”, ale „xyz” zamienia na dziwne znaki zamiast „abc” (dla k = 3). Popraw go (tekst zawiera tylko małe litery).',
      code: 'tekst = input("Tekst: ")\nk = int(input("k: "))\nwynik = ""\nfor znak in tekst:\n    wynik = wynik + chr(ord(znak) + k)\nprint(wynik)',
      solution: 'tekst = input("Tekst: ")\nk = int(input("k: "))\nwynik = ""\nfor znak in tekst:\n    wynik = wynik + chr((ord(znak) - ord("a") + k) % 26 + ord("a"))\nprint(wynik)', tests: [['abc', 1], ['xyz', 3], ['kot', 13]],
      hint: 'Zamień literę na numer 0–25, dodaj k, weź resztę z dzielenia przez 26 i wróć do kodu znaku.', explain: 'Bez % 26 kody wychodzą poza „z”.' },
    { lesson: 303, type: 'write', title: 'Odszyfruj wiadomość', prompt: 'Wczytaj zaszyfrowany tekst (małe litery i spacje) oraz przesunięcie k. Wypisz tekst odszyfrowany (spacje bez zmian).',
      starter: 'tekst = input("Szyfr: ")\nk = int(input("k: "))\n', solution: 'tekst = input("Szyfr: ")\nk = int(input("k: "))\nwynik = ""\nfor znak in tekst:\n    if znak >= "a" and znak <= "z":\n        wynik = wynik + chr((ord(znak) - ord("a") - k) % 26 + ord("a"))\n    else:\n        wynik = wynik + znak\nprint(wynik)',
      tests: [['dod pd nrwd', 3], ['sbwkrq', 3], ['a', 1]], hint: 'Odszyfrowanie to przesunięcie o −k. Spacje przepisz bez zmian (if … else).' },
    // ---- 305 wstawianie ----
    { lesson: 305, type: 'quiz', title: 'Idea algorytmu', question: 'Na czym polega sortowanie przez wstawianie?', options: ['Szukamy najmniejszego elementu i stawiamy go na początku', 'Kolejny element wstawiamy we właściwe miejsce wśród już posortowanych', 'Zamieniamy sąsiednie elementy, aż lista będzie posortowana', 'Liczymy wystąpienia każdej wartości'], correct: 1, explain: 'A – to wybieranie, C – bąbelkowe, D – zliczanie.' },
    { lesson: 305, type: 'predict', title: 'Kroki wstawiania', prompt: 'Co wypisze program?', code: 'lista = [3, 1, 2]\nfor i in range(1, len(lista)):\n    klucz = lista[i]\n    j = i - 1\n    while j >= 0 and lista[j] > klucz:\n        lista[j + 1] = lista[j]\n        j = j - 1\n    lista[j + 1] = klucz\n    print(lista)', explain: 'Krok 1: wstawiamy 1 przed 3 → [1, 3, 2]. Krok 2: wstawiamy 2 między 1 i 3 → [1, 2, 3].' },
    { lesson: 305, type: 'parsons', title: 'Ułóż algorytm', prompt: 'Ułóż linie sortowania przez wstawianie we właściwej kolejności.', code: 'lista = [5, 2, 4, 1]\nfor i in range(1, len(lista)):\n    klucz = lista[i]\n    j = i - 1\n    while j >= 0 and lista[j] > klucz:\n        lista[j + 1] = lista[j]\n        j = j - 1\n    lista[j + 1] = klucz\nprint(lista)' },
    { lesson: 305, type: 'fix', title: 'Klucz w złym miejscu', prompt: 'Program powinien wypisać [1, 2, 4, 5], ale wynik jest inny. Popraw jedną linię.',
      code: 'lista = [5, 2, 4, 1]\nfor i in range(1, len(lista)):\n    klucz = lista[i]\n    j = i - 1\n    while j >= 0 and lista[j] > klucz:\n        lista[j + 1] = lista[j]\n        j = j - 1\n    lista[j] = klucz\nprint(lista)',
      solution: 'lista = [5, 2, 4, 1]\nfor i in range(1, len(lista)):\n    klucz = lista[i]\n    j = i - 1\n    while j >= 0 and lista[j] > klucz:\n        lista[j + 1] = lista[j]\n        j = j - 1\n    lista[j + 1] = klucz\nprint(lista)',
      hint: 'Po zakończeniu while j wskazuje element NIE większy od klucza (albo -1). Gdzie ma trafić klucz?', explain: 'Klucz wstawiamy na pozycję j + 1 – tuż za elementem, który jest od niego mniejszy.' },
    { lesson: 305, type: 'write', title: 'Malejąco', prompt: 'Napisz funkcję wstawianie_malejaco(lista), która sortuje listę MALEJĄCO metodą przez wstawianie i zwraca ją. (Nie używaj sort ani sorted.)',
      starter: 'def wstawianie_malejaco(lista):\n    # Twój kod\n    return lista\n', solution: 'def wstawianie_malejaco(lista):\n    for i in range(1, len(lista)):\n        klucz = lista[i]\n        j = i - 1\n        while j >= 0 and lista[j] < klucz:\n            lista[j + 1] = lista[j]\n            j = j - 1\n        lista[j + 1] = klucz\n    return lista\n',
      harness: '\nprint(wstawianie_malejaco([3, 1, 2]))\nprint(wstawianie_malejaco([1, 2, 3, 4]))\nprint(wstawianie_malejaco([5, 9, 1, 9, 0]))', hint: 'Wystarczy zmienić jeden znak porównania w warunku pętli while.' },
    // ---- 306 bąbelkowe ----
    { lesson: 306, type: 'quiz', title: 'Po pierwszym przejściu', question: 'Który element na pewno stoi na końcu listy po pierwszym przejściu sortowania bąbelkowego (rosnąco)?', options: ['Najmniejszy', 'Największy', 'Ten, który był pierwszy', 'Losowy'], correct: 1, explain: 'Największy element jest „niesiony” przez kolejne zamiany aż na koniec – jak bąbelek.' },
    { lesson: 306, type: 'predict', title: 'Jedno przejście', prompt: 'Co wypisze program?', code: 'lista = [4, 3, 1]\nfor j in range(len(lista) - 1):\n    if lista[j] > lista[j + 1]:\n        lista[j], lista[j + 1] = lista[j + 1], lista[j]\nprint(lista)', explain: '4 > 3 → [3, 4, 1]; 4 > 1 → [3, 1, 4]. Po jednym przejściu tylko największy jest na miejscu.' },
    { lesson: 306, type: 'fill', title: 'Uzupełnij bąbelki', prompt: 'Uzupełnij luki w sortowaniu bąbelkowym.', code: 'lista = [6, 2, 9, 1]\nn = len(lista)\nfor i in range(n - 1):\n    for j in range(n - 1 - [[i]]):\n        if lista[j] [[>]] lista[j + 1]:\n            lista[j], lista[j + 1] = lista[[[j + 1|j+1]]], lista[j]\nprint(lista)', explain: 'Wewnętrzna pętla skraca się o i, bo i największych elementów jest już na końcu.' },
    { lesson: 306, type: 'fix', title: 'IndexError', prompt: 'Program kończy się błędem IndexError. Popraw zakres pętli wewnętrznej.',
      code: 'lista = [5, 3, 8, 1]\nn = len(lista)\nfor i in range(n - 1):\n    for j in range(n - i):\n        if lista[j] > lista[j + 1]:\n            lista[j], lista[j + 1] = lista[j + 1], lista[j]\nprint(lista)',
      solution: 'lista = [5, 3, 8, 1]\nn = len(lista)\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        if lista[j] > lista[j + 1]:\n            lista[j], lista[j + 1] = lista[j + 1], lista[j]\nprint(lista)',
      hint: 'Porównujemy lista[j] z lista[j + 1]. Jaki może być największy j, żeby j + 1 nie wyszło poza listę?', explain: 'Dla j = n − 1 element j + 1 nie istnieje – zakres musi kończyć się na n − 1 − i.' },
    { lesson: 306, type: 'quiz', title: 'Porównanie sortowań', question: 'Który algorytm wykona najmniej porównań dla listy JUŻ posortowanej?', options: ['Bąbelkowe bez flagi', 'Przez wybieranie', 'Przez wstawianie', 'Wszystkie tyle samo'], correct: 2, explain: 'Wstawianie robi wtedy tylko n − 1 porównań. Bąbelkowe bez flagi i wybieranie – zawsze ok. n²/2.' },
    { lesson: 306, type: 'write', title: 'Posortuj 5 liczb', prompt: 'Wczytaj 5 liczb całkowitych (każdą osobno) do listy, posortuj je rosnąco metodą bąbelkową (bez sort i sorted) i wypisz listę.',
      starter: 'lista = []\nfor i in range(5):\n    lista.append(int(input()))\n', solution: 'lista = []\nfor i in range(5):\n    lista.append(int(input()))\nn = len(lista)\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        if lista[j] > lista[j + 1]:\n            lista[j], lista[j + 1] = lista[j + 1], lista[j]\nprint(lista)',
      tests: [[5, 3, 8, 1, 9], [1, 2, 3, 4, 5], [9, 7, 5, 3, 1]], check: 'numbers', hint: 'Dwie pętle: zewnętrzna n − 1 razy, wewnętrzna porównuje sąsiadów i zamienia.' },
    // ---- 308 Fibonacci ----
    { lesson: 308, type: 'quiz', title: 'Następny wyraz', question: 'Jaki jest kolejny wyraz ciągu: 1, 1, 2, 3, 5, 8, 13, …?', options: ['18', '21', '20', '26'], correct: 1, explain: '8 + 13 = 21.' },
    { lesson: 308, type: 'predict', title: 'Przesuwanie wyrazów', prompt: 'Co wypisze program?', code: 'a = 1\nb = 1\nfor i in range(4):\n    a, b = b, a + b\nprint(a, b)', explain: '(1, 1) → (1, 2) → (2, 3) → (3, 5) → (5, 8).' },
    { lesson: 308, type: 'fill', title: 'n-ty wyraz', prompt: 'Uzupełnij funkcję zwracającą n-ty wyraz ciągu Fibonacciego.', code: 'def fib(n):\n    a, b = 1, 1\n    for i in range(n - 1):\n        a, b = [[b]], [[a + b|a+b|b + a|b+a]]\n    return a\n\nprint(fib(10))', explain: 'F₁₀ = 55.' },
    { lesson: 308, type: 'fix', title: 'Zgubiona wartość', prompt: 'Program ma wypisać n pierwszych wyrazów ciągu Fibonacciego, ale wypisuje 1, 1, 2, 4, 8… Popraw go.',
      code: 'a = 1\nb = 1\nn = int(input("n: "))\nfor i in range(n):\n    print(a)\n    a = b\n    b = a + b',
      solution: 'a = 1\nb = 1\nn = int(input("n: "))\nfor i in range(n):\n    print(a)\n    a, b = b, a + b', tests: [[6], [8]],
      hint: 'Po a = b stara wartość a znika. Użyj zmiennej pomocniczej albo przypisania a, b = b, a + b.', explain: 'b = a + b liczyło się już z NOWYM a (równym b), więc wychodziło 2 · b.' },
    { lesson: 308, type: 'write', title: 'Suma wyrazów', prompt: 'Wczytaj n i wypisz sumę n pierwszych wyrazów ciągu Fibonacciego (dla n = 5: 1 + 1 + 2 + 3 + 5 = 12).',
      starter: 'n = int(input("n: "))\n', solution: 'n = int(input("n: "))\na = 1\nb = 1\nsuma = 0\nfor i in range(n):\n    suma = suma + a\n    a, b = b, a + b\nprint(suma)', tests: [[1], [5], [10]], check: 'numbers', hint: 'Połącz dwa wzorce: generowanie wyrazów (a, b = b, a + b) i akumulator (suma).' },
    // ---- 309 testowanie i debugowanie ----
    { lesson: 309, type: 'quiz', title: 'Rodzaj błędu', question: 'Program działa bez komunikatu o błędzie, ale wynik jest zły. To błąd:', options: ['składni', 'wykonania', 'logiczny', 'sprzętowy'], correct: 2, explain: 'Błąd logiczny nie zatrzymuje programu – wykryjesz go tylko testami.' },
    { lesson: 309, type: 'quiz', title: 'Dobry test', question: 'Funkcja szukająca maksimum zaczyna od najw = 0. Który test wykryje błąd?', options: ['[1, 2, 3]', '[5, 9, 2]', '[-4, -1, -7]', '[0, 10]'], correct: 2, explain: 'Dla samych liczb ujemnych funkcja zwróci 0, choć 0 nie ma w liście.' },
    { lesson: 309, type: 'predict', title: 'Brakujący przypadek', prompt: 'Co wypisze program? Uważaj na drugie wywołanie!', code: 'def znak(x):\n    if x > 0:\n        return "dodatnia"\n    elif x < 0:\n        return "ujemna"\n\nprint(znak(5))\nprint(znak(0))', explain: 'Dla 0 żaden warunek nie jest spełniony, a funkcja bez return zwraca None. Przypadek brzegowy!' },
    { lesson: 309, type: 'fix', title: 'Rok przestępny od AI', prompt: 'AI napisało funkcję sprawdzającą rok przestępny. Popraw ją: rok jest przestępny, gdy dzieli się przez 4 i nie dzieli się przez 100, albo dzieli się przez 400.',
      code: 'def przestepny(rok):\n    return rok % 4 == 0', solution: 'def przestepny(rok):\n    return (rok % 4 == 0 and rok % 100 != 0) or rok % 400 == 0',
      harness: '\nfor r in [2024, 2023, 1900, 2000, 2100]:\n    print(r, przestepny(r))', hint: 'Połącz trzy warunki za pomocą and i or. Sprawdź lata 1900 i 2000.', explain: '1900 i 2100 dzielą się przez 100, a nie przez 400 – nie są przestępne.' },
    { lesson: 309, type: 'fix', title: 'Pusta lista', prompt: 'Funkcja średniej kończy się błędem ZeroDivisionError dla pustej listy. Popraw ją tak, aby wtedy zwracała 0.',
      code: 'def srednia(lista):\n    return sum(lista) / len(lista)', solution: 'def srednia(lista):\n    if len(lista) == 0:\n        return 0\n    return sum(lista) / len(lista)',
      harness: '\nprint(srednia([4, 5]))\nprint(srednia([]))', hint: 'Sprawdź długość listy przed dzieleniem.', explain: 'Przypadek brzegowy obsługujemy osobnym warunkiem na początku funkcji.' }
  ];
  EX.forEach((e) => window.PyExercises.push(e));

  // =========================================================
  //  MATERIAŁY DLA NAUCZYCIELA
  // =========================================================
  Object.assign(window.PyTeacher, {
    201: {
      plan: ['5 min – po co systemy liczbowe: bity, bajty, kolory #FF0000.', '10 min – ręczna zamiana 13 → 1101 i z powrotem (tablica, wagi pozycji).', '10 min – przykłady 1–2 w trybie „Krok po kroku”: tabela pokazuje reszty i wynik.', '15 min – ćwiczenia: quiz, „co wypisze”, schemat Hornera, popraw błąd.', '5 min – bin(), hex(), int(…, 2) jako sprawdzenie.'],
      errors: ['Czytanie reszt od początku zamiast od końca.', 'Mylenie wag pozycji (zaczynanie od 2 zamiast od 1).', 'Szesnastkowo: zapis „10” zamiast „A”.', 'Program dla n = 0 wypisuje pusty napis.'],
      questions: [['Dlaczego komputer używa systemu dwójkowego?', 'Dwa stany (prąd jest / nie ma) najłatwiej i najpewniej rozróżnić elektronicznie.'], ['Ile różnych liczb zapiszesz na 8 bitach?', '2⁸ = 256 (od 0 do 255).'], ['Ile wynosi FF₁₆ dziesiętnie?', '15 · 16 + 15 = 255.']],
      tasks: [
        'n = int(input("Liczba dziesiętna: "))\nif n == 0:\n    wynik = "0"\nelse:\n    wynik = ""\n    while n > 0:\n        wynik = str(n % 2) + wynik\n        n = n // 2\nprint("Dwójkowo:", wynik)',
        'liczba = input("Liczba ósemkowa: ")\nwynik = 0\nfor cyfra in liczba:\n    wynik = wynik * 8 + int(cyfra)\nprint("Dziesiętnie:", wynik)',
        'for x in [13, 100, 255]:\n    print(x, bin(x))',
        'def zamien(n, podstawa):\n    cyfry = "0123456789ABCDEF"\n    if n == 0:\n        return "0"\n    wynik = ""\n    while n > 0:\n        wynik = cyfry[n % podstawa] + wynik\n        n = n // podstawa\n    return wynik\n\nprint(zamien(255, 2), zamien(255, 8), zamien(255, 16))'
      ]
    },
    202: {
      plan: ['5 min – rozmowa: skąd wiesz, że program działa? A kod od AI?', '10 min – specyfikacja: dane, wynik, ograniczenia (przykład 1).', '10 min – testy z assert i tabela testów (przykłady 2–3).', '15 min – ćwiczenia: przypadek brzegowy, popraw max z trzech, trójkąt.', '5 min – podsumowanie: test pisz PRZED uruchomieniem.'],
      errors: ['Testowanie tylko „typowych” danych, bez przypadków brzegowych.', 'Ustalanie oczekiwanego wyniku PO uruchomieniu programu (przepisanie tego, co wyszło).', 'Mylenie assert z if.'],
      questions: [['Czym różni się test od uruchomienia programu?', 'Test ma ustalony wcześniej oczekiwany wynik – porównujemy, a nie tylko patrzymy.'], ['Podaj przypadki brzegowe dla programu dzielącego a / b.', 'b = 0, a = 0, liczby ujemne, bardzo duże liczby.'], ['Dlaczego kod od AI trzeba testować?', 'AI może dać kod, który działa dla typowych danych, ale myli się w przypadkach brzegowych.']],
      tasks: [
        '# Dane: trzy liczby całkowite a, b, c\n# Wynik: najmniejsza z nich\na = int(input("a: "))\nb = int(input("b: "))\nc = int(input("c: "))\nnajm = a\nif b < najm:\n    najm = b\nif c < najm:\n    najm = c\nprint(najm)',
        'def wieksza(a, b):\n    if a > b:\n        return a\n    return b\n\nassert wieksza(3, 7) == 7\nassert wieksza(-3, -8) == -3\nprint("Wszystkie testy zaliczone!")',
        'def czy_parzysta(x):\n    return x % 2 == 0\n\ntesty = [[4, True], [7, False], [0, True], [-2, True], [1, False], [-7, False]]\nfor test in testy:\n    wynik = czy_parzysta(test[0])\n    print(test[0], wynik, "OK" if wynik == test[1] else "BŁĄD")',
        'def srednia(lista):\n    if len(lista) == 0:\n        return "brak ocen"\n    return sum(lista) / len(lista)\n\nprint(srednia([4, 5, 6]))\nprint(srednia([]))'
      ]
    },
    301: {
      plan: ['5 min – napis jako „lista znaków”: indeksy, len.', '10 min – przykład 2 krok po kroku: porównanie znak po znaku.', '10 min – kody znaków (ord) i kolejność alfabetyczna; pułapka wielkich liter.', '15 min – ćwiczenia: licz znaki, popraw wielkość liter, palindrom.', '5 min – podsumowanie: ==, <, lower().'],
      errors: ['Indeksowanie od 1 zamiast od 0.', 'Ostatni znak jako napis[len(napis)] → IndexError.', 'Zapominanie o wielkości liter przy porównaniu.', 'Porównywanie liczb zapisanych jako tekst ("10" < "9" to True!).'],
      questions: [['Dlaczego "Zebra" < "ala" daje True?', 'Wielkie litery mają mniejsze kody niż małe (Z = 90, a = 97).'], ['Jak dostać ostatni znak napisu?', 'napis[len(napis) - 1] (albo napis[-1]).'], ['Ile porównań znaków potrzeba, by stwierdzić, że "kot" i "kos" są różne?', 'Trzy – różnica jest dopiero na ostatniej pozycji.']],
      tasks: [
        'napis = "Python"\nfor i in range(len(napis) - 1, -1, -1):\n    print(napis[i])',
        'a = input("Pierwszy tekst: ")\nb = input("Drugi tekst: ")\npozycja = -1\nfor i in range(min(len(a), len(b))):\n    if a[i] != b[i]:\n        pozycja = i\n        break\nif pozycja == -1 and len(a) != len(b):\n    pozycja = min(len(a), len(b))\nprint("Pierwsza różnica na pozycji:", pozycja)',
        'a = input("Słowo 1: ")\nb = input("Słowo 2: ")\nc = input("Słowo 3: ")\nslowa = [a, b, c]\nfor i in range(3):\n    for j in range(2 - i):\n        if slowa[j].lower() > slowa[j + 1].lower():\n            slowa[j], slowa[j + 1] = slowa[j + 1], slowa[j]\nprint(slowa)',
        'for kod in range(ord("a"), ord("z") + 1):\n    print(chr(kod), kod)'
      ]
    },
    302: {
      plan: ['5 min – gdzie szukamy wzorców: Ctrl+F, wyszukiwarki, DNA.', '10 min – metoda naiwna na tablicy: przykładamy wzorzec do kolejnych pozycji.', '10 min – przykłady 1–2 w trybie „Krok po kroku”.', '15 min – ćwiczenia: pozycje startowe, wycinki, popraw zakres, wszystkie wystąpienia.', '5 min – ile porównań? (przykład 3) i gotowe in / find.'],
      errors: ['Zakres range(len(tekst)) – wychodzenie poza tekst albo range(len(tekst) - m) – pominięcie ostatniej pozycji.', 'Mylenie wycinka tekst[i:i+m] (koniec niewliczany).', 'Brak obsługi braku wystąpień (-1).'],
      questions: [['Ile pozycji startowych dla tekstu długości n i wzorca długości m?', 'n − m + 1.'], ['Kiedy metoda naiwna robi najwięcej porównań?', 'Gdy wzorzec prawie pasuje na wielu pozycjach, np. tekst „aaaa…ab”, wzorzec „aab”.'], ['Co zwraca find, gdy wzorca nie ma?', '-1.']],
      tasks: [
        'tekst = "abrakadabra"\nwzorzec = "abra"\nm = len(wzorzec)\nlicznik = 0\nfor i in range(len(tekst) - m + 1):\n    if tekst[i:i + m] == wzorzec:\n        licznik = licznik + 1\nprint("Liczba wystąpień:", licznik)',
        'tekst = input("Tekst: ")\nwzorzec = input("Wzorzec: ")\nn = len(tekst)\nm = len(wzorzec)\nfor i in range(n - m + 1):\n    pasuje = True\n    for j in range(m):\n        if tekst[i + j] != wzorzec[j]:\n            pasuje = False\n            break\n    if pasuje:\n        print("Pozycja", i)',
        'tekst = "abcdefghij"\nwzorzec = "xyz"\nporownania = 0\nfor i in range(len(tekst) - len(wzorzec) + 1):\n    for j in range(len(wzorzec)):\n        porownania = porownania + 1\n        if tekst[i + j] != wzorzec[j]:\n            break\nprint("Porównań znaków:", porownania)',
        'def znajdz_ostatni(tekst, wzorzec):\n    m = len(wzorzec)\n    wynik = -1\n    for i in range(len(tekst) - m + 1):\n        if tekst[i:i + m] == wzorzec:\n            wynik = i\n    return wynik\n\nprint(znajdz_ostatni("abrakadabra", "abra"))'
      ]
    },
    303: {
      plan: ['5 min – historia: szyfr Juliusza Cezara, po co szyfrowanie.', '10 min – ord / chr i numer litery w alfabecie (przykład 1).', '10 min – zawijanie alfabetu resztą z dzielenia (przykład 2 krok po kroku).', '15 min – ćwiczenia: przesuń literę, popraw zawijanie, odszyfruj.', '5 min – łamanie szyfru (przykład 4) – dlaczego Cezar jest słaby.'],
      errors: ['Brak % 26 – litery wychodzą poza „z”.', 'Szyfrowanie spacji i znaków interpunkcyjnych.', 'Mylenie ord i chr.', 'Wielkie litery traktowane jak małe.'],
      questions: [['Ile jest możliwych kluczy w szyfrze Cezara?', '25 sensownych przesunięć (26 to brak zmiany).'], ['Jak odszyfrować, znając k?', 'Przesunąć o −k (albo o 26 − k).'], ['Dlaczego Cezar nie nadaje się do ochrony haseł?', 'Można sprawdzić wszystkie 25 kluczy w ułamku sekundy.']],
      tasks: [
        'for kod in range(ord("a"), ord("z") + 1):\n    print(chr(kod), end=" ")\nprint()',
        'tekst = input("Tekst: ")\nk = int(input("Przesunięcie: "))\nszyfr = ""\nfor znak in tekst:\n    if "a" <= znak <= "z":\n        szyfr = szyfr + chr((ord(znak) - ord("a") + k) % 26 + ord("a"))\n    elif "A" <= znak <= "Z":\n        szyfr = szyfr + chr((ord(znak) - ord("A") + k) % 26 + ord("A"))\n    else:\n        szyfr = szyfr + znak\nprint("Szyfr:", szyfr)',
        'def cezar(tekst, k):\n    wynik = ""\n    for znak in tekst:\n        if "a" <= znak <= "z":\n            wynik = wynik + chr((ord(znak) - 97 + k) % 26 + 97)\n        else:\n            wynik = wynik + znak\n    return wynik\n\ntajne = cezar("ola", 13)\nprint(tajne)\nprint(cezar(tajne, 13))',
        '# Sensowne słowo pojawia się dla k = 3: python\nszyfr = "sbwkrq"\nk = 3\nprint("".join(chr((ord(z) - 97 - k) % 26 + 97) for z in szyfr))'
      ]
    },
    305: {
      plan: ['5 min – układanie kart w ręce: demonstracja z kartkami z liczbami.', '10 min – wstawianie jednego elementu (przykład 1, krok po kroku).', '10 min – cały algorytm (przykład 2): posortowana część rośnie.', '15 min – ćwiczenia: idea, co wypisze, rozsypanka, popraw, malejąco.', '5 min – ile porównań dla listy posortowanej i odwróconej (przykład 4).'],
      errors: ['Wstawienie klucza na pozycję j zamiast j + 1.', 'Brak warunku j >= 0 – wyjście poza listę (lista[-1]).', 'Pętla zewnętrzna od 0 zamiast od 1.', 'Nadpisanie klucza przed zapamiętaniem go w zmiennej.'],
      questions: [['Dlaczego pętla zewnętrzna zaczyna się od 1?', 'Jednoelementowa lewa część (indeks 0) jest już posortowana.'], ['Ile porównań dla listy już posortowanej?', 'n − 1 – każdy klucz porównujemy tylko z poprzednim elementem.'], ['Po co zapamiętujemy klucz w osobnej zmiennej?', 'Przesuwanie elementów w prawo nadpisuje jego miejsce.']],
      tasks: [
        'lista = [2, 5, 8, 11, 1]\nklucz = lista[4]\nj = 3\nprzesuniecia = 0\nwhile j >= 0 and lista[j] > klucz:\n    lista[j + 1] = lista[j]\n    j = j - 1\n    przesuniecia = przesuniecia + 1\nlista[j + 1] = klucz\nprint(lista, "przesunięć:", przesuniecia)',
        'lista = []\nfor i in range(5):\n    lista.append(int(input("Liczba: ")))\nfor i in range(1, len(lista)):\n    klucz = lista[i]\n    j = i - 1\n    while j >= 0 and lista[j] > klucz:\n        lista[j + 1] = lista[j]\n        j = j - 1\n    lista[j + 1] = klucz\nprint(lista)',
        'def wstawianie(lista):\n    for i in range(1, len(lista)):\n        klucz = lista[i]\n        j = i - 1\n        while j >= 0 and lista[j] < klucz:\n            lista[j + 1] = lista[j]\n            j = j - 1\n        lista[j + 1] = klucz\n    return lista\n\nprint(wstawianie([4, 2, 5, 3, 6, 1]))',
        'def porownania(lista):\n    licznik = 0\n    for i in range(1, len(lista)):\n        klucz = lista[i]\n        j = i - 1\n        while j >= 0:\n            licznik = licznik + 1\n            if lista[j] > klucz:\n                lista[j + 1] = lista[j]\n                j = j - 1\n            else:\n                break\n        lista[j + 1] = klucz\n    return licznik\n\nprint(porownania([2, 1, 4, 3, 6, 5]))'
      ]
    },
    306: {
      plan: ['5 min – demonstracja: uczniowie ustawiają się według wzrostu, zamieniając się z sąsiadem.', '10 min – jedno przejście (przykład 1) – największy „wypływa”.', '10 min – pełny algorytm i wersja z flagą (przykłady 2–3).', '10 min – ćwiczenia: co wypisze, uzupełnij, IndexError.', '10 min – porównanie sortowań (przykład 4): tabela na tablicy – dane posortowane / odwrócone / losowe.'],
      errors: ['Zakres pętli wewnętrznej do n zamiast n − 1 − i → IndexError.', 'Zamiana bez zmiennej pomocniczej: lista[j] = lista[j + 1]; lista[j + 1] = lista[j].', 'Brak resetowania flagi zamiana w każdym przejściu.'],
      questions: [['Ile przejść wystarczy dla listy n-elementowej?', 'n − 1 (z flagą często mniej).'], ['Kiedy wersja z flagą kończy po jednym przejściu?', 'Gdy lista jest już posortowana.'], ['Który algorytm wybrać dla prawie posortowanych danych i dlaczego?', 'Wstawianie (albo bąbelkowe z flagą) – robią wtedy mało porównań.']],
      tasks: [
        'lista = [9, 7, 5, 3]\nfor j in range(len(lista) - 1):\n    if lista[j] > lista[j + 1]:\n        lista[j], lista[j + 1] = lista[j + 1], lista[j]\n    print(lista)\n# 9 trafia na koniec po jednym przejściu',
        'lista = [5, 1, 4, 2, 8]\nn = len(lista)\nzamiany = 0\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        if lista[j] > lista[j + 1]:\n            lista[j], lista[j + 1] = lista[j + 1], lista[j]\n            zamiany = zamiany + 1\nprint(lista, "zamian:", zamiany)',
        'lista = [1, 2, 3, 4, 5, 6]\nn = len(lista)\nprzejscia = 0\nfor i in range(n - 1):\n    zamiana = False\n    przejscia = przejscia + 1\n    for j in range(n - 1 - i):\n        if lista[j] > lista[j + 1]:\n            lista[j], lista[j + 1] = lista[j + 1], lista[j]\n            zamiana = True\n    if not zamiana:\n        break\nprint("Przejść:", przejscia)',
        'def wybieranie(lista):\n    licznik = 0\n    n = len(lista)\n    for i in range(n - 1):\n        m = i\n        for j in range(i + 1, n):\n            licznik = licznik + 1\n            if lista[j] < lista[m]:\n                m = j\n        lista[i], lista[m] = lista[m], lista[i]\n    return licznik\n\nfor dane in [[1, 2, 3, 4, 5, 6, 7, 8], [8, 7, 6, 5, 4, 3, 2, 1]]:\n    print(dane, "wybieranie:", wybieranie(dane[:]))'
      ]
    },
    308: {
      plan: ['5 min – króliki Fibonacciego i spirale w naturze.', '10 min – wyrazy na tablicy; pułapka a = b; b = a + b.', '10 min – przykłady 1–2 krok po kroku: tabela pokazuje a i b.', '15 min – ćwiczenia: co wypisze, uzupełnij, popraw, suma wyrazów.', '5 min – złota liczba (przykład 4).'],
      errors: ['Nadpisanie a przed obliczeniem b (a = b; b = a + b).', 'Przesunięcie o jeden: zła liczba obrotów pętli dla n-tego wyrazu.', 'Liczenie rekurencyjne dla dużych n – bardzo wolne (warto wspomnieć).'],
      questions: [['Dlaczego wystarczą dwie zmienne?', 'Każdy nowy wyraz zależy tylko od dwóch poprzednich.'], ['Co robi a, b = b, a + b?', 'Najpierw oblicza prawą stronę (stare b, stare a + b), potem przypisuje obie wartości naraz.'], ['Ile obrotów pętli potrzeba do F(n) w funkcji fib?', 'n − 1.']],
      tasks: [
        'n = int(input("Ile wyrazów? "))\na = 1\nb = 1\nwyrazy = []\nfor i in range(n):\n    wyrazy.append(str(a))\n    a, b = b, a + b\nprint(", ".join(wyrazy))',
        'def fib(n):\n    a = 1\n    b = 1\n    for i in range(n - 1):\n        a, b = b, a + b\n    return a\n\nprint("F(100) ma", len(str(fib(100))), "cyfr")',
        'a = 1\nb = 1\nnr = 1\nwhile a <= 1000000:\n    a, b = b, a + b\n    nr = nr + 1\nprint("Wyraz nr", nr, "=", a)',
        'a = 1\nb = 1\nfor i in range(15):\n    a, b = b, a + b\n    print(b, "/", a, "=", round(b / a, 6))'
      ]
    },
    309: {
      plan: ['5 min – trzy rodzaje błędów (składni, wykonania, logiczne) z przykładami.', '10 min – print kontrolny i tabela śledzenia (przykład 1) – znajdź błąd dla liczb ujemnych.', '10 min – testy z assert i przypadki brzegowe (przykład 2).', '15 min – ćwiczenia: rodzaj błędu, dobry test, None, rok przestępny od AI, pusta lista.', '5 min – lista kontrolna testowania: 0, ujemne, puste, jeden element, równe wartości.'],
      errors: ['Testowanie tylko danymi, dla których program „na pewno działa”.', 'Usuwanie komunikatu błędu zamiast czytania go (linia, typ błędu).', 'Poprawianie objawów (wpisanie wyniku na sztywno) zamiast przyczyny.'],
      questions: [['Jak odróżnić błąd wykonania od logicznego?', 'Wykonania – program przerywa się z komunikatem; logiczny – działa, ale wynik jest zły.'], ['Co zwraca funkcja, która nie wykona żadnego return?', 'None.'], ['Jak sprawdzić kod od AI?', 'Uruchomić go dla przygotowanych wcześniej testów, w tym przypadków brzegowych, i przeczytać linia po linii.']],
      tasks: [
        'liczby = [-5, -2, -9]\nnajw = liczby[0]\nfor x in liczby:\n    if x > najw:\n        najw = x\nprint("Największa:", najw)',
        'def najwieksza(lista):\n    najw = lista[0]\n    for x in lista:\n        if x > najw:\n            najw = x\n    return najw\n\nassert najwieksza([-4]) == -4\nprint("Testy zaliczone")',
        'a = 10\nb = 0\nif b != 0:\n    print(a / b)\nelse:\n    print("Nie można dzielić przez 0")',
        'def przestepny(rok):\n    return (rok % 4 == 0 and rok % 100 != 0) or rok % 400 == 0\n\nfor rok in [2024, 2023, 1900, 2000]:\n    print(rok, przestepny(rok))'
      ]
    }
  });

  // =========================================================
  //  KURSY (wybór klasy)
  // =========================================================
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  window.PyCourses = [
    { id: 'sp8', short: 'SP kl. 8', name: 'Szkoła podstawowa – klasa 8', icon: '🎒', numbering: 'nr',
      desc: 'Lekcje 9–22: algorytmy, Python od podstaw, klocki → kod, algorytmy na liczbach, wyszukiwanie i sortowanie.',
      lessons: range(9, 22).map((nr) => ({ nr })) },
    { id: 'lo2', short: 'LO kl. II', name: 'Liceum – klasa II (zakres podstawowy)', icon: '🎓', numbering: 'index',
      desc: 'Systemy liczbowe, specyfikacja zadania i testowanie, zmienne, warunki, pętle, funkcje i listy.',
      lessons: [{ nr: 201, group: 'Systemy liczbowe' }, { nr: 202, group: 'Rozwiązywanie problemów i programowanie' },
        ...[10, 11, 12, 13].map((nr) => ({ nr, group: 'Rozwiązywanie problemów i programowanie' })),
        { nr: 14, group: 'Funkcje i listy' }, { nr: 15, group: 'Funkcje i listy' }] },
    { id: 'lo3', short: 'LO kl. III', name: 'Liceum – klasa III (zakres podstawowy)', icon: '🧠', numbering: 'index',
      desc: 'Porównywanie tekstów, wyszukiwanie wzorca, szyfr Cezara, pierwszość, NWD/NWW, sortowanie, ciąg Fibonacciego, testowanie.',
      lessons: [{ nr: 301, group: 'Algorytmy na tekstach' }, { nr: 302, group: 'Algorytmy na tekstach' }, { nr: 303, group: 'Algorytmy na tekstach' },
        { nr: 16, group: 'Algorytmy na liczbach' }, { nr: 17, group: 'Algorytmy na liczbach' },
        { nr: 305, group: 'Sortowanie' }, { nr: 306, group: 'Sortowanie' }, { nr: 21, group: 'Sortowanie' },
        { nr: 308, group: 'Ciągi' }, { nr: 309, group: 'Testowanie i debugowanie' }] }
  ];
})();
