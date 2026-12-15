/* =========================================================
   PY Blocks – materiały dla nauczyciela:
   plan lekcji, typowe błędy, pytania do klasy (z odpowiedziami)
   oraz rozwiązania zadań „Spróbuj samodzielnie” (po kolei
   dla każdego przykładu z lekcji).
   ========================================================= */
window.PyTeacher = {
  9: {
    plan: ['5 min – rozmowa: przepis kulinarny jako algorytm, co by było, gdyby zamienić kroki?', '10 min – przykład „Średnia dwóch liczb”: porównanie zakładek Kod / Lista kroków / Schemat.', '10 min – przykłady z warunkiem i pętlą: jak wygląda romb i powrót w schemacie.', '15 min – ćwiczenia z zakładki Ćwiczenia (quiz, ułóż w kolejności, śledź kroki).', '5 min – podsumowanie: 4 sposoby zapisu algorytmu.'],
    errors: ['Mylenie figur: wczytywanie/wypisywanie (równoległobok) z obliczeniami (prostokąt).', 'Algorytm bez końca – brak warunku zakończenia pętli.', 'Pomijanie kroków „oczywistych” (np. wczytania danych).'],
    questions: [['Czy przepis kulinarny jest algorytmem?', 'Tak – skończony ciąg kroków prowadzący do celu.'], ['Po co schemat blokowy, skoro jest program?', 'Pokazuje logikę niezależnie od języka; łatwiej go omówić i sprawdzić.'], ['Ile wyjść ma romb?', 'Dwa: TAK i NIE.']],
    tasks: [
      'a = int(input("Pierwsza liczba: "))\nb = int(input("Druga liczba: "))\nc = int(input("Trzecia liczba: "))\nsrednia = (a + b + c) / 3\nprint("Średnia wynosi:", srednia)',
      '# Po zamianie np. „Zalej wrzątkiem” przed „Nastaw wodę” algorytm traci sens –\n# nie da się zalać herbaty wodą, której jeszcze nie zagotowano.\nprint("1. Zalej wrzątkiem")\nprint("2. Nastaw wodę w czajniku")',
      'punkty = int(input("Ile punktów zdobyłeś (0–100)? "))\nif punkty >= 90:\n    print("Wynik celujący!")\nelif punkty >= 50:\n    print("Zaliczone!")\nelse:\n    print("Niestety, nie zaliczone.")',
      'licznik = 10\nwhile licznik > 0:\n    print(licznik)\n    licznik -= 1\nprint("Start!")'
    ]
  },
  10: {
    plan: ['5 min – czym jest IDLE: okno Shell (>>>) i edytor plików (Plik → Nowy plik, F5).', '10 min – print w PY Blocks, potem ten sam kod w IDLE lub w zakładce Edytor.', '10 min – tekst a liczba: print("2 + 3") vs print(2 + 3).', '15 min – ćwiczenia: popraw błędy, wizytówka.', '5 min – komentarze # i podsumowanie.'],
    errors: ['Brak cudzysłowu lub tylko jeden cudzysłów: print("Ala).', 'Print z wielkiej litery – Python rozróżnia wielkość liter.', 'Polskie cudzysłowy „ ” zamiast " " (np. po skopiowaniu z Worda).', 'Brak nawiasów: print "tekst" (tak było w starym Pythonie 2).'],
    questions: [['Co wypisze print("5 + 5")?', 'Tekst 5 + 5 – w cudzysłowie nic nie jest liczone.'], ['Do czego służy #?', 'Do komentarzy – Python pomija resztę linii.'], ['Jak uruchomić program w IDLE?', 'Zapisać plik i nacisnąć F5 (Run → Run Module).']],
    tasks: [
      'print("Witaj, świecie!")\nprint("Mam na imię Ola.")',
      'print("==============")\nprint("Ola Nowak")\nprint("Klasa 8a")\nprint("Ulubiony przedmiot: informatyka")\nprint("Hobby: rysowanie")\nprint("==============")',
      'print("10 * 10")\nprint(10 * 10)',
      'print("Minut w dobie:", 24 * 60)\nprint("Sekund w dobie:", 24 * 60 * 60)'
    ]
  },
  11: {
    plan: ['5 min – zmienna jako pudełko z etykietą (rysunek na tablicy).', '10 min – przykład „Zmienna się zmienia” + przycisk 🔍 Krok po kroku (tabela zmiennych).', '10 min – input() i int(): przykład „Za 5 lat” – celowo usuń int() i pokaż błąd.', '15 min – ćwiczenia: przewidywanie (a = b), popraw błąd, kwadrat.', '5 min – zasady nazywania zmiennych.'],
    errors: ['Brak int() przy input() → TypeError przy dodawaniu.', 'Nazwy ze spacją lub polskimi literami: liczba uczniow, wynik_końcowy (polskie litery działają, ale w szkole lepiej ich unikać).', 'Mylenie = (przypisanie) z == (porównanie).', 'Używanie zmiennej przed jej utworzeniem → NameError.', 'Nazwa zmiennej w cudzysłowie: print("imie") wypisze słowo imie.'],
    questions: [['Co znaczy x = x + 1?', 'Weź obecną wartość x, dodaj 1 i zapisz z powrotem w x.'], ['Dlaczego "5" + 3 daje błąd?', '"5" to tekst – Python nie dodaje tekstu i liczby.'], ['Po co zmienna pomocnicza przy zamianie?', 'Żeby nie stracić wartości, którą nadpisujemy.']],
    tasks: [
      'imie = input("Jak masz na imię? ")\nkolor = input("Ulubiony kolor? ")\nprint(imie, "lubi kolor", kolor)',
      '# Bez int() wiek jest tekstem, a tekst + liczba daje błąd:\n# TypeError: cannot concatenate \'str\' and \'int\' objects\nwiek = int(input("Ile masz lat? "))\nprint("Za 5 lat będziesz mieć", wiek + 5, "lat.")',
      'punkty = 0\npunkty += 10\npunkty = punkty * 2\npunkty -= 3\nprint("Po karze:", punkty)',
      '# Bez zmiennej pomocniczej obie zmienne będą miały tę samą wartość:\na = 5\nb = 8\na = b\nb = a\nprint(a, b)  # 8 8',
      'bok = int(input("Bok kwadratu: "))\nprint("Pole =", bok * bok)\nprint("Obwód =", 4 * bok)'
    ]
  },
  12: {
    plan: ['5 min – decyzje w życiu: „jeśli pada, weź parasol”.', '10 min – pełnoletność: if/else, wcięcia, schemat blokowy (romb).', '10 min – parzystość (%), oceny (elif) – kolejność warunków.', '15 min – ćwiczenia: przewidywanie, popraw błąd, znak liczby.', '5 min – and / or na przykładzie biletu.'],
    errors: ['Brak dwukropka po if/elif/else.', 'Brak wcięcia lub niejednakowe wcięcia.', '= zamiast == w warunku.', 'Zła kolejność elif (szerszy warunek przed węższym, np. >= 40 przed >= 90).', 'else z warunkiem: else x > 5: (else nigdy nie ma warunku).'],
    questions: [['Czym różni się elif od kolejnego if?', 'elif sprawdzany jest tylko, gdy wcześniejsze warunki były fałszywe; kolejny if – zawsze.'], ['Kiedy warunek a > 5 and a < 10 jest prawdziwy?', 'Gdy a jest od 6 do 9 (dla liczb całkowitych).'], ['Jak sprawdzić parzystość?', 'liczba % 2 == 0.']],
    tasks: [
      'wiek = int(input("Ile masz lat? "))\nif wiek >= 18:\n    print("Jesteś pełnoletni.")\nelse:\n    print("Jesteś niepełnoletni.")\n    print("Pełnoletni będziesz za", 18 - wiek, "lat.")',
      'liczba = int(input("Podaj liczbę: "))\nif liczba % 3 == 0:\n    print("Liczba podzielna przez 3")\nelse:\n    print("Liczba niepodzielna przez 3")',
      'procent = int(input("Ile procent zdobyłeś? "))\nif procent >= 90:\n    print("Ocena: 5")\nelif procent >= 75:\n    print("Ocena: 4")\nelif procent >= 50:\n    print("Ocena: 3")\nelif procent >= 40:\n    print("Ocena: 2")\nelse:\n    print("Ocena: 1")',
      'a = int(input("Pierwsza liczba: "))\nb = int(input("Druga liczba: "))\nif a > b:\n    print("Większa jest:", a)\nelif a == b:\n    print("Liczby są równe")\nelse:\n    print("Większa jest:", b)',
      'wiek = int(input("Ile masz lat? "))\nif wiek < 7 or wiek >= 65:\n    print("Bilet bezpłatny")\nelif wiek >= 7 and wiek <= 18:\n    print("Bilet ulgowy: 2.5 zł")\nelse:\n    print("Bilet normalny: 5 zł")',
      'import random\nsekret = random.randint(1, 10)\nstrzal = int(input("Zgadnij liczbę od 1 do 10: "))\nif strzal == sekret:\n    print("Trafiłeś!")\nelif strzal < sekret:\n    print("Za mało! To była liczba", sekret)\nelse:\n    print("Za dużo! To była liczba", sekret)'
    ]
  },
  13: {
    plan: ['5 min – po co pętle: „wypisz 100 razy” bez pętli vs z pętlą.', '10 min – range(5), range(1, 11), range(0, 20, 5) – uczniowie zgadują wartości, potem sprawdzamy.', '10 min – akumulator (suma 1..n) z przyciskiem 🔍 Krok po kroku.', '15 min – ćwiczenia: ile obrotów, popraw zakres, tabliczka.', '5 min – choinka z gwiazdek jako zabawa na koniec.'],
    errors: ['Off-by-one: range(1, 10) zamiast range(1, 11).', 'Inicjalizacja akumulatora wewnątrz pętli (suma = 0 w środku).', 'print wyniku wewnątrz pętli zamiast po niej (wcięcie!).', 'Silnia z wynikiem startowym 0 zamiast 1.'],
    questions: [['Jakie liczby daje range(3, 8)?', '3, 4, 5, 6, 7.'], ['Dlaczego suma = 0 jest przed pętlą?', 'Bo w pętli tylko dokładamy – zerowanie w środku kasowałoby wynik.'], ['Co zrobi range(10, 0, -2)?', '10, 8, 6, 4, 2.']],
    tasks: [
      'for i in range(10):\n    print(i, "Uczę się Pythona!")',
      'for i in range(1, 11):\n    print(i)',
      'n = int(input("Podaj liczbę: "))\nfor i in range(1, 11):\n    print(i, "x", n, "=", i * n)',
      'n = int(input("Silnia z: "))\nwynik = 1  # przy mnożeniu startujemy od 1\nfor i in range(1, n + 1):\n    wynik = wynik * i\nprint(n, "! =", wynik)',
      'for i in range(10, 0, -1):\n    print(i)',
      '# odwrócona choinka\nfor i in range(5, 0, -1):\n    print("*" * i)\n# kwadrat 5x5\nfor i in range(5):\n    print("*" * 5)'
    ]
  },
  14: {
    plan: ['5 min – funkcje, które już znają: print, input, len – „gotowe polecenia”.', '10 min – def bez parametrów: definicja ≠ wywołanie (🔍 Krok po kroku pokazuje skok do funkcji).', '10 min – parametry i return: pole prostokąta.', '15 min – ćwiczenia: przewidywanie, popraw błąd, czy_parzysta.', '5 min – podsumowanie: kiedy warto pisać funkcje.'],
    errors: ['Wywołanie funkcji przed jej definicją → NameError.', 'Brak return – funkcja zwraca None.', 'print zamiast return (wynik nie da się użyć dalej).', 'Brak nawiasów przy wywołaniu: przywitanie zamiast przywitanie().', 'Mylenie parametru (w definicji) z argumentem (przy wywołaniu).'],
    questions: [['Czym różni się print od return?', 'print pokazuje na ekranie, return oddaje wartość do dalszego użycia.'], ['Co się stanie po return?', 'Funkcja natychmiast się kończy.'], ['Ile razy wykona się kod funkcji, jeśli ją zdefiniujemy, ale nie wywołamy?', 'Ani razu.']],
    tasks: [
      'def linia():\n    print("-" * 20)\n\nlinia()\nprint("Tytuł")\nlinia()',
      'def witaj(imie, ile):\n    for i in range(ile):\n        print("Cześć,", imie)\n\nwitaj("Ola", 3)',
      'def pole_prostokata(a, b):\n    return a * b\n\ndef obwod(a, b):\n    return 2 * a + 2 * b\n\nprint("Obwód 3x4 =", obwod(3, 4))',
      'def czy_parzysta(x):\n    return x % 2 == 0\n\nprint(czy_parzysta(4))\nprint(czy_parzysta(7))',
      'def na_celsjusze(f):\n    return (f - 32) / 1.8\n\nprint(na_celsjusze(212))  # 100.0'
    ]
  },
  15: {
    plan: ['5 min – lista jako szafka z ponumerowanymi szufladkami (od 0!).', '10 min – indeksy, len, sum, min, max.', '10 min – pętla po liście i po indeksach; append.', '15 min – ćwiczenia: indeks, IndexError, max/min.', '5 min – podsumowanie: lista przyda się w algorytmach wyszukiwania i sortowania.'],
    errors: ['Liczenie indeksów od 1 → pominięcie pierwszego elementu i IndexError na końcu.', 'lista[len(lista)] zamiast lista[len(lista) - 1].', 'append bez kropki lub z = : lista = lista.append(x) (append zwraca None!).', 'Mylenie for x in lista (elementy) z for i in range(len(lista)) (indeksy).'],
    questions: [['Jaki indeks ma ostatni element listy 10-elementowej?', '9.'], ['Co robi lista.append(7)?', 'Dodaje 7 na koniec listy.'], ['Kiedy potrzebujemy pętli po indeksach?', 'Gdy potrzebujemy numeru pozycji lub chcemy zmieniać elementy.']],
    tasks: [
      'owoce = ["jabłko", "gruszka", "śliwka"]\nprint("Ostatni:", owoce[len(owoce) - 1])',
      'oceny = [5, 4, 3, 6, 4, 5]\nprint("Najlepsza:", max(oceny))\nprint("Najgorsza:", min(oceny))',
      'oceny = [5, 3, 4, 6, 2, 5]\nfor x in oceny:\n    if x > 4:\n        print(x)',
      'liczby = []\nfor i in range(3):\n    liczby.append(int(input("Podaj liczbę: ")))\nliczby.sort()\nprint("Posortowane:", liczby)',
      't = [10, 20, 30]\nfor i in range(len(t)):\n    t[i] = t[i] + 1\nprint(t)',
      'uczniowie = ["Ala", "Bartek", "Celina"]\nfor i in range(len(uczniowie)):\n    print("Nr", i + 1, uczniowie[i])'
    ]
  },
  16: {
    plan: ['5 min – przypomnienie: % i reszta z dzielenia (przykłady na tablicy).', '10 min – test podzielności, wszystkie dzielniki.', '10 min – liczba pierwsza przez liczenie dzielników.', '15 min – ćwiczenia + FizzBuzz jako zagadka (czemu kolejność warunków ma znaczenie).', '5 min – liczby doskonałe jako ciekawostka.'],
    errors: ['range(1, n) zamiast range(1, n + 1) – pominięcie samej liczby.', 'Dzielenie przez zero przy range(0, ...).', '1 uznawana za liczbę pierwszą.', 'FizzBuzz: warunek podzielności przez 15 na końcu.'],
    questions: [['Jak sprawdzić, czy 91 jest pierwsza?', 'Policzyć dzielniki – 91 = 7 · 13, więc nie jest.'], ['Ile dzielników ma liczba pierwsza?', 'Dokładnie 2.'], ['Dlaczego wystarczy sprawdzać dzielniki do √n?', 'Bo dzielniki występują w parach d i n/d – jeden z nich jest ≤ √n.']],
    tasks: [
      'a = int(input("Podaj liczbę a: "))\nb = int(input("Podaj dzielnik b: "))\nif a % b == 0:\n    print(a, "dzieli się przez", b)\nelse:\n    print(a, "NIE dzieli się przez", b, "– reszta:", a % b)',
      'n = int(input("Podaj liczbę: "))\nlicznik = 0\nfor d in range(1, n + 1):\n    if n % d == 0:\n        licznik += 1\nprint("Liczba dzielników:", licznik)',
      'for n in range(2, 51):\n    ile = 0\n    for d in range(1, n + 1):\n        if n % d == 0:\n            ile += 1\n    if ile == 2:\n        print(n)',
      '# Gdy warunek z 15 jest na końcu, nigdy nie zostanie sprawdzony –\n# liczba 15 zostanie wcześniej „złapana” przez warunek z 3 (wypisze Fizz).',
      'for n in range(2, 1000):\n    suma = 0\n    for d in range(1, n):\n        if n % d == 0:\n            suma += d\n    if suma == n:\n        print(n)  # 6, 28, 496'
    ]
  },
  17: {
    plan: ['5 min – NWD „ręcznie” dla 12 i 18 (wypisanie dzielników).', '10 min – wersja z odejmowaniem – śledzenie na tablicy, potem przyciskiem 🔍 Krok po kroku.', '10 min – wersja z resztą: porównanie liczby kroków.', '15 min – ćwiczenia: przewidywanie, luki, popraw warunek, NWW.', '5 min – zastosowanie: skracanie ułamków.'],
    errors: ['while a == b zamiast while a != b.', 'Zła kolejność przypisań: a = b; b = a % b (reszta liczona z już zmienionego a).', 'Liczenie NWW na zmiennych zniszczonych przez algorytm NWD.', 'Wersja z odejmowaniem dla liczby 0 – pętla nieskończona.'],
    questions: [['Dlaczego wersja z resztą jest szybsza?', 'Jedna operacja % zastępuje wiele odejmowań.'], ['Jak policzyć NWW znając NWD?', 'NWW = a · b / NWD(a, b).'], ['Ile wynosi NWD(17, 5)?', '1 – liczby względnie pierwsze.']],
    tasks: [
      'a = int(input("Podaj a: "))\nb = int(input("Podaj b: "))\nwhile a != b:\n    print("a =", a, "b =", b)\n    if a > b:\n        a = a - b\n    else:\n        b = b - a\nprint("NWD =", a)',
      '# Odejmowanie dla 1000 i 3: kilkaset obrotów pętli\n# Reszta z dzielenia: 3 obroty (1000 % 3 = 1, 3 % 1 = 0)\na = 1000\nb = 3\nkroki = 0\nwhile b != 0:\n    r = a % b\n    a = b\n    b = r\n    kroki += 1\nprint("Kroki:", kroki)',
      '# Wystarczy zmienić a i b na początku programu:\na = 1071\nb = 462\nwhile b != 0:\n    r = a % b\n    a = b\n    b = r\nprint("NWD =", a)  # 21',
      'def nwd(a, b):\n    while b != 0:\n        r = a % b\n        a = b\n        b = r\n    return a\n\nlicznik = 24\nmianownik = 36\nd = nwd(licznik, mianownik)\nprint(licznik // d, "/", mianownik // d)  # 2 / 3'
    ]
  },
  18: {
    plan: ['5 min – % 10 i // 10 na kilku liczbach (tablica).', '10 min – wypisywanie cyfr i suma cyfr ze śledzeniem zmiennych.', '10 min – liczenie cyfr, liczba odwrócona.', '15 min – ćwiczenia: przewidywanie, popraw / na //, cyfry parzyste.', '5 min – palindromy jako zagadka.'],
    errors: ['/ zamiast // → liczby z przecinkiem i błędne wyniki.', 'Brak n = n // 10 → pętla nieskończona.', 'Zniszczenie oryginalnej liczby, gdy jest jeszcze potrzebna (brak kopii).', 'Warunek while n >= 0 → pętla nieskończona (0 // 10 = 0).'],
    questions: [['Ile wynosi 987 % 10 i 987 // 10?', '7 i 98.'], ['Jak dostać cyfrę dziesiątek?', 'n // 10 % 10.'], ['Dlaczego cyfry wychodzą od końca?', 'Bo % 10 zawsze daje ostatnią cyfrę.']],
    tasks: [
      'n = int(input("Podaj liczbę: "))\nprint("Cyfra dziesiątek:", n // 10 % 10)',
      'n = int(input("Podaj liczbę: "))\nodwr = 0\nwhile n > 0:\n    odwr = odwr * 10 + n % 10\n    n = n // 10\nprint(odwr)',
      'n = int(input("Podaj liczbę: "))\nsuma = 0\nwhile n > 0:\n    suma += n % 10\n    n = n // 10\nif suma % 9 == 0:\n    print("Dzieli się przez 9")\nelse:\n    print("Nie dzieli się przez 9")',
      'n = int(input("Podaj liczbę: "))\nile = 0\nwhile n > 0:\n    if n % 10 % 2 == 0:\n        ile += 1\n    n = n // 10\nprint("Cyfr parzystych:", ile)',
      'for n in range(100, 201):\n    kopia = n\n    odwr = 0\n    while kopia > 0:\n        odwr = odwr * 10 + kopia % 10\n        kopia = kopia // 10\n    if odwr == n:\n        print(n)'
    ]
  },
  19: {
    plan: ['5 min – szukanie książki na nieuporządkowanej półce.', '10 min – wyszukiwanie liniowe z flagą i break (🔍 Krok po kroku: gdzie pętla się zatrzymuje).', '10 min – liczenie wystąpień, maksimum.', '15 min – ćwiczenia: najgorszy przypadek, luki, popraw maksimum.', '5 min – porównanie z operatorem in.'],
    errors: ['Wypisywanie „nie znaleziono” w każdym obrocie pętli (else przy if w pętli).', 'Inicjalizacja maks = 0 (błąd dla liczb ujemnych).', 'Zapominanie o break – dalsze, niepotrzebne porównania (lub zapamiętanie ostatniego wystąpienia zamiast pierwszego).'],
    questions: [['Ile porównań w najlepszym przypadku?', 'Jedno – element jest pierwszy.'], ['Po co wartość -1?', 'Oznacza „nie znaleziono” – nie ma takiego indeksu.'], ['Od czego zacząć maks?', 'Od pierwszego elementu listy.']],
    tasks: [
      'liczby = [7, 3, 9, 1, 12, 5]\nszukana = int(input("Szukaj: "))\nporownania = 0\nfor i in range(len(liczby)):\n    porownania += 1\n    if liczby[i] == szukana:\n        print("Znaleziono, indeks", i)\n        break\nprint("Porównań:", porownania)',
      'oceny = [5, 3, 4, 5, 2, 5, 4]\nfor i in range(len(oceny)):\n    if oceny[i] == 5:\n        print("Indeks", i)',
      't = [7, 3, 19, 1, 12, 5]\nmini = t[0]\npoz = 0\nfor i in range(len(t)):\n    if t[i] < mini:\n        mini = t[i]\n        poz = i\nprint("Minimum:", mini, "na pozycji", poz)',
      'import random\nt = []\nfor i in range(10):\n    t.append(random.randint(1, 20))\nprint(t)\nszukana = int(input("Szukaj: "))\ni = 0\nwhile i < len(t) and t[i] != szukana:\n    i += 1\nif i < len(t):\n    print("Indeks:", i)\nelse:\n    print("Brak")',
      'imiona = ["Ola", "Jan", "Ewa", "Piotr"]\nprint("Ewa" in imiona)   # True\nprint("Adam" in imiona)  # False'
    ]
  },
  20: {
    plan: ['5 min – gra „zgadnij liczbę”: nauczyciel myśli, klasa zgaduje połowieniem.', '10 min – przykład „Komputer zgaduje” – uczniowie grają.', '10 min – wersja na liście, krok po kroku (🔍 Krok po kroku: lewy, prawy, srodek).', '15 min – ćwiczenia + „wyścig” liniowe vs binarne.', '5 min – wniosek: porządek w danych bardzo przyspiesza wyszukiwanie.'],
    errors: ['/ zamiast // przy liczeniu środka.', 'lewy = srodek zamiast srodek + 1 → pętla nieskończona.', 'Warunek while lewy < prawy zamiast <= (pominięcie ostatniego elementu).', 'Użycie na nieposortowanej liście.'],
    questions: [['Ile kroków dla miliona elementów?', 'Około 20 (2²⁰ ≈ milion).'], ['Dlaczego srodek + 1, a nie srodek?', 'Środek już sprawdziliśmy – nie ma sensu go powtarzać (i grozi to pętlą nieskończoną).'], ['Czy można szukać binarnie w [5, 1, 9, 3]?', 'Nie – lista musi być posortowana.']],
    tasks: [
      'print("Pomyśl liczbę od 1 do 100.")\nlewy = 1\nprawy = 100\nproby = 0\nwhile lewy < prawy:\n    srodek = (lewy + prawy) // 2\n    proby += 1\n    odp = input("Czy Twoja liczba jest większa niż " + str(srodek) + "? (t/n) ")\n    if odp == "t":\n        lewy = srodek + 1\n    else:\n        prawy = srodek\nprint("Twoja liczba to:", lewy, "– pytań:", proby)',
      't = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]\nszukana = int(input("Szukana: "))\nlewy = 0\nprawy = len(t) - 1\nkroki = 0\nwynik = -1\nwhile lewy <= prawy:\n    kroki += 1\n    srodek = (lewy + prawy) // 2\n    if t[srodek] == szukana:\n        wynik = srodek\n        break\n    elif t[srodek] < szukana:\n        lewy = srodek + 1\n    else:\n        prawy = srodek - 1\nprint("Wynik:", wynik, "kroków:", kroki)',
      '# Dla 2: przedziały [0..9] → [0..3] → [0..0] – 3 kroki\n# Dla 91: [0..9] → [5..9] → [8..9] → [9..9] – 4 kroki',
      '# Dla 100000 elementów: liniowo nawet 100000 kroków, połowieniem ok. 17.\nt = list(range(0, 200000, 2))'
    ]
  },
  21: {
    plan: ['5 min – sortowanie kart: uczniowie przy tablicy szukają najmniejszej i przestawiają.', '10 min – najpierw tylko szukanie indeksu minimum.', '10 min – pełny algorytm krok po kroku (wypisywanie listy po każdym obrocie).', '15 min – ćwiczenia: pierwszy krok, luki, popraw zamianę, sortowanie malejące.', '5 min – porównanie z sort() i sorted().'],
    errors: ['Zamiana z t[j] zamiast z t[m].', 'Pętla wewnętrzna od 0 zamiast od i + 1.', 'Zapamiętywanie wartości minimum zamiast jej indeksu (nie wiadomo, z czym zamienić).', 'Zamiana wewnątrz pętli j (za wcześnie – zła wcięcie).'],
    questions: [['Ile obrotów zewnętrznej pętli dla 5 elementów?', '4 – ostatni element sam trafia na miejsce.'], ['Jak sortować malejąco?', 'Szukać maksimum zamiast minimum (znak > zamiast <).'], ['Czy algorytm działa dla tekstów?', 'Tak – Python porównuje teksty alfabetycznie.']],
    tasks: [
      't = [29, 10, 14, 37, 13]\nm = 2\nfor j in range(3, len(t)):\n    if t[j] < t[m]:\n        m = j\nprint("Indeks minimum od pozycji 2:", m)',
      't = [29, 10, 14, 37, 13]\nfor i in range(len(t) - 1):\n    m = i\n    for j in range(i + 1, len(t)):\n        if t[j] > t[m]:  # > zamiast <\n            m = j\n    t[i], t[m] = t[m], t[i]\nprint(t)',
      't = [64, 25, 12, 22, 11]\nporownania = 0\nfor i in range(len(t) - 1):\n    m = i\n    for j in range(i + 1, len(t)):\n        porownania += 1\n        if t[j] < t[m]:\n            m = j\n    t[i], t[m] = t[m], t[i]\nprint(t, "porównań:", porownania)  # 10',
      'imiona = ["Zosia", "Adam", "Marta", "Bartek"]\nfor i in range(len(imiona) - 1):\n    m = i\n    for j in range(i + 1, len(imiona)):\n        if imiona[j] < imiona[m]:\n            m = j\n    imiona[i], imiona[m] = imiona[m], imiona[i]\nprint(imiona)'
    ]
  },
  22: {
    plan: ['5 min – „ile było piątek?” – zliczanie kreskami na tablicy.', '10 min – lista liczników: indeks = ocena.', '10 min – wykres słupkowy i pełne sortowanie przez zliczanie.', '15 min – ćwiczenia: znaczenie licznika, luki, IndexError, statystyka ocen.', '5 min – kiedy zliczanie jest lepsze od wybierania (mały zakres wartości).'],
    errors: ['[0] * maks zamiast [0] * (maks + 1) → IndexError.', 'Mylenie indeksu licznika z pozycją elementu w danych.', 'Użycie dla liczb ujemnych lub ułamków (nie zadziała bez przekształceń).'],
    questions: [['Ile liczników dla ocen 1–6, jeśli indeks = ocena?', '7 (indeksy 0–6; indeks 0 nieużywany).'], ['Dlaczego zliczanie nie porównuje elementów?', 'Bo pozycję wyznacza sama wartość (indeks licznika).'], ['Kiedy zliczanie się nie opłaca?', 'Gdy zakres wartości jest ogromny, np. liczby do miliarda.']],
    tasks: [
      'oceny = [5, 3, 4, 5, 2, 6, 4, 5, 3, 1]\nlicznik = [0] * 7\nfor x in oceny:\n    licznik[x] += 1\nfor o in range(1, 7):\n    if licznik[o] > 0:\n        print("Ocena", o, "→", licznik[o])',
      'oceny = [5, 3, 4, 5, 2, 6, 4, 5, 3, 1, 4, 4]\nlicznik = [0] * 7\nfor x in oceny:\n    licznik[x] += 1\nfor o in range(1, 7):\n    print(o, "#" * licznik[o])\nprint("Średnia:", sum(oceny) / len(oceny))',
      't = [4, 1, 3, 4, 2, 0, 3, 1, 4]\nmaks = max(t)\nlicznik = [0] * (maks + 1)\nfor x in t:\n    licznik[x] += 1\nwynik = []\nfor w in range(maks, -1, -1):\n    for k in range(licznik[w]):\n        wynik.append(w)\nprint(wynik)',
      'import random\nlicznik = [0] * 13\nfor i in range(600):\n    suma = random.randint(1, 6) + random.randint(1, 6)\n    licznik[suma] += 1\nfor s in range(2, 13):\n    print(s, licznik[s])\n# Najczęściej wypada 7'
    ]
  }
};

/* Wskazówki ogólne dla nauczyciela */
window.PyTeacherGuide = [
  ['Lekcja krok po kroku (zalecane)', 'Zakładka 🧭 Lekcja prowadzi ucznia metodą PRIMM: rozgrzewka → przykład z etapami → przewiduj → zbadaj → zmień → klocki → sprawdź kod od AI → napisz sam (bez wklejania) → samoocena. Kolor paska u góry widać z daleka: zielony – zaliczone, żółty – pracuje, czerwony – utknął.'],
  ['Nowy uczeń – 🧹 Wyczyść', 'Na koniec lekcji (albo gdy zmienia się uczeń przy komputerze) kliknij 🧹 Wyczyść na górnym pasku. Usuwa wszystkie rozwiązania i postęp z tego komputera; wybrana klasa i temat zostają.'],
  ['Powtórki ↺ i żółw 🐢', 'Rozgrzewka w trybie Lekcja zawiera pytania ↺ z tematów sprzed 1, 3 i 6 lekcji – błąd w powtórce to sygnał, że temat warto krótko przypomnieć. Programy z import turtle rysują w okienku w prawym dolnym rogu (⤢ powiększa – dobre na rzutnik).'],
  ['Gotowe rozwiązania – PIN', 'Przyciski „🔒 gotowe” w Klockach, „Pokaż gotowe klocki” w karcie instrukcji i „Gotowy kod” w Edytorze wymagają PIN-u nauczyciela. Po wpisaniu PIN-u przez 10 minut działają bez pytania (np. do pokazu na rzutniku).'],
  ['Automatyczne czyszczenie po 1 h', 'Godzinę po uruchomieniu aplikacji na komputerze ucznia pojawia się pasek z odliczaniem 60 s – potem rozwiązania są czyszczone dla następnego ucznia. Uczeń może kliknąć „Pracuję dalej” (np. na lekcji dwugodzinnej). Jeśli aplikację otworzy się po ponad godzinie, startuje czysta. Komputer w trybie ?nauczyciel nie jest czyszczony.'],
  ['Wielkość widoku', 'Na środku górnego paska: − 100% +. Domyślnie 100%. Kliknięcie procentów przywraca wielkość domyślną. Do rzutnika użyj +.'],
  ['Wybór klasy', 'Na górnym pasku pole „Klasa” (albo 🏫): SP kl. 8, LO kl. II, LO kl. III. Tematy, ćwiczenia i ścieżki dopasowują się do klasy. Na komputerach w pracowni wybierz klasę raz na początku lekcji – wybór się zapamiętuje.'],
  ['PIN nauczyciela', 'Na komputerze ucznia kliknij 🎓 w prawym górnym rogu i wpisz PIN (domyślnie 2580, zmiana w pliku js/path-data.js). Zobaczysz odpowiedź do bieżącego kroku, wskazówki, liczbę prób i podpowiedzi ucznia; możesz zaliczyć krok albo odblokować przeskakiwanie.'],
  ['Budowanie i pisanie z instrukcją', 'Klocki: kliknięcie przykładu daje pustą planszę i kartę z instrukcją – jaki klocek, z której kategorii i gdzie go podłączyć. Krok zalicza się sam, gdy klocek pasuje; „Prawie!” pokazuje różnicę. Mały przycisk „gotowe” wczytuje cały program (do pokazu). Edytor: „✍️ Pisz krok po kroku” – uczeń pisze sam linijka po linijce; pomoc stopniowana: opis słowny → 💡 szablon z ▢ → 👀 cała linijka.'],
  ['Jak zacząć lekcję', 'Wybierz temat w menu u góry. W zakładce Klocki kliknij przykład nr 1 – uczeń zbuduje go według instrukcji (do pokazu na rzutniku użyj przycisku „gotowe”). Przy rzutniku powiększ widok przyciskiem + na środku górnego paska.'],
  ['Układ zakładki Klocki', 'Lewa kolumna ma zakładki: Lekcja (teoria), Instrukcja (budowanie krok po kroku), Kod i Schemat. Przykłady wybiera się z menu „📚 Przykłady” nad planszą: „Zbuduj krok po kroku” dla ucznia, „Gotowe klocki” po PIN-ie nauczyciela. Prawa kolumna to terminal; przycisk „🔍 Krok po kroku” pokazuje pod wynikiem tabelę wartości zmiennych (✕ ją zamyka). Edytor ma ten sam układ: po lewej Lekcja i Instrukcja (pisanie linijka po linijce), na środku kod, po prawej konsola.'],
  ['Od klocków do kodu', 'Zacznij od klocków, potem kliknij „Otwórz w edytorze” – ten sam program pojawi się jako zwykły kod. Uczniowie widzą, że klocki to po prostu Python.'],
  ['Śledzenie zmiennych', 'Najlepsze narzędzie do tłumaczenia pętli i algorytmów: przycisk „🔍 Krok po kroku” (w edytorze „Śledź krok po kroku”) pokazuje tabelę wartości zmiennych po każdej linii – jak tabela śledzenia w zeszycie.'],
  ['Ćwiczenia', 'Zakładka Ćwiczenia ma zadania sprawdzane automatycznie. Postęp zapisuje się w przeglądarce ucznia. Rozwiązanie uczeń zobaczy dopiero po 3 nieudanych próbach.'],
  ['Praca domowa / oddawanie prac', 'Uczeń może zapisać projekt (Zapisz) albo pobrać plik .py i przesłać go np. przez Teams lub dziennik.'],
  ['Gdy coś nie działa', 'Komunikaty błędów są tłumaczone na polski z podpowiedzią. Najczęstsze: brak int() przy input(), brak dwukropka, złe wcięcie, = zamiast ==.']
];
