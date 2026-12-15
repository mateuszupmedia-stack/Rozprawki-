/* =========================================================
   PY Blocks – lekcje 9–22 i przykłady programów.
   Każdy przykład budowany jest z klocków za pomocą
   krótkich funkcji pomocniczych (mini-język poniżej).
   ========================================================= */
(function () {
  'use strict';

  // ---------- Mini-język do budowania klocków ----------
  function chain(arr) {
    const list = arr.filter(Boolean);
    for (let i = 0; i < list.length - 1; i++) list[i].next = { block: list[i + 1] };
    return list[0];
  }
  function B(type, fields, inputs) {
    const blk = { type };
    if (fields && Object.keys(fields).length) blk.fields = fields;
    if (inputs) {
      blk.inputs = {};
      for (const k in inputs) {
        const v = inputs[k]; if (v == null) continue;
        if (Array.isArray(v)) { if (v.length) blk.inputs[k] = { block: chain(v.map(clone)) }; }
        else blk.inputs[k] = { block: clone(v) };
      }
    }
    return blk;
  }
  const clone = (o) => JSON.parse(JSON.stringify(o));
  // wartości
  const n = (x) => B('py_num', { NUM: x });
  const t = (s) => B('py_text', { TEXT: s });
  const v = (name) => B('py_get', { VAR: name });
  const T = B('py_bool', { BOOL: 'True' }), Fa = B('py_bool', { BOOL: 'False' });
  const ar = (a, op, b) => B('py_arith', { OP: op }, { A: a, B: b });
  const cmp = (a, op, b) => B('py_compare', { OP: op }, { A: a, B: b });
  const and = (a, b) => B('py_logic', { OP: 'and' }, { A: a, B: b });
  const or = (a, b) => B('py_logic', { OP: 'or' }, { A: a, B: b });
  const not = (a) => B('py_not', {}, { A: a });
  const inp = (p) => B('py_input', { PROMPT: p });
  const inpInt = (p) => B('py_input_int', { PROMPT: p });
  const int = (x) => B('py_int', {}, { VALUE: x });
  const str = (x) => B('py_str', {}, { VALUE: x });
  const rnd = (a, b) => B('py_randint', {}, { A: a, B: b });
  const list = (items) => B('py_list', { ITEMS: items });
  const emptyList = () => B('py_list_empty');
  const zeros = (x) => B('py_list_zeros', {}, { N: x });
  const lget = (l, i) => B('py_list_get', { LIST: l }, { INDEX: i });
  const fn = (f, x) => B('py_func', { FUNC: f }, { VALUE: x });
  const callE = (name, args) => B('py_call_expr', { NAME: name, ARGS: args });
  const inL = (a, b) => B('py_in', {}, { A: a, B: b });
  const rawE = (c) => B('py_raw_expr', { CODE: c });
  // instrukcje
  const print = (x) => B('py_print', {}, { VALUE: x });
  const print2 = (a, b) => B('py_print2', {}, { A: a, B: b });
  const print3 = (a, b, c) => B('py_print3', {}, { A: a, B: b, C: c });
  const comment = (s) => B('py_comment', { TEXT: s });
  const set = (name, x) => B('py_set', { VAR: name }, { VALUE: x });
  const chg = (name, op, x) => B('py_change', { VAR: name, OP: op }, { VALUE: x });
  const ifb = (c, d) => B('py_if', {}, { COND: c, DO: d });
  const ifelse = (c, d, e) => B('py_if_else', {}, { COND: c, DO: d, ELSE: e });
  const ifelif = (c, d, c2, d2, e) => B('py_if_elif_else', {}, { COND: c, DO: d, COND2: c2, DO2: d2, ELSE: e });
  const forN = (name, x, d) => B('py_for_range', { VAR: name }, { N: x, DO: d });
  const forR = (name, a, b, d) => B('py_for_range2', { VAR: name }, { FROM: a, TO: b, DO: d });
  const forR3 = (name, a, b, s, d) => B('py_for_range3', { VAR: name }, { FROM: a, TO: b, STEP: s, DO: d });
  const forEach = (name, l, d) => B('py_for_each', { VAR: name }, { LIST: l, DO: d });
  const whileb = (c, d) => B('py_while', {}, { COND: c, DO: d });
  const brk = () => B('py_break');
  const def = (name, params, d) => B('py_def', { NAME: name, PARAMS: params }, { DO: d });
  const ret = (x) => B('py_return', {}, { VALUE: x });
  const call = (name, args) => B('py_call', { NAME: name, ARGS: args });
  const lset = (l, i, x) => B('py_list_set', { LIST: l }, { INDEX: i, VALUE: x });
  const lchg = (l, i, op, x) => B('py_list_change', { LIST: l, OP: op }, { INDEX: i, VALUE: x });
  const append = (l, x) => B('py_list_append', { LIST: l }, { VALUE: x });
  const sort = (l) => B('py_list_sort', { LIST: l });
  const swap = (l, i, j) => B('py_list_swap', { LIST: l }, { I: i, J: j });

  // Program = lista łańcuchów (każdy łańcuch to tablica instrukcji)
  const P = (...chains) => chains.map((c) => chain(c.map(clone)));

  // udostępnione dla trybu „Lekcja krok po kroku” (klocki startowe w zadaniach)
  const raw = (c) => B('py_raw', { CODE: c });
  window.PyDSL = { raw, B, P, n, t, v, T, Fa, ar, cmp, and, or, not, inp, inpInt, int, str, rnd, list, emptyList, zeros, lget, fn, callE, inL, rawE,
    print, print2, print3, comment, set, chg, ifb, ifelse, ifelif, forN, forR, forR3, forEach, whileb, brk, def, ret, call, lset, lchg, append, sort, swap };

  // =========================================================
  //  LEKCJE
  // =========================================================
  const LESSONS = [
    {
      nr: 9, title: 'Sposoby przedstawiania algorytmów', group: 'Podstawy programowania',
      goal: 'Algorytm to przepis: skończony ciąg kroków prowadzący do rozwiązania problemu. Ten sam algorytm można zapisać słownie, jako listę kroków, schematem blokowym albo w języku programowania.',
      theory: [
        '<b>Opis słowny</b> – zwykłe zdania, np. „Pobierz dwie liczby, dodaj je i podziel przez 2”.',
        '<b>Lista kroków</b> – ponumerowane, krótkie polecenia wykonywane po kolei. Zobacz zakładkę <i>Kod</i> – przy każdej linijce jest jej opis słowny.',
        '<b>Schemat blokowy</b> – rysunek z figur: owal (start/stop), równoległobok (wczytaj/wypisz), prostokąt (oblicz), romb (warunek). Zobacz zakładkę <i>Schemat</i>.',
        '<b>Program</b> – zapis zrozumiały dla komputera. Klocki na planszy to właśnie program w Pythonie.'
      ],
      examples: [
        {
          title: 'Średnia dwóch liczb', desc: 'Klasyczny algorytm liniowy: wczytaj → oblicz → wypisz. Porównaj zakładki po lewej: Kod (z opisem każdej linijki) i Schemat.',
          task: 'Zmień program tak, aby liczył średnią TRZECH liczb. Jak zmieni się schemat blokowy?',
          blocks: P([set('a', inpInt('Podaj pierwszą liczbę: ')), set('b', inpInt('Podaj drugą liczbę: ')), set('srednia', ar(ar(v('a'), '+', v('b')), '/', n(2))), print2(t('Średnia wynosi:'), v('srednia'))])
        },
        {
          title: 'Przepis na herbatę (algorytm z życia)', desc: 'Algorytm nie musi dotyczyć liczb. Tu kolejne kroki to po prostu polecenia wypisywane na ekran – zwróć uwagę, że KOLEJNOŚĆ ma znaczenie.',
          task: 'Zamień miejscami dwa klocki (np. „zalej wrzątkiem” i „nastaw wodę”). Czy algorytm nadal ma sens?',
          blocks: P([print(t('1. Nastaw wodę w czajniku')), print(t('2. Włóż torebkę herbaty do kubka')), print(t('3. Zalej wrzątkiem')), print(t('4. Odczekaj 3 minuty')), print(t('5. Wyjmij torebkę')), print(t('Herbata gotowa!'))])
        },
        {
          title: 'Algorytm z warunkiem: czy zdałeś?', desc: 'Algorytm rozgałęziony – romb w schemacie blokowym ma dwa wyjścia: TAK i NIE.',
          task: 'Dodaj trzeci przypadek: 90 punktów i więcej → „Wynik celujący!” (użyj klocka if / elif / else).',
          blocks: P([set('punkty', inpInt('Ile punktów zdobyłeś (0–100)? ')), ifelse(cmp(v('punkty'), '>=', n(50)), [print(t('Zaliczone!'))], [print(t('Niestety, nie zaliczone.'))])])
        },
        {
          title: 'Algorytm z powtarzaniem: odliczanie', desc: 'Algorytm iteracyjny – pewne kroki się powtarzają. W schemacie widać pętlę, która „wraca” do warunku.',
          task: 'Zmień odliczanie tak, aby zaczynało się od 10.',
          blocks: P([set('licznik', n(5)), whileb(cmp(v('licznik'), '>', n(0)), [print(v('licznik')), chg('licznik', '-=', n(1))]), print(t('Start!'))])
        }
      ]
    },
    {
      nr: 10, title: 'Programowanie i środowisko IDLE. Pierwszy program', group: 'Podstawy programowania',
      goal: 'Poznajesz instrukcję print(), która wypisuje tekst na ekranie. Kod z prawej strony możesz skopiować do IDLE (Plik → Nowy plik → wklej → F5) – zadziała tak samo.',
      theory: [
        '<code>print("tekst")</code> wypisuje tekst. Tekst zawsze zapisujemy w cudzysłowie.',
        'Liczby wypisujemy bez cudzysłowu: <code>print(2 + 3)</code> wypisze <b>5</b>, a <code>print("2 + 3")</code> wypisze <b>2 + 3</b>.',
        'Każdy print() zaczyna nową linię. Pusty <code>print()</code> robi odstęp.',
        'Linia zaczynająca się od <code>#</code> to komentarz – Python go pomija.'
      ],
      examples: [
        { title: 'Witaj, świecie!', desc: 'Tradycyjny pierwszy program każdego programisty.', task: 'Dopisz drugą linię, w której program przedstawi się Twoim imieniem.',
          blocks: P([comment('Mój pierwszy program'), print(t('Witaj, świecie!'))]) },
        { title: 'Wizytówka', desc: 'Kilka instrukcji print wykonuje się po kolei, od góry do dołu. Pusty print() robi odstęp.', task: 'Ułóż własną wizytówkę: imię, klasa, ulubiony przedmiot, hobby.',
          blocks: P([print(t('==============')), print(t('Jan Kowalski')), print(t('Klasa 8b')), print(), print(t('Hobby: piłka nożna')), print(t('=============='))]) },
        { title: 'Tekst czy liczba?', desc: 'Porównaj wynik: liczby Python obliczy, a tekst w cudzysłowie wypisze dosłownie.', task: 'Sprawdź, co wypisze print z działaniem 10 * 10 w cudzysłowie i bez.',
          blocks: P([print(t('2 + 3')), print(ar(n(2), '+', n(3))), print2(t('2 + 3 ='), ar(n(2), '+', n(3)))]) },
        { title: 'Kalkulator w jednej linii', desc: 'Python jako kalkulator: print potrafi wypisać kilka rzeczy naraz, oddzielonych przecinkami.', task: 'Wypisz, ile minut ma doba (24 * 60) oraz ile sekund.',
          blocks: P([print2(t('Dodawanie: 7 + 3 ='), ar(n(7), '+', n(3))), print2(t('Mnożenie: 7 * 3 ='), ar(n(7), '*', n(3))), print2(t('Dzielenie: 7 / 2 ='), ar(n(7), '/', n(2))), print2(t('Potęga: 2 ** 10 ='), ar(n(2), '**', n(10)))]) }
      ]
    },
    {
      nr: 11, title: 'Zmienne w Pythonie', group: 'Podstawy programowania',
      goal: 'Zmienna to „pudełko z nazwą”, w którym program przechowuje wartość. Wartość można odczytać, zmienić i wykorzystać w obliczeniach.',
      theory: [
        '<code>wiek = 14</code> – znak <b>=</b> oznacza „zapisz w zmiennej”, a nie „równa się”.',
        'Nazwy zmiennych: bez spacji i polskich liter, nie mogą zaczynać się od cyfry, np. <code>liczba_uczniow</code>.',
        '<code>input()</code> wczytuje <b>tekst</b>. Żeby liczyć, zamień go na liczbę: <code>int(input())</code>.',
        '<code>x += 1</code> to skrót od <code>x = x + 1</code>.'
      ],
      examples: [
        { title: 'Przywitanie po imieniu', desc: 'Program pyta o imię, zapisuje je w zmiennej i używa w odpowiedzi.', task: 'Zapytaj też o ulubiony kolor i wypisz: „Imię lubi kolor …”.',
          blocks: P([set('imie', inp('Jak masz na imię? ')), print2(t('Cześć,'), v('imie'))]) },
        { title: 'Za 5 lat…', desc: 'int(input()) zamienia odpowiedź na liczbę – dzięki temu można do niej coś dodać.', task: 'Usuń int( ) i sprawdź, jaki błąd pokaże Python. Dlaczego?',
          blocks: P([set('wiek', inpInt('Ile masz lat? ')), set('za_5_lat', ar(v('wiek'), '+', n(5))), print3(t('Za 5 lat będziesz mieć'), v('za_5_lat'), t('lat.'))]) },
        { title: 'Zmienna się zmienia', desc: 'Ta sama zmienna może mieć różne wartości w różnych momentach programu. Śledź wartość punkty linijka po linijce.', task: 'Dodaj karę: odejmij 3 punkty (-=) i wypisz wynik.',
          blocks: P([set('punkty', n(0)), print2(t('Na start:'), v('punkty')), chg('punkty', '+=', n(10)), print2(t('Po zadaniu 1:'), v('punkty')), set('punkty', ar(v('punkty'), '*', n(2))), print2(t('Po bonusie x2:'), v('punkty'))]) },
        { title: 'Zamiana wartości dwóch zmiennych', desc: 'Klasyczny problem: jak zamienić zawartość dwóch „pudełek”? Potrzebna jest zmienna pomocnicza.', task: 'Co się stanie, jeśli pominiesz zmienną pomoc? Sprawdź!',
          blocks: P([set('a', n(5)), set('b', n(8)), print3(t('Przed zamianą (a, b):'), v('a'), v('b')), set('pomoc', v('a')), set('a', v('b')), set('b', v('pomoc')), print3(t('Po zamianie (a, b):'), v('a'), v('b'))]) },
        { title: 'Pole i obwód prostokąta', desc: 'Zmienne przechowują dane wejściowe i wyniki obliczeń.', task: 'Napisz program liczący pole i obwód kwadratu o boku podanym przez użytkownika.',
          blocks: P([set('a', inpInt('Bok a: ')), set('b', inpInt('Bok b: ')), set('pole', ar(v('a'), '*', v('b'))), set('obwod', ar(ar(n(2), '*', v('a')), '+', ar(n(2), '*', v('b')))), print2(t('Pole ='), v('pole')), print2(t('Obwód ='), v('obwod'))]) }
      ]
    },
    {
      nr: 12, title: 'Instrukcja warunkowa', group: 'Podstawy programowania',
      goal: 'Instrukcja if pozwala programowi podejmować decyzje: wykonać pewne instrukcje tylko wtedy, gdy warunek jest spełniony.',
      theory: [
        '<code>if warunek:</code> – instrukcje z wcięciem pod spodem wykonają się tylko, gdy warunek jest prawdziwy (True).',
        '<code>else:</code> – „w przeciwnym razie”. <code>elif</code> – „a jeśli nie, to sprawdź kolejny warunek”.',
        'Porównania: <code>==</code> równe, <code>!=</code> różne, <code>&lt;  &gt;  &lt;=  &gt;=</code>.',
        'Łączenie warunków: <code>and</code> (oba muszą być prawdziwe), <code>or</code> (wystarczy jeden).',
        '<b>Wcięcie</b> (4 spacje) pokazuje, co należy do if-a. To w Pythonie bardzo ważne!'
      ],
      examples: [
        { title: 'Pełnoletność', desc: 'Najprostszy if z else – dwie drogi.', task: 'Dopisz wypisanie, za ile lat użytkownik będzie pełnoletni (tylko jeśli jest niepełnoletni).',
          blocks: P([set('wiek', inpInt('Ile masz lat? ')), ifelse(cmp(v('wiek'), '>=', n(18)), [print(t('Jesteś pełnoletni.'))], [print(t('Jesteś niepełnoletni.'))])]) },
        { title: 'Parzysta czy nieparzysta?', desc: 'Reszta z dzielenia przez 2 (operator %) mówi, czy liczba jest parzysta.', task: 'Zmień program tak, aby sprawdzał podzielność przez 3.',
          blocks: P([set('liczba', inpInt('Podaj liczbę: ')), ifelse(cmp(ar(v('liczba'), '%', n(2)), '==', n(0)), [print(t('Liczba parzysta'))], [print(t('Liczba nieparzysta'))])]) },
        { title: 'Ocena ze sprawdzianu (elif)', desc: 'Kilka przypadków: Python sprawdza warunki od góry i wykonuje PIERWSZY prawdziwy.', task: 'Rozbuduj skalę: użyj zagnieżdżonych if-ów, by dodać oceny 3 i 4.',
          blocks: P([set('procent', inpInt('Ile procent zdobyłeś? ')), ifelif(cmp(v('procent'), '>=', n(90)), [print(t('Ocena: 5 – brawo!'))], cmp(v('procent'), '>=', n(40)), [print(t('Ocena pozytywna'))], [print(t('Ocena: 1 – trzeba poprawić'))])]) },
        { title: 'Większa z dwóch liczb', desc: 'Porównanie dwóch zmiennych.', task: 'Dodaj przypadek, gdy liczby są równe (elif a == b).',
          blocks: P([set('a', inpInt('Pierwsza liczba: ')), set('b', inpInt('Druga liczba: ')), ifelse(cmp(v('a'), '>', v('b')), [print2(t('Większa jest:'), v('a'))], [print2(t('Większa (lub równa) jest:'), v('b'))])]) },
        { title: 'Bilet ulgowy (and / or)', desc: 'Warunek złożony: ulga przysługuje dzieciom do 7 lat LUB seniorom od 65 lat.', task: 'Dodaj warunek z and: zniżka dla ucznia w wieku 7–18 lat.',
          blocks: P([set('wiek', inpInt('Ile masz lat? ')), ifelse(or(cmp(v('wiek'), '<', n(7)), cmp(v('wiek'), '>=', n(65))), [print(t('Bilet bezpłatny'))], [print(t('Bilet normalny: 5 zł'))])]) },
        { title: 'Zgadnij liczbę', desc: 'Komputer losuje liczbę, a gracz zgaduje. Mini-gra z jedną próbą.', task: 'Dodaj podpowiedź „za mało” / „za dużo” przy błędnej odpowiedzi.',
          blocks: P([set('sekret', rnd(n(1), n(10))), set('strzal', inpInt('Zgadnij liczbę od 1 do 10: ')), ifelse(cmp(v('strzal'), '==', v('sekret')), [print(t('Trafiłeś!'))], [print2(t('Pudło! To była liczba'), v('sekret'))])]) }
      ]
    },
    {
      nr: 13, title: 'Instrukcja iteracyjna for', group: 'Podstawy programowania',
      goal: 'Pętla for powtarza instrukcje określoną liczbę razy. Zamiast pisać 100 razy print, piszesz go raz w pętli.',
      theory: [
        '<code>for i in range(5):</code> – powtórz 5 razy; i = 0, 1, 2, 3, 4.',
        '<code>range(1, 11)</code> – liczby od 1 do 10 (koniec <b>nie</b> jest wliczany!).',
        '<code>range(0, 20, 5)</code> – od 0 do 19 co 5: 0, 5, 10, 15.',
        'Zmienna pętli (i) zmienia się w każdym obrocie – można jej używać w środku.',
        'Typowy wzorzec: <b>akumulator</b> – zmienna (np. suma = 0), do której w pętli coś dodajemy.'
      ],
      examples: [
        { title: 'Powtórz 5 razy', desc: 'Najprostsza pętla: ten sam tekst kilka razy.', task: 'Zmień liczbę powtórzeń na 10. Wypisz też numer obrotu i.',
          blocks: P([forN('i', n(5), [print(t('Uczę się Pythona!'))])]) },
        { title: 'Jak zmienia się i?', desc: 'Zmienna pętli przyjmuje kolejne wartości. Zobacz w wyjaśnieniu obok, jakie.', task: 'Wypisz liczby od 1 do 10 (użyj range z dwoma argumentami).',
          blocks: P([forN('i', n(5), [print2(t('Obrót numer'), v('i'))])]) },
        { title: 'Tabliczka mnożenia przez 7', desc: 'Zmienna pętli w obliczeniach.', task: 'Niech użytkownik poda liczbę, dla której ma się wypisać tabliczka.',
          blocks: P([forR('i', n(1), n(11), [print3(v('i'), t('x 7 ='), ar(v('i'), '*', n(7)))])]) },
        { title: 'Suma liczb od 1 do n', desc: 'Wzorzec akumulatora: zaczynamy od suma = 0 i w każdym obrocie dodajemy kolejną liczbę.', task: 'Policz iloczyn liczb od 1 do n (silnię). Od jakiej wartości trzeba zacząć?',
          blocks: P([set('n', inpInt('Do ilu sumować? ')), set('suma', n(0)), forR('i', n(1), ar(v('n'), '+', n(1)), [chg('suma', '+=', v('i'))]), print2(t('Suma ='), v('suma'))]) },
        { title: 'Liczby parzyste (krok)', desc: 'Trzeci argument range to krok.', task: 'Wypisz odliczanie od 10 do 1 (krok -1).',
          blocks: P([forR3('i', n(0), n(21), n(2), [print(v('i'))])]) },
        { title: 'Choinka z gwiazdek', desc: 'Tekst można mnożyć: "*" * 3 daje "***". Pętla buduje kolejne poziomy.', task: 'Narysuj odwróconą choinkę lub kwadrat 5x5.',
          blocks: P([forR('i', n(1), n(6), [print(ar(t('*'), '*', v('i')))])]) }
      ]
    },
    {
      nr: 14, title: 'Funkcje', group: 'Podstawy programowania',
      goal: 'Funkcja to nazwany fragment kodu, który można wielokrotnie wywoływać. Dzięki funkcjom program jest krótszy i czytelniejszy.',
      theory: [
        '<code>def nazwa(parametry):</code> – definicja. Sam def nic nie wypisuje – tylko „uczy” Pythona nowego polecenia.',
        'Wywołanie: <code>nazwa(argumenty)</code> – dopiero wtedy wykonuje się kod funkcji.',
        '<code>return wynik</code> – funkcja oddaje wynik, który można zapisać w zmiennej lub wypisać.',
        'Funkcję trzeba zdefiniować <b>przed</b> jej użyciem (klocek def na górze).'
      ],
      examples: [
        { title: 'Funkcja bez parametrów', desc: 'Funkcja jak nowe polecenie. Wywołujemy ją dwa razy – kod funkcji wykona się dwa razy.', task: 'Napisz funkcję linia(), która rysuje linię z 20 znaków „-”.',
          blocks: P([def('przywitanie', '', [print(t('Dzień dobry!')), print(t('Miłego dnia!'))])], [call('przywitanie', ''), call('przywitanie', '')]) },
        { title: 'Funkcja z parametrem', desc: 'Parametr to wartość „przekazana” do funkcji. Ta sama funkcja zachowuje się inaczej dla różnych argumentów.', task: 'Dodaj drugi parametr – liczbę powtórzeń przywitania.',
          blocks: P([def('witaj', 'imie', [print2(t('Cześć,'), v('imie'))])], [call('witaj', '"Ola"'), call('witaj', '"Kuba"')]) },
        { title: 'Funkcja zwracająca wynik (return)', desc: 'Funkcja liczy pole prostokąta i ZWRACA wynik. Wynik można zapisać w zmiennej.', task: 'Napisz funkcję obwod(a, b) i wypisz obwód tego samego prostokąta.',
          blocks: P([def('pole_prostokata', 'a, b', [ret(ar(v('a'), '*', v('b')))])], [set('wynik', callE('pole_prostokata', '3, 4')), print2(t('Pole 3x4 ='), v('wynik')), print2(t('Pole 5x10 ='), callE('pole_prostokata', '5, 10'))]) },
        { title: 'Funkcja z warunkiem', desc: 'W funkcji może być dowolny kod – także if. Funkcja zwraca większą z dwóch liczb.', task: 'Napisz funkcję czy_parzysta(x), która zwraca True lub False.',
          blocks: P([def('wieksza', 'a, b', [ifb(cmp(v('a'), '>', v('b')), [ret(v('a'))]), ret(v('b'))])], [print(callE('wieksza', '7, 12')), print(callE('wieksza', '30, 4'))]) },
        { title: 'Przelicznik temperatury', desc: 'Funkcja jako „maszynka”: wkładasz stopnie Celsjusza, wyjmujesz Fahrenheity.', task: 'Dodaj funkcję odwrotną: z Fahrenheita na Celsjusza.',
          blocks: P([def('na_fahrenheity', 'c', [ret(ar(ar(v('c'), '*', n(1.8)), '+', n(32)))])], [forR3('c', n(0), n(101), n(25), [print3(v('c'), t('°C ='), callE('na_fahrenheity', 'c'))])]) }
      ]
    },
    {
      nr: 15, title: 'Listy', group: 'Podstawy programowania',
      goal: 'Lista przechowuje wiele wartości pod jedną nazwą. Do elementów odwołujemy się po numerze (indeksie), licząc od 0.',
      theory: [
        '<code>oceny = [5, 4, 3, 6]</code> – lista 4 elementów.',
        '<code>oceny[0]</code> to pierwszy element (5), <code>oceny[3]</code> – ostatni (6).',
        '<code>len(oceny)</code> – liczba elementów; <code>sum</code>, <code>min</code>, <code>max</code> – suma, najmniejszy, największy.',
        '<code>oceny.append(5)</code> – dodaje element na koniec.',
        '<code>for x in oceny:</code> – przejście po wszystkich elementach.'
      ],
      examples: [
        { title: 'Indeksy listy', desc: 'Pierwszy element ma indeks 0! To najczęstsza pułapka.', task: 'Wypisz ostatni element listy za pomocą len(): owoce[len(owoce) - 1].',
          blocks: P([set('owoce', list('"jabłko", "gruszka", "śliwka"')), print2(t('Pierwszy (indeks 0):'), lget('owoce', n(0))), print2(t('Drugi (indeks 1):'), lget('owoce', n(1))), print2(t('Liczba elementów:'), fn('len', v('owoce')))]) },
        { title: 'Średnia ocen', desc: 'Wbudowane funkcje sum i len pozwalają szybko policzyć średnią.', task: 'Wypisz też najlepszą i najgorszą ocenę (max, min).',
          blocks: P([set('oceny', list('5, 4, 3, 6, 4, 5')), set('srednia', ar(fn('sum', v('oceny')), '/', fn('len', v('oceny')))), print2(t('Oceny:'), v('oceny')), print2(t('Średnia:'), v('srednia'))]) },
        { title: 'Przejście pętlą po liście', desc: 'for x in lista – x to po kolei każdy element.', task: 'Wypisz tylko oceny większe od 4 (dodaj if w pętli).',
          blocks: P([set('miasta', list('"Warszawa", "Kraków", "Gdańsk", "Poznań"')), forEach('miasto', v('miasta'), [print2(t('Miasto:'), v('miasto'))])]) },
        { title: 'Budowanie listy (append)', desc: 'Zaczynamy od pustej listy i dokładamy elementy podane przez użytkownika.', task: 'Po wczytaniu posortuj listę (.sort()) i wypisz ją ponownie.',
          blocks: P([set('liczby', emptyList()), forN('i', n(3), [set('x', inpInt('Podaj liczbę: ')), append('liczby', v('x'))]), print2(t('Twoja lista:'), v('liczby')), print2(t('Suma:'), fn('sum', v('liczby')))]) },
        { title: 'Zmiana elementu listy', desc: 'Element listy można nadpisać: lista[indeks] = nowa_wartość.', task: 'Zwiększ każdy element listy o 1 za pomocą pętli for i in range(len(...)).',
          blocks: P([set('t', list('10, 20, 30')), print2(t('Przed:'), v('t')), lset('t', n(1), n(99)), print2(t('Po zmianie t[1]:'), v('t'))]) },
        { title: 'Pętla po indeksach', desc: 'Gdy potrzebny jest numer elementu, przechodzimy po indeksach: range(len(lista)).', task: 'Wypisz numery uczniów od 1, a nie od 0.',
          blocks: P([set('uczniowie', list('"Ala", "Bartek", "Celina"')), forN('i', fn('len', v('uczniowie')), [print3(t('Indeks'), v('i'), lget('uczniowie', v('i')))])]) }
      ]
    },
    {
      nr: 16, title: 'Badanie podzielności liczb naturalnych', group: 'Algorytmy na liczbach',
      goal: 'Liczba a dzieli się przez b, gdy reszta z dzielenia a przez b wynosi 0. W Pythonie: a % b == 0.',
      theory: [
        '<code>%</code> – reszta z dzielenia: 17 % 5 = 2, 15 % 5 = 0.',
        'Dzielniki liczby n to wszystkie d od 1 do n, dla których <code>n % d == 0</code>.',
        'Liczba pierwsza ma dokładnie 2 dzielniki: 1 i samą siebie.',
        'Przyspieszenie: wystarczy sprawdzać dzielniki do √n (d * d &lt;= n).'
      ],
      examples: [
        { title: 'Czy a dzieli się przez b?', desc: 'Podstawowy test podzielności z resztą z dzielenia.', task: 'Wypisz także resztę z dzielenia, gdy liczba się nie dzieli.',
          blocks: P([set('a', inpInt('Podaj liczbę a: ')), set('b', inpInt('Podaj dzielnik b: ')), ifelse(cmp(ar(v('a'), '%', v('b')), '==', n(0)), [print3(v('a'), t('dzieli się przez'), v('b'))], [print3(v('a'), t('NIE dzieli się przez'), v('b'))])]) },
        { title: 'Wszystkie dzielniki liczby', desc: 'Pętla sprawdza kolejno każdą liczbę od 1 do n.', task: 'Policz dzielniki (licznik += 1) zamiast je wypisywać.',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), print2(t('Dzielniki liczby'), v('n')), forR('d', n(1), ar(v('n'), '+', n(1)), [ifb(cmp(ar(v('n'), '%', v('d')), '==', n(0)), [print(v('d'))])])]) },
        { title: 'Czy liczba jest pierwsza?', desc: 'Liczymy dzielniki: liczba pierwsza ma ich dokładnie 2.', task: 'Wypisz wszystkie liczby pierwsze od 2 do 50 (pętla w pętli).',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), set('ile', n(0)), forR('d', n(1), ar(v('n'), '+', n(1)), [ifb(cmp(ar(v('n'), '%', v('d')), '==', n(0)), [chg('ile', '+=', n(1))])]), ifelse(cmp(v('ile'), '==', n(2)), [print(t('To liczba pierwsza'))], [print2(t('To NIE jest liczba pierwsza, dzielników:'), v('ile'))])]) },
        { title: 'Gra FizzBuzz', desc: 'Słynne zadanie z rozmów o pracę: podzielne przez 3 → Fizz, przez 5 → Buzz, przez 15 → FizzBuzz. Kolejność warunków ma znaczenie!', task: 'Co się stanie, gdy warunek z 15 przeniesiesz na koniec? Sprawdź.',
          blocks: P([forR('i', n(1), n(21), [ifelif(cmp(ar(v('i'), '%', n(15)), '==', n(0)), [print(t('FizzBuzz'))], cmp(ar(v('i'), '%', n(3)), '==', n(0)), [print(t('Fizz'))], [ifelse(cmp(ar(v('i'), '%', n(5)), '==', n(0)), [print(t('Buzz'))], [print(v('i'))])])])]) },
        { title: 'Liczba doskonała', desc: 'Liczba doskonała to taka, która jest sumą swoich dzielników mniejszych od niej (np. 6 = 1 + 2 + 3).', task: 'Znajdź wszystkie liczby doskonałe mniejsze od 1000.',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), set('suma', n(0)), forR('d', n(1), v('n'), [ifb(cmp(ar(v('n'), '%', v('d')), '==', n(0)), [chg('suma', '+=', v('d'))])]), ifelse(cmp(v('suma'), '==', v('n')), [print(t('Liczba doskonała!'))], [print2(t('Suma dzielników właściwych:'), v('suma'))])]) }
      ]
    },
    {
      nr: 17, title: 'Algorytm Euklidesa', group: 'Algorytmy na liczbach',
      goal: 'Algorytm Euklidesa znajduje NWD – największy wspólny dzielnik dwóch liczb. To jeden z najstarszych algorytmów świata (ok. 300 r. p.n.e.).',
      theory: [
        '<b>Wersja z odejmowaniem:</b> dopóki a ≠ b, od większej liczby odejmij mniejszą. Gdy są równe – to jest NWD.',
        '<b>Wersja z resztą (szybsza):</b> dopóki b ≠ 0: r = a % b, a = b, b = r. Wynik to a.',
        'NWW (najmniejsza wspólna wielokrotność) = a · b / NWD(a, b).',
        'Pętla <code>while</code> – nie wiemy z góry, ile razy się wykona.'
      ],
      examples: [
        { title: 'NWD – wersja z odejmowaniem', desc: 'Najbardziej intuicyjna wersja. Spróbuj dla 48 i 18 i śledź kolejne wartości.', task: 'Dodaj print w pętli, który pokaże a i b w każdym kroku.',
          blocks: P([set('a', inpInt('Podaj a: ')), set('b', inpInt('Podaj b: ')), whileb(cmp(v('a'), '!=', v('b')), [ifelse(cmp(v('a'), '>', v('b')), [set('a', ar(v('a'), '-', v('b')))], [set('b', ar(v('b'), '-', v('a')))])]), print2(t('NWD ='), v('a'))]) },
        { title: 'NWD – wersja z resztą z dzielenia', desc: 'Szybsza wersja: zamiast wielokrotnie odejmować, od razu bierzemy resztę.', task: 'Policz, ile obrotów pętli wykonała każda wersja dla 1000 i 3.',
          blocks: P([set('a', inpInt('Podaj a: ')), set('b', inpInt('Podaj b: ')), whileb(cmp(v('b'), '!=', n(0)), [set('r', ar(v('a'), '%', v('b'))), set('a', v('b')), set('b', v('r'))]), print2(t('NWD ='), v('a'))]) },
        { title: 'Euklides krok po kroku', desc: 'Program wypisuje każdy krok – dobry do analizy na tablicy.', task: 'Sprawdź dla liczb 1071 i 462.',
          blocks: P([set('a', n(48)), set('b', n(18)), set('krok', n(1)), whileb(cmp(v('b'), '!=', n(0)), [print3(t('Krok'), v('krok'), rawE('f"a = {a}, b = {b}, reszta = {a % b}"')), set('r', ar(v('a'), '%', v('b'))), set('a', v('b')), set('b', v('r')), chg('krok', '+=', n(1))]), print2(t('NWD ='), v('a'))]) },
        { title: 'NWD i NWW jako funkcje', desc: 'Algorytm zamknięty w funkcji – można go użyć wiele razy. NWW liczymy z NWD.', task: 'Skróć ułamek 24/36: podziel licznik i mianownik przez NWD.',
          blocks: P([def('nwd', 'a, b', [whileb(cmp(v('b'), '!=', n(0)), [set('r', ar(v('a'), '%', v('b'))), set('a', v('b')), set('b', v('r'))]), ret(v('a'))])], [def('nww', 'a, b', [ret(ar(ar(v('a'), '*', v('b')), '//', callE('nwd', 'a, b')))])], [print2(t('NWD(12, 18) ='), callE('nwd', '12, 18')), print2(t('NWW(12, 18) ='), callE('nww', '12, 18'))]) }
      ]
    },
    {
      nr: 18, title: 'Wyodrębnianie cyfr liczby naturalnej', group: 'Algorytmy na liczbach',
      goal: 'Ostatnią cyfrę liczby daje reszta z dzielenia przez 10 (n % 10), a „odcięcie” ostatniej cyfry – dzielenie całkowite przez 10 (n // 10).',
      theory: [
        '<code>1234 % 10 = 4</code> – ostatnia cyfra.',
        '<code>1234 // 10 = 123</code> – liczba bez ostatniej cyfry.',
        'Powtarzamy to w pętli <code>while n &gt; 0</code>, aż liczba „się skończy”.',
        'Cyfry otrzymujemy od końca (od jedności).'
      ],
      examples: [
        { title: 'Ostatnia cyfra i reszta liczby', desc: 'Dwa kluczowe działania: % 10 i // 10.', task: 'Wypisz cyfrę dziesiątek (podpowiedź: n // 10 % 10).',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), print2(t('Ostatnia cyfra:'), ar(v('n'), '%', n(10))), print2(t('Bez ostatniej cyfry:'), ar(v('n'), '//', n(10)))]) },
        { title: 'Wypisz cyfry liczby', desc: 'Pętla odcina cyfry jedną po drugiej – od końca.', task: 'Zmodyfikuj tak, aby wypisać liczbę od tyłu w jednej linii (zbuduj nową liczbę: odwr = odwr * 10 + cyfra).',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), whileb(cmp(v('n'), '>', n(0)), [set('cyfra', ar(v('n'), '%', n(10))), print(v('cyfra')), set('n', ar(v('n'), '//', n(10)))])]) },
        { title: 'Suma cyfr', desc: 'Akumulator + wyodrębnianie cyfr. Suma cyfr przydaje się np. do sprawdzania podzielności przez 3 i 9.', task: 'Sprawdź, czy liczba dzieli się przez 9, używając sumy cyfr.',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), set('suma', n(0)), whileb(cmp(v('n'), '>', n(0)), [chg('suma', '+=', ar(v('n'), '%', n(10))), set('n', ar(v('n'), '//', n(10)))]), print2(t('Suma cyfr:'), v('suma'))]) },
        { title: 'Ile cyfr ma liczba?', desc: 'Liczymy, ile razy da się odciąć cyfrę.', task: 'Policz, ile cyfr parzystych ma liczba.',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), set('ile', n(0)), whileb(cmp(v('n'), '>', n(0)), [chg('ile', '+=', n(1)), set('n', ar(v('n'), '//', n(10)))]), print2(t('Liczba cyfr:'), v('ile'))]) },
        { title: 'Liczba odwrócona i palindrom', desc: 'Budujemy nową liczbę z cyfr w odwrotnej kolejności. Jeśli jest równa oryginałowi – to palindrom (np. 12321).', task: 'Znajdź wszystkie palindromy od 100 do 200.',
          blocks: P([set('n', inpInt('Podaj liczbę: ')), set('kopia', v('n')), set('odwr', n(0)), whileb(cmp(v('kopia'), '>', n(0)), [set('odwr', ar(ar(v('odwr'), '*', n(10)), '+', ar(v('kopia'), '%', n(10)))), set('kopia', ar(v('kopia'), '//', n(10)))]), print2(t('Odwrócona:'), v('odwr')), ifb(cmp(v('odwr'), '==', v('n')), [print(t('To palindrom!'))])]) }
      ]
    },
    {
      nr: 19, title: 'Wyszukiwanie w zbiorze nieuporządkowanym', group: 'Wyszukiwanie i porządkowanie',
      goal: 'Gdy elementy nie są uporządkowane, trzeba sprawdzać je po kolei – to wyszukiwanie liniowe (sekwencyjne).',
      theory: [
        'Sprawdzamy elementy od pierwszego do ostatniego, porównując z szukanym.',
        'W najgorszym przypadku trzeba sprawdzić <b>wszystkie</b> n elementów.',
        '<code>break</code> przerywa pętlę, gdy już znaleźliśmy element.',
        'Ten sam schemat służy do szukania minimum i maksimum.'
      ],
      examples: [
        { title: 'Czy element jest w liście?', desc: 'Klasyczne wyszukiwanie liniowe ze zmienną-flagą „znaleziono”.', task: 'Policz, ile porównań wykonał program.',
          blocks: P([set('liczby', list('7, 3, 9, 1, 12, 5')), set('szukana', inpInt('Jakiej liczby szukasz? ')), set('znaleziono', Fa), forN('i', fn('len', v('liczby')), [ifb(cmp(lget('liczby', v('i')), '==', v('szukana')), [print2(t('Znaleziono na pozycji (indeks)'), v('i')), set('znaleziono', T), brk()])]), ifb(not(v('znaleziono')), [print(t('Nie ma takiej liczby.'))])]) },
        { title: 'Ile razy występuje?', desc: 'Bez break: przechodzimy całą listę i liczymy wystąpienia.', task: 'Wypisz indeksy wszystkich wystąpień.',
          blocks: P([set('oceny', list('5, 3, 4, 5, 2, 5, 4')), set('szukana', n(5)), set('ile', n(0)), forEach('x', v('oceny'), [ifb(cmp(v('x'), '==', v('szukana')), [chg('ile', '+=', n(1))])]), print3(t('Ocena'), v('szukana'), rawE('"występuje " + str(ile) + " razy"'))]) },
        { title: 'Szukanie maksimum', desc: 'Zakładamy, że największy jest pierwszy element, a potem sprawdzamy kolejne.', task: 'Znajdź minimum oraz pozycję, na której stoi.',
          blocks: P([set('t', list('7, 3, 19, 1, 12, 5')), set('maks', lget('t', n(0))), forEach('x', v('t'), [ifb(cmp(v('x'), '>', v('maks')), [set('maks', v('x'))])]), print2(t('Największa liczba:'), v('maks'))]) },
        { title: 'Wyszukiwanie w liście losowej', desc: 'Lista 10 losowych liczb – za każdym uruchomieniem inna.', task: 'Zamiast break użyj pętli while, która kończy się po znalezieniu.',
          blocks: P([set('t', emptyList()), forN('i', n(10), [append('t', rnd(n(1), n(20)))]), print2(t('Lista:'), v('t')), set('szukana', inpInt('Szukaj liczby: ')), set('poz', n(-1)), forN('i', fn('len', v('t')), [ifb(cmp(lget('t', v('i')), '==', v('szukana')), [set('poz', v('i')), brk()])]), ifelse(cmp(v('poz'), '==', n(-1)), [print(t('Brak'))], [print2(t('Pierwsze wystąpienie, indeks:'), v('poz'))])]) },
        { title: 'Wyszukiwanie jako funkcja', desc: 'Funkcja zwraca indeks elementu albo -1, gdy go nie ma.', task: 'Porównaj z wbudowanym operatorem in: print(5 in lista).',
          blocks: P([def('szukaj', 'lista, x', [forN('i', fn('len', v('lista')), [ifb(cmp(lget('lista', v('i')), '==', v('x')), [ret(v('i'))])]), ret(n(-1))])], [set('imiona', list('"Ola", "Jan", "Ewa", "Piotr"')), print2(t('Ewa ma indeks:'), callE('szukaj', 'imiona, "Ewa"')), print2(t('Adam ma indeks:'), callE('szukaj', 'imiona, "Adam"'))]) }
      ]
    },
    {
      nr: 20, title: 'Wyszukiwanie w zbiorze uporządkowanym (połowienie)', group: 'Wyszukiwanie i porządkowanie',
      goal: 'Jeśli lista jest posortowana, nie trzeba sprawdzać wszystkiego: porównujemy ze środkiem i odrzucamy połowę. Tak szukamy słowa w słowniku.',
      theory: [
        'Pilnujemy przedziału <code>lewy … prawy</code>, w którym może być szukany element.',
        '<code>srodek = (lewy + prawy) // 2</code>. Jeśli szukana &gt; środek – szukamy w prawej połowie, w przeciwnym razie – w lewej.',
        'Każdy krok zmniejsza przedział o połowę: 1000 elementów → ok. 10 kroków (a liniowo nawet 1000!).',
        'Warunek: lista <b>musi być posortowana</b>.'
      ],
      examples: [
        { title: 'Zgadywanka: komputer zgaduje Twoją liczbę', desc: 'Pomyśl liczbę od 1 do 100. Komputer zgaduje metodą połowienia – zawsze w maks. 7 próbach!', task: 'Policz próby i wypisz je na końcu.',
          blocks: P([print(t('Pomyśl liczbę od 1 do 100.')), set('lewy', n(1)), set('prawy', n(100)), whileb(cmp(v('lewy'), '<', v('prawy')), [set('srodek', ar(ar(v('lewy'), '+', v('prawy')), '//', n(2))), set('odp', rawE('input("Czy Twoja liczba jest większa niż " + str(srodek) + "? (t/n) ")')), ifelse(cmp(v('odp'), '==', t('t')), [set('lewy', ar(v('srodek'), '+', n(1)))], [set('prawy', v('srodek'))])]), print2(t('Twoja liczba to:'), v('lewy'))]) },
        { title: 'Wyszukiwanie binarne w liście', desc: 'Klasyczna wersja algorytmu na posortowanej liście.', task: 'Dodaj licznik kroków i wypisz go.',
          blocks: P([set('t', list('2, 5, 8, 12, 16, 23, 38, 56, 72, 91')), set('szukana', inpInt('Szukana liczba: ')), set('lewy', n(0)), set('prawy', ar(fn('len', v('t')), '-', n(1))), set('wynik', n(-1)), whileb(cmp(v('lewy'), '<=', v('prawy')), [set('srodek', ar(ar(v('lewy'), '+', v('prawy')), '//', n(2))), ifelif(cmp(lget('t', v('srodek')), '==', v('szukana')), [set('wynik', v('srodek')), brk()], cmp(lget('t', v('srodek')), '<', v('szukana')), [set('lewy', ar(v('srodek'), '+', n(1)))], [set('prawy', ar(v('srodek'), '-', n(1)))])]), ifelse(cmp(v('wynik'), '==', n(-1)), [print(t('Nie znaleziono'))], [print2(t('Znaleziono, indeks:'), v('wynik'))])]) },
        { title: 'Połowienie krok po kroku', desc: 'Program pokazuje, jak zawęża się przedział. Szukamy 23.', task: 'Sprawdź, ile kroków potrzeba dla liczby 2, a ile dla 91.',
          blocks: P([set('t', list('2, 5, 8, 12, 16, 23, 38, 56, 72, 91')), set('szukana', n(23)), set('lewy', n(0)), set('prawy', n(9)), whileb(cmp(v('lewy'), '<=', v('prawy')), [set('srodek', ar(ar(v('lewy'), '+', v('prawy')), '//', n(2))), print(rawE('f"przedział [{lewy}..{prawy}], środek t[{srodek}] = {t[srodek]}"')), ifelif(cmp(lget('t', v('srodek')), '==', v('szukana')), [print(t('Znalezione!')), brk()], cmp(lget('t', v('srodek')), '<', v('szukana')), [set('lewy', ar(v('srodek'), '+', n(1)))], [set('prawy', ar(v('srodek'), '-', n(1)))])])]) },
        { title: 'Liniowe kontra binarne – wyścig', desc: 'Porównanie liczby kroków obu metod na liście 1000 liczb parzystych.', task: 'Zwiększ listę do 100000 elementów – jak zmieni się liczba kroków?',
          blocks: P([set('t', rawE('list(range(0, 2000, 2))')), set('szukana', n(1500)), set('kroki_lin', n(0)), forEach('x', v('t'), [chg('kroki_lin', '+=', n(1)), ifb(cmp(v('x'), '==', v('szukana')), [brk()])]), set('kroki_bin', n(0)), set('lewy', n(0)), set('prawy', ar(fn('len', v('t')), '-', n(1))), whileb(cmp(v('lewy'), '<=', v('prawy')), [chg('kroki_bin', '+=', n(1)), set('srodek', ar(ar(v('lewy'), '+', v('prawy')), '//', n(2))), ifelif(cmp(lget('t', v('srodek')), '==', v('szukana')), [brk()], cmp(lget('t', v('srodek')), '<', v('szukana')), [set('lewy', ar(v('srodek'), '+', n(1)))], [set('prawy', ar(v('srodek'), '-', n(1)))])]), print2(t('Kroki – liniowo:'), v('kroki_lin')), print2(t('Kroki – połowienie:'), v('kroki_bin'))]) }
      ]
    },
    {
      nr: 21, title: 'Porządkowanie metodą przez wybieranie', group: 'Wyszukiwanie i porządkowanie',
      goal: 'Sortowanie przez wybieranie (selection sort): znajdź najmniejszy element i zamień go z pierwszym; potem najmniejszy z pozostałych zamień z drugim… i tak dalej.',
      theory: [
        'Zewnętrzna pętla <code>i</code> wskazuje miejsce, na które wstawiamy kolejny najmniejszy element.',
        'Wewnętrzna pętla <code>j</code> szuka minimum w nieposortowanej części (od i+1 do końca).',
        'Zamiana w Pythonie w jednej linii: <code>t[i], t[m] = t[m], t[i]</code>.',
        'Dla n elementów wykonujemy ok. n²/2 porównań.'
      ],
      examples: [
        { title: 'Krok 1: znajdź indeks minimum', desc: 'Zanim posortujemy, ćwiczymy szukanie POZYCJI najmniejszego elementu.', task: 'Znajdź indeks minimum tylko w części listy od indeksu 2.',
          blocks: P([set('t', list('29, 10, 14, 37, 13')), set('m', n(0)), forR('j', n(1), fn('len', v('t')), [ifb(cmp(lget('t', v('j')), '<', lget('t', v('m'))), [set('m', v('j'))])]), print3(t('Minimum to'), lget('t', v('m')), rawE('"na indeksie " + str(m)'))]) },
        { title: 'Sortowanie przez wybieranie', desc: 'Pełny algorytm: pętla w pętli + zamiana.', task: 'Zmień jeden znak, aby sortować malejąco.',
          blocks: P([set('t', list('29, 10, 14, 37, 13')), print2(t('Przed:'), v('t')), forN('i', ar(fn('len', v('t')), '-', n(1)), [set('m', v('i')), forR('j', ar(v('i'), '+', n(1)), fn('len', v('t')), [ifb(cmp(lget('t', v('j')), '<', lget('t', v('m'))), [set('m', v('j'))])]), swap('t', v('i'), v('m'))]), print2(t('Po:'), v('t'))]) },
        { title: 'Sortowanie krok po kroku', desc: 'Po każdym obrocie zewnętrznej pętli wypisujemy listę – widać, jak rośnie posortowana część.', task: 'Policz łączną liczbę porównań (licznik w wewnętrznej pętli).',
          blocks: P([set('t', list('64, 25, 12, 22, 11')), forN('i', ar(fn('len', v('t')), '-', n(1)), [set('m', v('i')), forR('j', ar(v('i'), '+', n(1)), fn('len', v('t')), [ifb(cmp(lget('t', v('j')), '<', lget('t', v('m'))), [set('m', v('j'))])]), swap('t', v('i'), v('m')), print3(t('Po kroku'), ar(v('i'), '+', n(1)), v('t'))])]) },
        { title: 'Sortowanie jako funkcja + losowa lista', desc: 'Własna funkcja sortująca, przetestowana na losowych danych i porównana z wbudowanym sort().', task: 'Posortuj listę imion – czy algorytm działa też dla tekstów?',
          blocks: P([def('sortuj', 'tab', [forN('i', ar(fn('len', v('tab')), '-', n(1)), [set('m', v('i')), forR('j', ar(v('i'), '+', n(1)), fn('len', v('tab')), [ifb(cmp(lget('tab', v('j')), '<', lget('tab', v('m'))), [set('m', v('j'))])]), swap('tab', v('i'), v('m'))])])], [set('liczby', emptyList()), forN('k', n(8), [append('liczby', rnd(n(1), n(99)))]), print2(t('Losowe:'), v('liczby')), call('sortuj', 'liczby'), print2(t('Moje sortowanie:'), v('liczby')), print2(t('Wbudowane sorted:'), fn('sorted', v('liczby')))]) }
      ]
    },
    {
      nr: 22, title: 'Porządkowanie metodą przez zliczanie', group: 'Wyszukiwanie i porządkowanie',
      goal: 'Sortowanie przez zliczanie (counting sort): liczymy, ile razy występuje każda wartość, a potem wypisujemy wartości po kolei tyle razy, ile wystąpiły. Działa dla liczb całkowitych z niewielkiego zakresu.',
      theory: [
        'Tworzymy listę liczników: <code>licznik = [0] * (maks + 1)</code> – po jednym liczniku dla każdej możliwej wartości.',
        'Przechodzimy dane: <code>licznik[x] += 1</code> – indeks licznika to wartość elementu!',
        'Odtwarzamy wynik: dla każdej wartości v dopisujemy ją <code>licznik[v]</code> razy.',
        'Nie ma tu porównań elementów – dlatego algorytm jest bardzo szybki.'
      ],
      examples: [
        { title: 'Krok 1: zliczanie ocen', desc: 'Liczymy, ile było każdej oceny 1–6. Indeks licznika = ocena.', task: 'Wypisz tylko te oceny, które wystąpiły co najmniej raz.',
          blocks: P([set('oceny', list('5, 3, 4, 5, 2, 6, 4, 5, 3, 1')), set('licznik', zeros(n(7))), forEach('x', v('oceny'), [lchg('licznik', v('x'), '+=', n(1))]), forR('o', n(1), n(7), [print3(t('Ocena'), v('o'), rawE('"→ liczba wystąpień: " + str(licznik[o])'))])]) },
        { title: 'Wykres słupkowy ocen', desc: 'Liczniki można pokazać graficznie – mnożąc tekst przez liczbę.', task: 'Zmień znak słupka na „#” i dodaj średnią ocen.',
          blocks: P([set('oceny', list('5, 3, 4, 5, 2, 6, 4, 5, 3, 1, 4, 4')), set('licznik', zeros(n(7))), forEach('x', v('oceny'), [lchg('licznik', v('x'), '+=', n(1))]), forR('o', n(1), n(7), [print2(v('o'), ar(t('■'), '*', lget('licznik', v('o'))))])]) },
        { title: 'Sortowanie przez zliczanie', desc: 'Pełny algorytm: zliczanie + odtworzenie posortowanej listy.', task: 'Zmień kolejność odtwarzania, aby wynik był malejący (range z krokiem -1).',
          blocks: P([set('t', list('4, 1, 3, 4, 2, 0, 3, 1, 4')), set('maks', fn('max', v('t'))), set('licznik', zeros(ar(v('maks'), '+', n(1)))), forEach('x', v('t'), [lchg('licznik', v('x'), '+=', n(1))]), print2(t('Liczniki:'), v('licznik')), set('wynik', emptyList()), forR('w', n(0), ar(v('maks'), '+', n(1)), [forN('k', lget('licznik', v('w')), [append('wynik', v('w'))])]), print2(t('Posortowane:'), v('wynik'))]) },
        { title: 'Zliczanie rzutów kostką', desc: 'Symulacja 60 rzutów kostką i zliczenie wyników – przy okazji widać, że wyniki rozkładają się w miarę równo.', task: 'Zasymuluj rzut dwiema kostkami (suma 2–12) – które sumy wypadają najczęściej?',
          blocks: P([set('licznik', zeros(n(7))), forN('i', n(60), [set('rzut', rnd(n(1), n(6))), lchg('licznik', v('rzut'), '+=', n(1))]), forR('s', n(1), n(7), [print3(v('s'), t(':'), ar(t('*'), '*', lget('licznik', v('s'))))])]) }
      ]
    }
  ];

  window.PyLessons = LESSONS;
})();
